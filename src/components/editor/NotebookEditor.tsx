import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Keyboard,
  LineChart,
  Loader2,
  Moon,
  PanelLeft,
  Search,
  Settings2,
  Sun,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  getCanonicalPageSize,
  StickerDefinition,
} from '../../constants/notebookPresets';
import {
  EditorToolMode,
  Notebook,
  NotebookPage,
  PageElement,
  PaperStyle,
  SaveStatus,
} from '../../types/notebook';
import { VisualSpec } from '../../types/visual';
import { collectHeadingsFromRoot, TocHeadingEntry } from '../../utils/tocUtils';
import { ConfirmModal } from '../common/ConfirmModal';
import { NotebookCoverArt } from '../common/NotebookCoverArt';
import { VisualStudio } from '../visual/VisualStudio';
import { AllPagesModal } from './AllPagesModal';
import { EditorToolbar } from './EditorToolbar';
import { ExportPrintModal } from './ExportPrintModal';
import { PageCanvas } from './PageCanvas';
import { PagesSidebar } from './PagesSidebar';
import { StaticPageView } from './StaticPageView';
import { StickersDrawer } from './StickersDrawer';

interface NotebookEditorProps {
  notebook: Notebook;
  saveStatus: SaveStatus;
  lastSavedAt: number | null;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onUpdateNotebook: (updated: Notebook) => void;
  onOpenSettings: () => void;
  onBack: () => void;
}

