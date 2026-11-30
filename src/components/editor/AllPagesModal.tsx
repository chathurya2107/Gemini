import React from 'react';
import { ArrowDown, ArrowUp, Copy, Plus, Trash2, X } from 'lucide-react';
import { getCanonicalPageSize } from '../../constants/notebookPresets';
import { Notebook } from '../../types/notebook';
import { StaticPageView } from './StaticPageView';

interface AllPagesModalProps {
  open: boolean;
  notebook: Notebook;
  activePageIndex: number;
  onSelectPage: (idx: number) => void;
  onAddPage: () => void;
  onDuplicatePage: (idx: number) => void;
  onDeletePage: (idx: number) => void;
  onMovePage: (idx: number, direction: 'up' | 'down') => void;
  onClose: () => void;
}

export const AllPagesModal: React.FC<AllPagesModalProps> = ({
  open,
  notebook,
  activePageIndex,
  onSelectPage,
  onAddPage,
  onDuplicatePage,
  onDeletePage,
  onMovePage,
  onClose,
}) => {
  if (!open) return null;

  const { pxWidth, pxHeight } = getCanonicalPageSize(notebook.pageSize, notebook.orientation);
  const previewW = notebook.orientation === 'landscape' ? 250 : 200;
  const scale = previewW / pxWidth;
  const previewH = Math.round(pxHeight * scale);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-5xl flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#FAF8FC] dark:bg-[#191622] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
              All Pages Overview
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {notebook.title} · {notebook.pages.length}{' '}
              {notebook.pages.length === 1 ? 'page' : 'pages'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onAddPage}
              className="flex items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-violet-700 transition-colors whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              Add Page
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 justify-items-center">
            {notebook.pages.map((page, idx) => {
              const isActive = idx === activePageIndex;
              return (
                <div
                  key={page.id}
                  className={`flex flex-col items-center rounded-xl p-3 border transition-colors ${
                    isActive
                      ? 'border-violet-400 bg-violet-50/70 dark:border-violet-500 dark:bg-violet-950/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#221E2E]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectPage(idx);
                      onClose();
                    }}
                    className="relative overflow-hidden rounded-md border border-slate-200 dark:border-slate-700 shadow-sm bg-white hover:opacity-95 transition-opacity"
                    style={{ width: previewW, height: previewH }}
                  >
                    <div
                      className="pointer-events-none origin-top-left"
                      style={{ width: pxWidth, height: pxHeight, transform: `scale(${scale})` }}
                    >
                      <StaticPageView
                        notebook={notebook}
                        page={page}
                        pageNumber={idx + 1}
                        totalPages={notebook.pages.length}
                        idPrefix={`overview-${idx}`}
                      />
                    </div>
                  </button>

                  <div className="mt-3 flex w-full items-center justify-between">
                    <span className="font-mono-tabular text-xs font-medium text-slate-700 dark:text-slate-300">
                      Page {idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => onMovePage(idx, 'up')}
                        title="Move earlier"
                        className="rounded p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === notebook.pages.length - 1}
                        onClick={() => onMovePage(idx, 'down')}
                        title="Move later"
                        className="rounded p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicatePage(idx)}
                        title="Duplicate"
                        className="rounded p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={notebook.pages.length <= 1}
                        onClick={() => onDeletePage(idx)}
                        title="Delete"
                        className="rounded p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 disabled:opacity-30"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
