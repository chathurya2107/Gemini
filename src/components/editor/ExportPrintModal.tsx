import React, { useState } from 'react';
import { Download, FileArchive, FileImage, FileText, Printer, X } from 'lucide-react';
import { Notebook } from '../../types/notebook';
import {
  exportBackupJson,
  exportNotebookToPdf,
  exportSinglePageToPdf,
  exportSinglePageToPng,
  sanitizeFilename,
} from '../../utils/exportUtils';

interface ExportPrintModalProps {
  open: boolean;
  notebook: Notebook;
  activePageIndex: number;
  onPrint: (includeCover: boolean) => void;
  onClose: () => void;
}

export const ExportPrintModal: React.FC<ExportPrintModalProps> = ({
  open,
  notebook,
  activePageIndex,
  onPrint,
  onClose,
}) => {
  const [includeCover, setIncludeCover] = useState(true);
  const [exporting, setExporting] = useState<string | null>(null);
  const [progressText, setProgressText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!open) return null;

  const handleFullPdf = async () => {
    setErrorMsg('');
    setExporting('full-pdf');
    setProgressText('Preparing pages...');
    try {
      await exportNotebookToPdf(notebook, {
        includeCover,
        onProgress: (curr, total) => setProgressText(`Rendering page ${curr} of ${total}...`),
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'PDF export failed. Please try again.');
    } finally {
      setExporting(null);
      setProgressText('');
    }
  };

  const handlePagePdf = async () => {
    setErrorMsg('');
    setExporting('page-pdf');
    try {
      await exportSinglePageToPdf(notebook, activePageIndex);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Page PDF export failed.');
    } finally {
      setExporting(null);
    }
  };

  const handlePagePng = async () => {
    setErrorMsg('');
    setExporting('page-png');
    try {
      await exportSinglePageToPng(notebook, activePageIndex);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Page PNG export failed.');
    } finally {
      setExporting(null);
    }
  };

  const handleBackup = () => {
    exportBackupJson([notebook], `${sanitizeFilename(notebook.title)}_backup.json`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1E1B29] p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
              Export &amp; Print Notebook
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {notebook.title} · {notebook.pages.length}{' '}
              {notebook.pages.length === 1 ? 'page' : 'pages'} · {notebook.pageSize}{' '}
              {notebook.orientation}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {/* Cover toggle */}
          <label className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 px-4 py-3 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Include notebook cover page
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Adds your custom cover as the first page of PDF &amp; print exports
              </p>
            </div>
            <input
              type="checkbox"
              checked={includeCover}
              onChange={(e) => setIncludeCover(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
            />
          </label>

          {/* Primary Full PDF */}
          <button
            type="button"
            disabled={exporting !== null}
            onClick={handleFullPdf}
            className="flex w-full items-center justify-between rounded-xl bg-violet-600 px-4 py-3.5 text-left text-white hover:bg-violet-700 disabled:opacity-60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Download className="h-5 w-5 shrink-0" />
              <div>
                <p className="text-sm font-semibold">Download Complete Notebook (PDF)</p>
                <p className="text-xs text-violet-100">
                  {exporting === 'full-pdf'
                    ? progressText
                    : `All ${notebook.pages.length} pages formatted to ${notebook.pageSize}`}
                </p>
              </div>
            </div>
            <span className="font-mono-tabular text-xs font-medium bg-white/15 px-2.5 py-1 rounded-md">
              .PDF
            </span>
          </button>

          {/* Secondary Single Page & Print */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              disabled={exporting !== null}
              onClick={handlePagePdf}
              className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-60"
            >
              <FileText className="h-4 w-4 text-pink-500 shrink-0" />
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {exporting === 'page-pdf' ? 'Exporting...' : `Page ${activePageIndex + 1} PDF`}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Single page only</p>
              </div>
            </button>

            <button
              type="button"
              disabled={exporting !== null}
              onClick={handlePagePng}
              className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-60"
            >
              <FileImage className="h-4 w-4 text-sky-500 shrink-0" />
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {exporting === 'page-png' ? 'Exporting...' : `Page ${activePageIndex + 1} Image`}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">High-res PNG</p>
              </div>
            </button>

            <button
              type="button"
              disabled={exporting !== null}
              onClick={() => {
                onClose();
                setTimeout(() => onPrint(includeCover), 120);
              }}
              className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <Printer className="h-4 w-4 text-emerald-500 shrink-0" />
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Print Notebook
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">System print dialog</p>
              </div>
            </button>

            <button
              type="button"
              onClick={handleBackup}
              className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <FileArchive className="h-4 w-4 text-violet-500 shrink-0" />
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Backup File
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Save .json archive</p>
              </div>
            </button>
          </div>

          {errorMsg && (
            <p className="rounded-lg bg-rose-50 dark:bg-rose-950/40 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
              {errorMsg}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
