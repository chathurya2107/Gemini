import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Grid,
  GripVertical,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { getCanonicalPageSize } from '../../constants/notebookPresets';
import { Notebook } from '../../types/notebook';
import { StaticPageView } from './StaticPageView';

interface PagesSidebarProps {
  notebook: Notebook;
  activePageIndex: number;
  onSelectPage: (index: number) => void;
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

  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  const normalizedQuery = searchQuery?.trim().toLowerCase() || '';

  useEffect(() => {
    const activeEl = itemRefs.current[activePageIndex];
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [activePageIndex]);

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
      aria-label="Notebook pages sidebar"
      className="flex h-full w-[228px] shrink-0 flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#191622] shadow-lg md:shadow-none"
    >
      <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 px-3 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Pages
          </span>
          <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
            ({notebook.pages.length})
          </span>
        </div>
        <div className="flex items-center gap-1">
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
            className="flex items-center gap-1 rounded-md bg-violet-50 dark:bg-violet-950/60 px-2 py-1 text-xs font-medium text-violet-700 dark:text-violet-300 hover:bg-violet-100 dark:hover:bg-violet-900/70 transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
          {onCloseDrawer && (
            <button
              type="button"
              onClick={onCloseDrawer}
              title="Close pages drawer"
              className="md:hidden rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <p className="border-b border-slate-100 dark:border-slate-800/70 px-3 py-1.5 text-[11px] text-slate-400 dark:text-slate-500">
        Drag thumbnails to reorder pages
      </p>

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
        {notebook.pages.map((page, idx) => {
          const isActive = idx === activePageIndex;
          const isDragging = draggedIndex === idx;
          const isDropTarget = dropTargetIndex === idx && draggedIndex !== null && draggedIndex !== idx;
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
    </aside>
  );
};