function createBlankPage(paperStyle: PaperStyle, paperColor: string): NotebookPage {
  return {
    id: `page-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    paperStyle,
    paperColor,
    contentHtml: '',
    cornellCueHtml: '',
    cornellSummaryHtml: '',
    strokes: [],
    elements: [],
    showPageNumber: true,
    updatedAt: Date.now(),
  };
}

export const NotebookEditor: React.FC<NotebookEditorProps> = ({
  notebook,
  saveStatus,
  lastSavedAt,
  darkMode,
  onToggleDarkMode,
  onUpdateNotebook,
  onOpenSettings,
  onBack,
}) => {
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [stickersOpen, setStickersOpen] = useState(false);
  const [allPagesOpen, setAllPagesOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  const [toolMode, setToolMode] = useState<EditorToolMode>('write');
  const [penColor, setPenColor] = useState('#1E293B');
  const [penWidth, setPenWidth] = useState(3);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [workspaceTab, setWorkspaceTab] = useState<'page' | 'visual-studio'>('page');
  const [editingVisualElement, setEditingVisualElement] = useState<PageElement | null>(null);

  const [zoom, setZoom] = useState(0.85);
  const deskRef = useRef<HTMLDivElement | null>(null);

  // Search inside notes
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Print state
  const [printIncludeCover, setPrintIncludeCover] = useState(true);

  // Page delete confirmation
  const [deletePageIdx, setDeletePageIdx] = useState<number | null>(null);

  // Active editable tracking & Range preservation
  const activeEditableRef = useRef<HTMLDivElement | null>(null);
  const activeFieldRef = useRef<'main' | 'cue' | 'summary'>('main');
  const savedRangeRef = useRef<Range | null>(null);
  const [isInsideTable, setIsInsideTable] = useState(false);

  // History stacks (snapshots of notebook.pages)
  const [historyPast, setHistoryPast] = useState<NotebookPage[][]>([]);
  const [historyFuture, setHistoryFuture] = useState<NotebookPage[][]>([]);
  const lastHistoryPushRef = useRef<number>(0);

  const safePageIndex = Math.min(activePageIndex, Math.max(0, notebook.pages.length - 1));
  const currentPage = notebook.pages[safePageIndex];

  // Auto-fit zoom on initial mount & responsive resize
  const fitToWidth = useCallback(() => {
    const container = deskRef.current;
    if (!container) return;
    const { pxWidth } = getCanonicalPageSize(notebook.pageSize, notebook.orientation);
    const available = container.clientWidth - 48;
    if (available > 0) {
      const fitted = Math.min(1.1, Math.max(0.4, Number((available / pxWidth).toFixed(2))));
      setZoom(fitted);
    }
  }, [notebook.pageSize, notebook.orientation]);

  useEffect(() => {
    fitToWidth();
  }, [fitToWidth]);

  // Track selection changes inside contentEditable so dropdowns (Font Size / Family) preserve cursor selection
  useEffect(() => {
    const handleSelectionChange = () => {
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) {
        setIsInsideTable(false);
        return;
      }
      const range = sel.getRangeAt(0);
      const container = range.commonAncestorContainer;
      const el = container.nodeType === 1 ? (container as HTMLElement) : container.parentElement;
      if (el && el.closest('.notebook-prose')) {
        savedRangeRef.current = range.cloneRange();
        setIsInsideTable(Boolean(el.closest('table')));
      } else {
        setIsInsideTable(false);
      }
    };
    document.addEventListener('selectionchange', handleSelectionChange);
    return () => document.removeEventListener('selectionchange', handleSelectionChange);
  }, []);

  const restoreSelection = () => {
    const sel = window.getSelection();
    if (sel && savedRangeRef.current) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
      return true;
    }
    if (activeEditableRef.current) {
      activeEditableRef.current.focus();
      return true;
    }
    return false;
  };

  const pushPagesUpdate = useCallback(
    (nextPages: NotebookPage[], recordHistory = true) => {
      if (recordHistory) {
        const now = Date.now();
        // Coalesce rapid typing bursts within 700ms into a single undo step
        if (now - lastHistoryPushRef.current > 700) {
          setHistoryPast((prev) => [...prev.slice(-39), notebook.pages]);
        }
        lastHistoryPushRef.current = now;
        setHistoryFuture([]);
      }
      onUpdateNotebook({
        ...notebook,
        pages: nextPages,
        updatedAt: Date.now(),
      });
    },
    [notebook, onUpdateNotebook]
  );

  const handleUpdateCurrentPage = useCallback(
    (updater: (prev: NotebookPage) => NotebookPage, recordHistory = true) => {
      const nextPages = notebook.pages.map((p, idx) =>
        idx === safePageIndex ? updater(p) : p
      );
      pushPagesUpdate(nextPages, recordHistory);
    },
    [notebook.pages, safePageIndex, pushPagesUpdate]
  );

  const handleUndo = useCallback(() => {
    if (historyPast.length === 0) return;
    const previous = historyPast[historyPast.length - 1];
    setHistoryPast((prev) => prev.slice(0, -1));
    setHistoryFuture((prev) => [notebook.pages, ...prev.slice(0, 39)]);
    onUpdateNotebook({
      ...notebook,
      pages: previous,
      updatedAt: Date.now(),
    });
  }, [historyPast, notebook, onUpdateNotebook]);

  const handleRedo = useCallback(() => {
    if (historyFuture.length === 0) return;
    const next = historyFuture[0];
    setHistoryFuture((prev) => prev.slice(1));
    setHistoryPast((prev) => [...prev.slice(-39), notebook.pages]);
    onUpdateNotebook({
      ...notebook,
      pages: next,
      updatedAt: Date.now(),
    });
  }, [historyFuture, notebook, onUpdateNotebook]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (workspaceTab !== 'page') return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        // Use our unified undo if not actively inside an input element
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          e.preventDefault();
          handleUndo();
        }
      } else if ((mod && e.key.toLowerCase() === 'y') || (mod && e.shiftKey && e.key.toLowerCase() === 'z')) {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          e.preventDefault();
          handleRedo();
        }
      } else if (e.altKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        setActivePageIndex((i) => Math.max(0, i - 1));
      } else if (e.altKey && e.key === 'ArrowRight') {
        e.preventDefault();
        setActivePageIndex((i) => Math.min(notebook.pages.length - 1, i + 1));
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedElementId && (e.target as HTMLElement)?.closest('.notebook-prose') === null) {
          const tag = (e.target as HTMLElement)?.tagName;
          if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
            e.preventDefault();
            handleUpdateCurrentPage(
              (prev) => ({
                ...prev,
                elements: prev.elements.filter((el) => el.id !== selectedElementId),
                updatedAt: Date.now(),
              }),
              true
            );
            setSelectedElementId(null);
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [workspaceTab, handleUndo, handleRedo, notebook.pages.length, selectedElementId, handleUpdateCurrentPage]);

  const syncActiveRegionHtml = () => {
    const el = activeEditableRef.current;
    if (!el) return;
    const html = el.innerHTML;
    const field = activeFieldRef.current;
    handleUpdateCurrentPage((prev) => {
      if (field === 'cue') return { ...prev, cornellCueHtml: html, updatedAt: Date.now() };
      if (field === 'summary') return { ...prev, cornellSummaryHtml: html, updatedAt: Date.now() };
      return { ...prev, contentHtml: html, updatedAt: Date.now() };
    }, true);
  };

  const ensureEditableFocus = () => {
    if (!activeEditableRef.current) {
      const firstEditable = document.querySelector<HTMLDivElement>(
        '#active-notebook-page-canvas .notebook-prose[data-editor-field="main"]'
      );
      if (firstEditable) {
        activeEditableRef.current = firstEditable;
        activeFieldRef.current = 'main';
        firstEditable.focus();
      }
    } else {
      restoreSelection();
    }
  };

  const handleFormatCommand = (command: string, value?: string) => {
    ensureEditableFocus();
    document.execCommand(command, false, value);
    syncActiveRegionHtml();
  };

  const handleApplyFontFamily = (family: string) => {
    ensureEditableFocus();
    document.execCommand('fontName', false, family);
    syncActiveRegionHtml();
  };

  const handleApplyFontSize = (px: string) => {
    ensureEditableFocus();
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
      const range = sel.getRangeAt(0);
      const span = document.createElement('span');
      span.style.fontSize = px;
      try {
        range.surroundContents(span);
      } catch {
        document.execCommand('fontSize', false, '4');
        const fonts = activeEditableRef.current?.querySelectorAll('font[size="4"]');
        fonts?.forEach((f) => {
          const replacement = document.createElement('span');
          replacement.style.fontSize = px;
          replacement.innerHTML = f.innerHTML;
          f.replaceWith(replacement);
        });
      }
      syncActiveRegionHtml();
    } else if (activeEditableRef.current) {
      activeEditableRef.current.style.fontSize = px;
    }
  };

  const handleInsertTable = (rows: number, cols: number) => {
    ensureEditableFocus();
    let html = '<table><thead><tr>';
    for (let c = 0; c < cols; c++) {
      html += `<th>Header ${c + 1}</th>`;
    }
    html += '</tr></thead><tbody>';
    for (let r = 1; r < rows; r++) {
      html += '<tr>';
      for (let c = 0; c < cols; c++) {
        html += '<td>&nbsp;</td>';
      }
      html += '</tr>';
    }
    html += '</tbody></table><p><br></p>';
    document.execCommand('insertHTML', false, html);
    syncActiveRegionHtml();
  };

  const handleTableAction = (action: 'addRow' | 'addCol' | 'delRow' | 'delCol' | 'delTable') => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const node = sel.getRangeAt(0).commonAncestorContainer;
    const el = node.nodeType === 1 ? (node as HTMLElement) : node.parentElement;
    const cell = el?.closest('td, th') as HTMLTableCellElement | null;
    const row = el?.closest('tr') as HTMLTableRowElement | null;
    const table = el?.closest('table') as HTMLTableElement | null;
    if (!table) return;

    if (action === 'delTable') {
      table.remove();
      setIsInsideTable(false);
      syncActiveRegionHtml();
      return;
    }

    if (action === 'addRow' && row) {
      const colCount = row.cells.length;
      const newRow = document.createElement('tr');
      for (let i = 0; i < colCount; i++) {
        const td = document.createElement('td');
        td.innerHTML = '&nbsp;';
        newRow.appendChild(td);
      }
      row.after(newRow);
    } else if (action === 'delRow' && row) {
      if (table.rows.length <= 1) {
        table.remove();
        setIsInsideTable(false);
      } else {
        row.remove();
      }
    } else if (action === 'addCol' && cell) {
      const idx = cell.cellIndex;
      Array.from(table.rows).forEach((tr, rIdx) => {
        const newCell = document.createElement(rIdx === 0 && tr.parentElement?.tagName === 'THEAD' ? 'th' : 'td');
        newCell.innerHTML = rIdx === 0 && tr.parentElement?.tagName === 'THEAD' ? 'Column' : '&nbsp;';
        const refCell = tr.cells[idx];
        if (refCell) refCell.after(newCell);
        else tr.appendChild(newCell);
      });
    } else if (action === 'delCol' && cell) {
      const idx = cell.cellIndex;
      if (table.rows[0]?.cells.length <= 1) {
        table.remove();
        setIsInsideTable(false);
      } else {
        Array.from(table.rows).forEach((tr) => {
          if (tr.cells[idx]) tr.cells[idx].remove();
        });
      }
    }
    syncActiveRegionHtml();
  };

  const handleInsertImage = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 820;
        let w = img.width;
        let h = img.height;
        if (w > maxDim) {
          h = Math.round((h * maxDim) / w);
          w = maxDim;
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL('image/png', 0.9);

        const { pxWidth, pxHeight } = getCanonicalPageSize(notebook.pageSize, notebook.orientation);
        const targetW = Math.min(280, Math.round(pxWidth * 0.45));
        const targetH = Math.round((targetW * h) / Math.max(1, w));

        const newElem: PageElement = {
          id: `elem-img-${Date.now()}`,
          kind: 'image',
          imageDataUrl: compressed,
          x: Math.round((pxWidth - targetW) / 2),
          y: Math.round((pxHeight - targetH) / 2),
          width: targetW,
          height: targetH,
          rotation: 0,
        };
        setToolMode('write');
        handleUpdateCurrentPage(
          (prev) => ({
            ...prev,
            elements: [...prev.elements, newElem],
            updatedAt: Date.now(),
          }),
          true
        );
        setSelectedElementId(newElem.id);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSelectSticker = (sticker: StickerDefinition) => {
    const { pxWidth, pxHeight } = getCanonicalPageSize(notebook.pageSize, notebook.orientation);
    const newElem: PageElement = {
      id: `elem-stk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      kind: 'sticker',
      stickerId: sticker.id,
      x: Math.round((pxWidth - sticker.defaultWidth) / 2),
      y: Math.round((pxHeight - sticker.defaultHeight) / 2),
      width: sticker.defaultWidth,
      height: sticker.defaultHeight,
      rotation: 0,
    };
    setToolMode('write');
    handleUpdateCurrentPage(
      (prev) => ({
        ...prev,
        elements: [...prev.elements, newElem],
        updatedAt: Date.now(),
      }),
      true
    );
    setSelectedElementId(newElem.id);
  };

  const handleInsertOrUpdateVisual = (spec: VisualSpec, caption: string) => {
    const cleanCaption = caption.trim() || undefined;
    if (editingVisualElement) {
      handleUpdateCurrentPage(
        (prev) => ({
          ...prev,
          elements: prev.elements.map((el) =>
            el.id === editingVisualElement.id
              ? { ...el, visualSpec: spec, caption: cleanCaption }
              : el
          ),
          updatedAt: Date.now(),
        }),
        true
      );
      setSelectedElementId(editingVisualElement.id);
      setEditingVisualElement(null);
      setWorkspaceTab('page');
      return;
    }

    const { pxWidth, pxHeight } = getCanonicalPageSize(notebook.pageSize, notebook.orientation);
    const targetW = Math.min(480, Math.round(pxWidth * 0.72));
    const targetH = Math.round(targetW * 0.65);

    const newElem: PageElement = {
      id: `elem-vis-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      kind: 'visual',
      visualSpec: spec,
      caption: cleanCaption,
      x: Math.round((pxWidth - targetW) / 2),
      y: Math.round((pxHeight - targetH) / 2),
      width: targetW,
      height: targetH,
      rotation: 0,
    };

    setToolMode('write');
    handleUpdateCurrentPage(
      (prev) => ({
        ...prev,
        elements: [...prev.elements, newElem],
        updatedAt: Date.now(),
      }),
      true
    );
    setSelectedElementId(newElem.id);
    setWorkspaceTab('page');
  };

  const handleSelectTocHeading = useCallback((entry: TocHeadingEntry) => {
    setActivePageIndex(entry.pageIndex);
    setSelectedElementId(null);
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }

    setTimeout(() => {
      const container = document.querySelector<HTMLElement>(
        `#active-notebook-page-canvas .notebook-prose[data-editor-field="${entry.field}"]`
      );
      if (!container) return;
      const { elements } = collectHeadingsFromRoot(container, entry.pageIndex, entry.field);
      const target = elements[entry.headingIndexInField];
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.classList.remove('toc-heading-flash');
        // Force reflow so repeating clicks re-trigger the flash
        void target.offsetWidth;
        target.classList.add('toc-heading-flash');
        setTimeout(() => target.classList.remove('toc-heading-flash'), 1650);
      }
    }, 60);
  }, []);

  // Page management handlers
  const handleAddPage = () => {
    const newPage = createBlankPage(currentPage.paperStyle, currentPage.paperColor);
    const nextPages = [...notebook.pages];
    nextPages.splice(safePageIndex + 1, 0, newPage);
    pushPagesUpdate(nextPages, true);
    setActivePageIndex(safePageIndex + 1);
  };

  const handleDuplicatePage = (idx: number) => {
    const source = notebook.pages[idx];
    if (!source) return;
    const copy: NotebookPage = {
      ...JSON.parse(JSON.stringify(source)),
      id: `page-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      updatedAt: Date.now(),
    };
    const nextPages = [...notebook.pages];
    nextPages.splice(idx + 1, 0, copy);
    pushPagesUpdate(nextPages, true);
    setActivePageIndex(idx + 1);
  };

  const handleMovePage = (idx: number, direction: 'up' | 'down') => {
    const target = direction === 'up' ? idx - 1 : idx + 1;
    if (target < 0 || target >= notebook.pages.length) return;
    handleReorderPage(idx, target);
  };

  const handleReorderPage = (fromIndex: number, toIndex: number) => {
    if (
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= notebook.pages.length ||
      toIndex >= notebook.pages.length
    ) {
      return;
    }
    const nextPages = [...notebook.pages];
    const [removed] = nextPages.splice(fromIndex, 1);
    nextPages.splice(toIndex, 0, removed);
    pushPagesUpdate(nextPages, true);

    if (safePageIndex === fromIndex) {
      setActivePageIndex(toIndex);
    } else if (fromIndex < safePageIndex && toIndex >= safePageIndex) {
      setActivePageIndex(safePageIndex - 1);
    } else if (fromIndex > safePageIndex && toIndex <= safePageIndex) {
      setActivePageIndex(safePageIndex + 1);
    }
  };

  const confirmDeletePage = () => {
    if (deletePageIdx === null || notebook.pages.length <= 1) return;
    const nextPages = notebook.pages.filter((_, i) => i !== deletePageIdx);
    pushPagesUpdate(nextPages, true);
    if (safePageIndex >= nextPages.length) {
      setActivePageIndex(nextPages.length - 1);
    }
    setDeletePageIdx(null);
  };

  // Search matches across pages
  const matchingPageIndices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return notebook.pages
      .map((p, idx) => {
        const text = `${p.contentHtml} ${p.cornellCueHtml || ''} ${p.cornellSummaryHtml || ''}`
          .replace(/<[^>]+>/g, ' ')
          .toLowerCase();
        return text.includes(q) ? idx : -1;
      })
      .filter((idx) => idx >= 0);
  }, [notebook.pages, searchQuery]);

  const handleJumpSearchMatch = (direction: 'next' | 'prev') => {
    if (matchingPageIndices.length === 0) return;
    if (direction === 'next') {
      const next = matchingPageIndices.find((idx) => idx > safePageIndex);
      setActivePageIndex(next !== undefined ? next : matchingPageIndices[0]);
    } else {
      const prevList = matchingPageIndices.filter((idx) => idx < safePageIndex);
      setActivePageIndex(
        prevList.length > 0 ? prevList[prevList.length - 1] : matchingPageIndices[matchingPageIndices.length - 1]
      );
    }
  };

  const handlePrint = (includeCover: boolean) => {
    setPrintIncludeCover(includeCover);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  const savedTimeLabel = lastSavedAt
    ? new Date(lastSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  const { pxWidth, pxHeight } = getCanonicalPageSize(notebook.pageSize, notebook.orientation);

  return (
    <>
      <div className="no-print flex h-screen w-full flex-col overflow-hidden bg-[#F3F0F8] dark:bg-[#110F18]">
        {/* Top Editor Header */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#191622] px-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Notebooks</span>
            </button>

            {workspaceTab === 'page' && (
              <button
                type="button"
                onClick={() => setSidebarOpen((v) => !v)}
                title="Toggle pages sidebar"
                className={`rounded-lg p-1.5 transition-colors ${
                  sidebarOpen
                    ? 'bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300'
                    : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                <PanelLeft className="h-4 w-4" />
              </button>
            )}

            <div className="min-w-0 flex items-center gap-2">
              <h1 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 truncate">
                {notebook.title}
              </h1>
              <span className="hidden lg:inline text-xs text-slate-400">·</span>
              <span className="hidden lg:inline text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                {notebook.subject}
              </span>
            </div>
          </div>

          {/* Workspace Tab Switcher: Notebook Page vs Visual Studio */}
          <div className="flex items-center rounded-lg bg-slate-100 dark:bg-slate-800/80 p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setWorkspaceTab('page');
                setEditingVisualElement(null);
              }}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                workspaceTab === 'page'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-[#2A2538] dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Notebook Page</span>
              <span className="sm:hidden">Page</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingVisualElement(null);
                setWorkspaceTab('visual-studio');
              }}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                workspaceTab === 'visual-studio'
                  ? 'bg-white text-violet-700 shadow-xs dark:bg-[#2A2538] dark:text-violet-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <LineChart className="h-3.5 w-3.5" />
              <span>Visual Studio</span>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Autosave Status */}
            <div className="hidden sm:flex items-center gap-1.5 px-2 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {saveStatus === 'saving' ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-violet-500" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Saved {savedTimeLabel && `· ${savedTimeLabel}`}</span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              title="Find inside notes (Ctrl+F)"
              className={`rounded-lg p-2 transition-colors ${
                searchOpen
                  ? 'bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              title="Keyboard shortcuts"
              className="hidden sm:inline-flex rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
            >
              <Keyboard className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              title="Notebook cover & page settings"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
            >
              <Settings2 className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onToggleDarkMode}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setExportOpen(true)}
              className="flex items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-violet-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export PDF</span>
            </button>
          </div>
        </header>

        {workspaceTab === 'visual-studio' ? (
          <VisualStudio
            initialSpec={editingVisualElement?.visualSpec ?? null}
            initialCaption={editingVisualElement?.caption ?? ''}
            isEditingExisting={Boolean(editingVisualElement)}
            onInsertOrUpdate={handleInsertOrUpdateVisual}
            onCancel={() => {
              setEditingVisualElement(null);
              setWorkspaceTab('page');
            }}
          />
        ) : (
          <>
            {/* Search Inside Notes Bar */}
            {searchOpen && (
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-violet-50/70 dark:bg-violet-950/30 px-4 py-2">
                <div className="flex flex-1 items-center gap-2 max-w-md">
                  <Search className="h-4 w-4 text-violet-500 shrink-0" />
                  <input
                    type="text"
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search text inside this notebook..."
                    className="w-full bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2">
                  {searchQuery.trim() && (
                    <span className="font-mono-tabular text-xs text-slate-600 dark:text-slate-300">
                      {matchingPageIndices.length}{' '}
                      {matchingPageIndices.length === 1 ? 'page' : 'pages'} matched
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={matchingPageIndices.length === 0}
                    onClick={() => handleJumpSearchMatch('prev')}
                    className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs text-slate-700 dark:text-slate-300 disabled:opacity-40"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={matchingPageIndices.length === 0}
                    onClick={() => handleJumpSearchMatch('next')}
                    className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs text-slate-700 dark:text-slate-300 disabled:opacity-40"
                  >
                    Next
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      setSearchQuery('');
                    }}
                    className="rounded p-1 text-slate-500 hover:bg-white dark:hover:bg-slate-800"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Formatting & Drawing Toolbar */}
            <EditorToolbar
              toolMode={toolMode}
              onToolModeChange={(m) => {
                setToolMode(m);
                if (m !== 'write') setSelectedElementId(null);
              }}
              penColor={penColor}
              onPenColorChange={setPenColor}
              penWidth={penWidth}
              onPenWidthChange={setPenWidth}
              onClearDrawings={() =>
                handleUpdateCurrentPage((prev) => ({ ...prev, strokes: [], updatedAt: Date.now() }), true)
              }
              canUndo={historyPast.length > 0}
              canRedo={historyFuture.length > 0}
              onUndo={handleUndo}
              onRedo={handleRedo}
              onFormatCommand={handleFormatCommand}
              onApplyFontSize={handleApplyFontSize}
              onApplyFontFamily={handleApplyFontFamily}
              onInsertTable={handleInsertTable}
              onTableAction={handleTableAction}
              isInsideTable={isInsideTable}
              onInsertImage={handleInsertImage}
              stickersOpen={stickersOpen}
              onToggleStickers={() => setStickersOpen((v) => !v)}
              onOpenVisualStudio={() => {
                setEditingVisualElement(null);
                setWorkspaceTab('visual-studio');
              }}
              currentPage={currentPage}
              onChangePageStyle={(style) =>
                handleUpdateCurrentPage((prev) => ({ ...prev, paperStyle: style, updatedAt: Date.now() }), true)
              }
              onChangePageColor={(color) =>
                handleUpdateCurrentPage((prev) => ({ ...prev, paperColor: color, updatedAt: Date.now() }), true)
              }
              onTogglePageNumber={() =>
                handleUpdateCurrentPage(
                  (prev) => ({ ...prev, showPageNumber: !prev.showPageNumber, updatedAt: Date.now() }),
                  true
                )
              }
            />

            {/* Workspace Main Body */}
            <div className="relative flex flex-1 min-h-0 overflow-hidden">
              {/* Pages Sidebar / Responsive Drawer */}
              {sidebarOpen && (
                <>
                  <div
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 z-20 bg-slate-900/35 backdrop-blur-[1px] md:hidden"
                    aria-hidden="true"
                  />
                  <div className="fixed inset-y-0 left-0 top-14 z-30 md:static md:z-0 h-[calc(100%-3.5rem)] md:h-full">
                    <PagesSidebar
                      notebook={notebook}
                      activePageIndex={safePageIndex}
                      onSelectPage={(idx) => {
                        setActivePageIndex(idx);
                        setSelectedElementId(null);
                        if (window.innerWidth < 768) {
                          setSidebarOpen(false);
                        }
                      }}
                      onSelectTocHeading={handleSelectTocHeading}
                      onAddPage={handleAddPage}
                      onDuplicatePage={handleDuplicatePage}
                      onDeletePage={(idx) => setDeletePageIdx(idx)}
                      onMovePage={handleMovePage}
                      onReorderPage={handleReorderPage}
                      onOpenOverview={() => setAllPagesOpen(true)}
                      onCloseDrawer={() => setSidebarOpen(false)}
                      searchQuery={searchQuery}
                    />
                  </div>
                </>
              )}

              {/* Centered Desk Surface */}
              <main
                ref={deskRef}
                className="flex-1 overflow-auto px-4 sm:px-8 py-6 sm:py-8"
              >
                <PageCanvas
                  notebook={notebook}
                  page={currentPage}
                  pageNumber={safePageIndex + 1}
                  totalPages={notebook.pages.length}
                  zoom={zoom}
                  toolMode={toolMode}
                  penColor={penColor}
                  penWidth={penWidth}
                  selectedElementId={selectedElementId}
                  onSelectElement={setSelectedElementId}
                  onFocusEditable={(el, field) => {
                    activeEditableRef.current = el;
                    activeFieldRef.current = field;
                  }}
                  onUpdatePage={handleUpdateCurrentPage}
                  onEditVisual={(el) => {
                    setEditingVisualElement(el);
                    setWorkspaceTab('visual-studio');
                  }}
                  searchQuery={searchQuery}
                />
              </main>

              {/* Stickers Drawer */}
              <StickersDrawer
                open={stickersOpen}
                onSelectSticker={handleSelectSticker}
                onClose={() => setStickersOpen(false)}
              />
            </div>

            {/* Bottom Navigation & Zoom Footer */}
            <footer className="flex h-11 shrink-0 items-center justify-between border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#191622] px-4 text-xs">
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <span>{notebook.pageSize}</span>
                <span>·</span>
                <span className="capitalize">{notebook.orientation}</span>
                <span className="hidden sm:inline">·</span>
                <span className="hidden sm:inline capitalize">{currentPage.paperStyle}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePageIndex === 0}
                  onClick={() => setActivePageIndex((i) => Math.max(0, i - 1))}
                  className="flex items-center gap-1 rounded-md px-2 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span className="hidden sm:inline">Prev</span>
                </button>
                <span className="font-mono-tabular font-medium text-slate-700 dark:text-slate-200 px-1">
                  Page {safePageIndex + 1} of {notebook.pages.length}
                </span>
                <button
                  type="button"
                  disabled={safePageIndex >= notebook.pages.length - 1}
                  onClick={() => setActivePageIndex((i) => Math.min(notebook.pages.length - 1, i + 1))}
                  className="flex items-center gap-1 rounded-md px-2 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.4, Number((z - 0.1).toFixed(2))))}
                  title="Zoom out"
                  className="rounded-md p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={fitToWidth}
                  title="Fit page width"
                  className="font-mono-tabular rounded-md px-2 py-0.5 text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {Math.round(zoom * 100)}%
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.1).toFixed(2))))}
                  title="Zoom in"
                  className="rounded-md p-1 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
              </div>
            </footer>
          </>
        )}
      </div>

      {/* Modals */}
      <AllPagesModal
        open={allPagesOpen}
        notebook={notebook}
        activePageIndex={safePageIndex}
        onSelectPage={(idx) => setActivePageIndex(idx)}
        onAddPage={handleAddPage}
        onDuplicatePage={handleDuplicatePage}
        onDeletePage={(idx) => setDeletePageIdx(idx)}
        onMovePage={handleMovePage}
        onClose={() => setAllPagesOpen(false)}
      />

      <ExportPrintModal
        open={exportOpen}
        notebook={notebook}
        activePageIndex={safePageIndex}
        onPrint={handlePrint}
        onClose={() => setExportOpen(false)}
      />

      <ConfirmModal
        open={deletePageIdx !== null}
        title="Delete Page?"
        description={`Are you sure you want to remove Page ${(deletePageIdx ?? 0) + 1}? This action can be undone using Undo in the editor toolbar.`}
        confirmLabel="Delete Page"
        variant="danger"
        onConfirm={confirmDeletePage}
        onCancel={() => setDeletePageIdx(null)}
      />

      {/* Keyboard Shortcuts Modal */}
      {shortcutsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4"
          onClick={() => setShortcutsOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1E1B29] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Keyboard Shortcuts
              </h3>
              <button
                type="button"
                onClick={() => setShortcutsOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2.5 text-sm">
              {[
                ['Ctrl / Cmd + B', 'Bold text'],
                ['Ctrl / Cmd + I', 'Italic text'],
                ['Ctrl / Cmd + U', 'Underline text'],
                ['Ctrl / Cmd + Z', 'Undo change'],
                ['Ctrl / Cmd + Shift + Z', 'Redo change'],
                ['Ctrl / Cmd + F', 'Search inside notes'],
                ['Alt + Left / Right', 'Previous / Next page'],
                ['Delete / Backspace', 'Remove selected sticker or image'],
              ].map(([keys, desc]) => (
                <div key={keys} className="flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{desc}</span>
                  <kbd className="font-mono-tabular rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-0.5 text-xs text-slate-700 dark:text-slate-300">
                    {keys}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Print-Only Multi-Page Container */}
      <div className="print-only-container">
        {printIncludeCover && (
          <div
            className="print-page-break"
            style={{ width: `${pxWidth}px`, height: `${pxHeight}px` }}
          >
            <NotebookCoverArt
              title={notebook.title}
              subject={notebook.subject}
              cover={notebook.cover}
              className="h-full w-full rounded-none border-0"
            />
          </div>
        )}
        {notebook.pages.map((p, idx) => (
          <div
            key={p.id}
            className="print-page-break"
            style={{ width: `${pxWidth}px`, height: `${pxHeight}px` }}
          >
            <StaticPageView
              notebook={notebook}
              page={p}
              pageNumber={idx + 1}
              totalPages={notebook.pages.length}
              idPrefix={`print-${idx}`}
            />
          </div>
        ))}
      </div>
    </>
  );
};
