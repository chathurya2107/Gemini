import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  FileText,
  Grid,
  GripVertical,
  ListTree,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { getCanonicalPageSize } from '../../constants/notebookPresets';
import { Notebook } from '../../types/notebook';
import { extractNotebookToc, TocHeadingEntry } from '../../utils/tocUtils';
import { StaticPageView } from './StaticPageView';

interface PagesSidebarProps {
  notebook: Notebook;
  activePageIndex: number;
  onSelectPage: (index: number) => void;
  onSelectTocHeading?: (entry: TocHeadingEntry) => void;
  onAddPage: () => void;
  onDuplicatePage: (index: number) => void;
  onDeletePage: (index: number) => void;
  onMovePage: (index: number, direction: 'up' | 'down') => void;
  onReorderPage: (fromIndex: number, toIndex: number) => void;
  onOpenOverview: () => void;
  onCloseDrawer?: () => void;
  searchQuery?: string;
}

export const PagesSidebar: React.FC<PagesSidebarProps> = ({
  notebook,
  activePageIndex,
  onSelectPage,
  onSelectTocHeading,
  onAddPage,
  onDuplicatePage,
  onDeletePage,
  onMovePage,
  onReorderPage,
  onOpenOverview,
  onCloseDrawer,
  searchQuery,
}) => {
  const { pxWidth, pxHeight } = getCanonicalPageSize(notebook.pageSize, notebook.orientation);
  const thumbWidth = 142;
  const thumbScale = thumbWidth / pxWidth;
  const thumbHeight = Math.round(pxHeight * thumbScale);

  const [sidebarTab, setSidebarTab] = useState<'pages' | 'toc'>('pages');
  const [tocFilter, setTocFilter] = useState('');

  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  const normalizedQuery = searchQuery?.trim().toLowerCase() || '';

  const tocEntries = useMemo(() => extractNotebookToc(notebook.pages), [notebook.pages]);

  const filteredTocEntries = useMemo(() => {
    const q = tocFilter.trim().toLowerCase();
    if (!q) return tocEntries;
    return tocEntries.filter((e) => e.text.toLowerCase().includes(q));
  }, [tocEntries, tocFilter]);

  useEffect(() => {
    if (sidebarTab !== 'pages') return;
    const activeEl = itemRefs.current[activePageIndex];
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [activePageIndex, sidebarTab]);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, idx: number) => {
    setDraggedIndex(idx);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(idx));
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, idx: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (draggedIndex !== null && dropTargetIndex !== idx) {
      setDropTargetIndex(idx);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, toIndex: number) => {
    e.preventDefault();
    const fromStr = e.dataTransfer.getData('text/plain');
    const fromIndex = draggedIndex !== null ? draggedIndex : Number.parseInt(fromStr, 10);
    if (!Number.isNaN(fromIndex) && fromIndex !== toIndex) {
      onReorderPage(fromIndex, toIndex);
    }
    setDraggedIndex(null);
    setDropTargetIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDropTargetIndex(null);
  };

  return (
    <aside
      aria-label="Notebook pages and contents sidebar"
      className="flex h-full w-[244px] shrink-0 flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#191622] shadow-lg md:shadow-none"
    >
      {/* Top Action Header */}
      <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 px-3 py-2">
        <div className="flex items-center rounded-lg bg-slate-100 dark:bg-slate-800/80 p-0.5">
          <button
            type="button"
            onClick={() => setSidebarTab('pages')}
            className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
              sidebarTab === 'pages'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-[#2A2538] dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <FileText className="h-3 w-3" />
            <span>Pages ({notebook.pages.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSidebarTab('toc')}
            className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
              sidebarTab === 'toc'
                ? 'bg-white text-violet-700 shadow-xs dark:bg-[#2A2538] dark:text-violet-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <ListTree className="h-3 w-3" />
            <span>Contents</span>
          </button>
        </div>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={onOpenOverview}
            title="Preview all pages"
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
          >
            <Grid className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onAddPage}
            title="Add new page"
            className="rounded-md p-1.5 bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 hover:bg-violet-100 dark:hover:bg-violet-900/70 transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          {onCloseDrawer && (
            <button
              type="button"
              onClick={onCloseDrawer}
              title="Close sidebar"
              className="md:hidden rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {sidebarTab === 'pages' ? (
        <>
          <p className="border-b border-slate-100 dark:border-slate-800/70 px-3 py-1.5 text-[11px] text-slate-400 dark:text-slate-500">
            Drag thumbnails to reorder pages
          </p>

          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
            {notebook.pages.map((page, idx) => {
              const isActive = idx === activePageIndex;
              const isDragging = draggedIndex === idx;
              const isDropTarget =
                dropTargetIndex === idx && draggedIndex !== null && draggedIndex !== idx;
              const dropAfter = isDropTarget && draggedIndex !== null && draggedIndex < idx;
              const dropBefore = isDropTarget && draggedIndex !== null && draggedIndex > idx;

              const matchesSearch =
                normalizedQuery.length > 0 &&
                `${page.contentHtml} ${page.cornellCueHtml || ''} ${page.cornellSummaryHtml || ''}`
                  .replace(/<[^>]+>/g, ' ')
                  .toLowerCase()
                  .includes(normalizedQuery);

              return (
                <div
                  key={page.id}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  draggable
                  onDragStart={(e) => handleDragStart(e, idx)}
                  onDragOver={(e) => handleDragOver(e, idx)}
                  onDrop={(e) => handleDrop(e, idx)}
                  onDragEnd={handleDragEnd}
                  className={`group relative rounded-xl p-2 transition-all border cursor-grab active:cursor-grabbing ${
                    isDragging
                      ? 'opacity-45 scale-[0.98] border-violet-300 dark:border-violet-700'
                      : isActive
                      ? 'border-violet-400 bg-violet-50/75 dark:border-violet-500 dark:bg-violet-950/35'
                      : matchesSearch
                      ? 'border-pink-300 bg-pink-50/40 dark:border-pink-700 dark:bg-pink-950/20'
                      : 'border-transparent hover:bg-slate-100/75 dark:hover:bg-slate-800/40'
                  }`}
                >
                  {dropBefore && (
                    <div className="pointer-events-none absolute -top-2 left-2 right-2 h-0.5 rounded-full bg-violet-500" />
                  )}
                  {dropAfter && (
                    <div className="pointer-events-none absolute -bottom-2 left-2 right-2 h-0.5 rounded-full bg-violet-500" />
                  )}

                  <div className="relative mx-auto" style={{ width: thumbWidth }}>
                    <button
                      type="button"
                      onClick={() => onSelectPage(idx)}
                      className="relative block overflow-hidden rounded-md border border-slate-200 dark:border-slate-700 shadow-xs bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                      style={{ width: thumbWidth, height: thumbHeight }}
                    >
                      <div
                        className="pointer-events-none origin-top-left"
                        style={{
                          width: pxWidth,
                          height: pxHeight,
                          transform: `scale(${thumbScale})`,
                        }}
                      >
                        <StaticPageView
                          notebook={notebook}
                          page={page}
                          pageNumber={idx + 1}
                          totalPages={notebook.pages.length}
                          idPrefix={`thumb-${idx}`}
                        />
                      </div>
                    </button>

                    {/* Quick Delete Floating Button */}
                    {notebook.pages.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeletePage(idx);
                        }}
                        title={`Delete Page ${idx + 1}`}
                        aria-label={`Delete Page ${idx + 1}`}
                        className="absolute top-1.5 right-1.5 rounded-md bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-700 p-1 text-rose-500 shadow-xs opacity-100 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-opacity"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>

                  <div className="mt-2 flex items-center justify-between px-0.5">
                    <div className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                      <GripVertical className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                      <span className="font-mono-tabular text-[11px] font-medium">
                        Page {idx + 1}
                      </span>
                    </div>

                    <div className="flex items-center gap-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => onMovePage(idx, 'up')}
                        title="Move page up"
                        className="rounded p-1 text-slate-500 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === notebook.pages.length - 1}
                        onClick={() => onMovePage(idx, 'down')}
                        title="Move page down"
                        className="rounded p-1 text-slate-500 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicatePage(idx)}
                        title="Duplicate page"
                        className="rounded p-1 text-slate-500 hover:bg-white dark:hover:bg-slate-800"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        /* Auto-Generated Table of Contents */
        <div className="flex flex-1 min-h-0 flex-col">
          <div className="border-b border-slate-100 dark:border-slate-800/70 px-3 py-2">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                Table of Contents
              </span>
              <span className="font-mono-tabular text-[10.5px] text-slate-400 dark:text-slate-500">
                {tocEntries.length} {tocEntries.length === 1 ? 'heading' : 'headings'}
              </span>
            </div>
            {tocEntries.length > 0 && (
              <div className="relative">
                <Search className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={tocFilter}
                  onChange={(e) => setTocFilter(e.target.value)}
                  placeholder="Filter headings..."
                  className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 py-1 pl-6 pr-6 text-[11px] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:border-violet-400 focus:outline-none"
                />
                {tocFilter && (
                  <button
                    type="button"
                    onClick={() => setTocFilter('')}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto px-2 py-2.5 space-y-0.5">
            {tocEntries.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-700/80 p-4 text-center mt-2">
                <ListTree className="mx-auto h-6 w-6 text-violet-400 mb-2" />
                <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
                  No headings detected yet
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                  Select a line on any page and pick{' '}
                  <span className="font-semibold text-violet-600 dark:text-violet-400">
                    Heading 1–3
                  </span>{' '}
                  in the toolbar to build your Table of Contents automatically.
                </p>
              </div>
            ) : filteredTocEntries.length === 0 ? (
              <p className="px-2 py-4 text-center text-xs text-slate-400 dark:text-slate-500">
                No headings match "{tocFilter}".
              </p>
            ) : (
              filteredTocEntries.map((entry) => {
                const isOnActivePage = entry.pageIndex === activePageIndex;
                const indentClass =
                  entry.level === 1 ? 'pl-2' : entry.level === 2 ? 'pl-4' : 'pl-6';

                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => {
                      if (onSelectTocHeading) {
                        onSelectTocHeading(entry);
                      } else {
                        onSelectPage(entry.pageIndex);
                      }
                    }}
                    className={`group flex w-full items-start justify-between gap-2 rounded-lg py-1.5 pr-2 text-left transition-colors ${indentClass} ${
                      isOnActivePage
                        ? 'bg-violet-50/85 text-violet-900 dark:bg-violet-950/45 dark:text-violet-100'
                        : 'text-slate-700 hover:bg-slate-100/80 dark:text-slate-300 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex min-w-0 items-start gap-1.5">
                      <span
                        className={`mt-1.5 shrink-0 rounded-full ${
                          entry.level === 1
                            ? 'h-1.5 w-1.5 bg-violet-500'
                            : entry.level === 2
                            ? 'h-1.5 w-1.5 bg-pink-400'
                            : 'h-1 w-1 bg-slate-400'
                        }`}
                      />
                      <span
                        className={`truncate text-xs leading-snug ${
                          entry.level === 1
                            ? 'font-semibold'
                            : entry.level === 2
                            ? 'font-medium'
                            : 'font-normal text-slate-600 dark:text-slate-400'
                        }`}
                        title={entry.text}
                      >
                        {entry.text}
                      </span>
                    </div>
                    <span className="font-mono-tabular shrink-0 text-[10.5px] text-slate-400 group-hover:text-violet-600 dark:text-slate-500 dark:group-hover:text-violet-400 pt-0.5">
                      p.{entry.pageNumber}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </aside>
  );
};
