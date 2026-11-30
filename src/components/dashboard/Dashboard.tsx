import React, { useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Copy,
  Download,
  Edit3,
  FileText,
  FolderOpen,
  Moon,
  MoreVertical,
  Plus,
  Search,
  Settings2,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { Notebook } from '../../types/notebook';
import { exportBackupJson, parseBackupFile, sanitizeFilename } from '../../utils/exportUtils';
import { ConfirmModal } from '../common/ConfirmModal';
import { NotebookCoverArt } from '../common/NotebookCoverArt';

interface DashboardProps {
  notebooks: Notebook[];
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenNotebook: (id: string) => void;
  onCreateNew: () => void;
  onEditSettings: (notebook: Notebook) => void;
  onRenameNotebook: (id: string, newTitle: string) => void;
  onDuplicateNotebook: (id: string) => void;
  onDeleteNotebook: (id: string) => void;
  onImportNotebooks: (imported: Notebook[]) => void;
}

function formatRelativeDate(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 2) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export const Dashboard: React.FC<DashboardProps> = ({
  notebooks,
  darkMode,
  onToggleDarkMode,
  onOpenNotebook,
  onCreateNew,
  onEditSettings,
  onRenameNotebook,
  onDuplicateNotebook,
  onDeleteNotebook,
  onImportNotebooks,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [activeNav, setActiveNav] = useState<'all' | 'recent' | 'subjects'>('all');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [renameTarget, setRenameTarget] = useState<Notebook | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Notebook | null>(null);
  const [importNotice, setImportNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const backupInputRef = useRef<HTMLInputElement | null>(null);

  const subjects = useMemo(() => {
    const set = new Set<string>();
    notebooks.forEach((n) => {
      if (n.subject) set.add(n.subject);
    });
    return ['All', ...Array.from(set).sort()];
  }, [notebooks]);

  const totalPages = useMemo(
    () => notebooks.reduce((sum, n) => sum + n.pages.length, 0),
    [notebooks]
  );

  const recentlyEdited = useMemo(
    () => [...notebooks].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 3),
    [notebooks]
  );

  const filteredNotebooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = [...notebooks].sort((a, b) => b.updatedAt - a.updatedAt);

    if (selectedSubject !== 'All') {
      list = list.filter((n) => n.subject === selectedSubject);
    }

    if (q) {
      list = list.filter((n) => {
        if (n.title.toLowerCase().includes(q) || n.subject.toLowerCase().includes(q)) {
          return true;
        }
        return n.pages.some((p) => {
          const text = stripHtml(
            `${p.contentHtml} ${p.cornellCueHtml || ''} ${p.cornellSummaryHtml || ''}`
          ).toLowerCase();
          return text.includes(q);
        });
      });
    }

    return list;
  }, [notebooks, searchQuery, selectedSubject]);

  // Inside-notes snippet matches when searching
  const noteSnippetMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    const results: { notebook: Notebook; pageIndex: number; snippet: string }[] = [];
    for (const nb of notebooks) {
      nb.pages.forEach((p, idx) => {
        const plain = stripHtml(
          `${p.contentHtml} ${p.cornellCueHtml || ''} ${p.cornellSummaryHtml || ''}`
        );
        const pos = plain.toLowerCase().indexOf(q);
        if (pos >= 0) {
          const start = Math.max(0, pos - 40);
          const end = Math.min(plain.length, pos + q.length + 70);
          const snippet =
            (start > 0 ? '...' : '') + plain.slice(start, end) + (end < plain.length ? '...' : '');
          results.push({ notebook: nb, pageIndex: idx, snippet });
        }
      });
    }
    return results.slice(0, 8);
  }, [notebooks, searchQuery]);

  const handleImportFile = async (file: File) => {
    try {
      const imported = await parseBackupFile(file);
      onImportNotebooks(imported);
      setImportNotice({
        type: 'ok',
        text: `Imported ${imported.length} ${imported.length === 1 ? 'notebook' : 'notebooks'} into local storage.`,
      });
    } catch (err) {
      setImportNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to read backup file.',
      });
    }
  };

  const scrollToSection = (id: string, tab: 'all' | 'recent' | 'subjects') => {
    setActiveNav(tab);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const renderNotebookCard = (nb: Notebook) => (
    <div
      key={nb.id}
      className="group relative flex flex-col rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#1D1A27] p-4 transition-all hover:border-violet-300 dark:hover:border-violet-700 hover:shadow-sm"
    >
      <button
        type="button"
        onClick={() => onOpenNotebook(nb.id)}
        className="relative mx-auto mb-4 block w-full max-w-[180px] aspect-[3/4] transition-transform duration-200 group-hover:-translate-y-0.5"
      >
        <NotebookCoverArt
          title={nb.title}
          subject={nb.subject}
          cover={nb.cover}
          compact
          className="h-full w-full"
        />
      </button>

      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => onOpenNotebook(nb.id)}
          className="text-left min-w-0 flex-1"
        >
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
            {nb.title}
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">
            {nb.subject}
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span className="font-mono-tabular">
              {nb.pages.length} {nb.pages.length === 1 ? 'page' : 'pages'}
            </span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>{formatRelativeDate(nb.updatedAt)}</span>
          </p>
        </button>

        <div className="relative shrink-0">
          <button
            type="button"
            aria-label={`Options for ${nb.title}`}
            onClick={(e) => {
              e.stopPropagation();
              setOpenMenuId(openMenuId === nb.id ? null : nb.id);
            }}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <MoreVertical className="h-4 w-4" />
          </button>

          {openMenuId === nb.id && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 bottom-9 z-30 w-44 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#242031] py-1.5 shadow-lg text-xs"
            >
              <button
                type="button"
                onClick={() => {
                  setOpenMenuId(null);
                  onOpenNotebook(nb.id);
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <FolderOpen className="h-3.5 w-3.5" />
                Open Notebook
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenuId(null);
                  setRenameTarget(nb);
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Rename
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenuId(null);
                  onEditSettings(nb);
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Settings2 className="h-3.5 w-3.5" />
                Cover &amp; Size
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenuId(null);
                  onDuplicateNotebook(nb.id);
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Copy className="h-3.5 w-3.5" />
                Duplicate
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenMenuId(null);
                  exportBackupJson([nb], `${sanitizeFilename(nb.title)}_backup.json`);
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Download className="h-3.5 w-3.5" />
                Export Backup
              </button>
              <div className="my-1 border-t border-slate-100 dark:border-slate-700" />
              <button
                type="button"
                onClick={() => {
                  setOpenMenuId(null);
                  setDeleteTarget(nb);
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div
      className="min-h-screen bg-[#FAF8FC] dark:bg-[#13111A]"
      onClick={() => {
        if (openMenuId) setOpenMenuId(null);
      }}
    >
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-[#191622]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-3.5">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            PastelPages
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <button
              type="button"
              onClick={() => scrollToSection('my-notebooks', 'all')}
              className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                activeNav === 'all' ? 'text-slate-900 dark:text-white underline underline-offset-4 decoration-violet-400' : ''
              }`}
            >
              My Notebooks
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('recent-notebooks', 'recent')}
              className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                activeNav === 'recent' ? 'text-slate-900 dark:text-white underline underline-offset-4 decoration-violet-400' : ''
              }`}
            >
              Recently Edited
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('subjects-bar', 'subjects')}
              className={`hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                activeNav === 'subjects' ? 'text-slate-900 dark:text-white underline underline-offset-4 decoration-violet-400' : ''
              }`}
            >
              Subjects
            </button>
            <button
              type="button"
              onClick={() => backupInputRef.current?.click()}
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Import Backup
            </button>
          </nav>

          <button
            type="button"
            onClick={onCreateNew}
            className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>New Notebook</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8 space-y-10">
        {/* Welcome Banner */}
        <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-gradient-to-br from-[#FFF1F6] via-[#F5F2FF] to-[#EFFDF5] dark:from-[#241B2F] dark:via-[#1D1B2C] dark:to-[#182524] p-7 sm:p-9">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-violet-700 dark:text-violet-300">
                Personal Digital Stationery · Stored Privately on This Device
              </p>
              <h1 className="font-display mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white [text-wrap:balance]">
                Your quiet desk for class notes, journals, and study pages.
              </h1>
              <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-300">
                Customize pastel covers, write on ruled, grid, or Cornell paper, sketch diagrams,
                and export crisp multi-page PDFs anytime.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-300">
                <span className="font-mono-tabular">{notebooks.length} Notebooks</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">{totalPages} Total Pages</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">{Math.max(0, subjects.length - 1)} Subjects</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onCreateNew}
                className="flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-violet-600 px-5 py-3 text-sm font-medium text-white hover:bg-slate-800 dark:hover:bg-violet-700 transition-colors whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                Create New Notebook
              </button>
              <button
                type="button"
                onClick={() =>
                  exportBackupJson(
                    notebooks,
                    `PastelPages_All_Backups_${new Date().toISOString().slice(0, 10)}.json`
                  )
                }
                disabled={notebooks.length === 0}
                className="flex items-center gap-2 rounded-xl border border-slate-300/80 dark:border-slate-700 bg-white/85 dark:bg-slate-900/70 px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                <Download className="h-4 w-4" />
                Backup All
              </button>
            </div>
          </div>
        </section>

        {/* Workspace Controls: Search, Subject Filter, Theme Switch, Import */}
        <section
          id="subjects-bar"
          className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-5"
        >
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notebooks or text inside your notes..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1D1A27] pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-violet-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1">
              {subjects.map((subj) => (
                <button
                  key={subj}
                  type="button"
                  onClick={() => setSelectedSubject(subj)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    selectedSubject === subj
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-[#2A2538] dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {subj}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => backupInputRef.current?.click()}
              title="Import .json backup"
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1D1A27] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <Upload className="h-3.5 w-3.5" />
              Import
            </button>
            <input
              ref={backupInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  handleImportFile(file);
                  e.target.value = '';
                }
              }}
            />

            <button
              type="button"
              onClick={onToggleDarkMode}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1D1A27] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              {darkMode ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5" />}
              <span>{darkMode ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </section>

        {importNotice && (
          <div
            className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm ${
              importNotice.type === 'ok'
                ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                : 'bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200 border border-rose-200 dark:border-rose-800'
            }`}
          >
            <span>{importNotice.text}</span>
            <button
              type="button"
              onClick={() => setImportNotice(null)}
              className="text-xs underline ml-4"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Search Matches Inside Notes */}
        {noteSnippetMatches.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Matching Notes Inside Pages
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {noteSnippetMatches.map((m, i) => (
                <button
                  key={`${m.notebook.id}-${m.pageIndex}-${i}`}
                  type="button"
                  onClick={() => onOpenNotebook(m.notebook.id)}
                  className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1D1A27] p-3.5 text-left hover:border-violet-300 dark:hover:border-violet-700 transition-colors"
                >
                  <FileText className="h-4 w-4 mt-0.5 text-violet-500 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {m.notebook.title} · Page {m.pageIndex + 1}
                    </p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {m.snippet}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Recently Edited Shelf */}
        {!searchQuery.trim() && selectedSubject === 'All' && recentlyEdited.length > 0 && (
          <section id="recent-notebooks" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                Recently Edited
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {recentlyEdited.map((nb) => (
                <button
                  key={`recent-${nb.id}`}
                  type="button"
                  onClick={() => onOpenNotebook(nb.id)}
                  className="flex items-center gap-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#1D1A27] p-3.5 text-left hover:border-violet-300 dark:hover:border-violet-700 transition-colors"
                >
                  <div className="h-20 w-15 shrink-0">
                    <NotebookCoverArt
                      title={nb.title}
                      cover={nb.cover}
                      compact
                      className="h-full w-full"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {nb.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">
                      {nb.subject} · {nb.pages.length}{' '}
                      {nb.pages.length === 1 ? 'page' : 'pages'}
                    </p>
                    <p className="mt-1.5 text-[11px] text-slate-400 dark:text-slate-500">
                      Edited {formatRelativeDate(nb.updatedAt)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* My Notebooks Grid */}
        <section id="my-notebooks" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
              {selectedSubject === 'All' ? 'My Notebooks' : `${selectedSubject} Notebooks`}
            </h2>
            <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
              {filteredNotebooks.length}{' '}
              {filteredNotebooks.length === 1 ? 'notebook' : 'notebooks'}
            </span>
          </div>

          {filteredNotebooks.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-[#1D1A27]/60 px-6 py-14 text-center">
              <BookOpen className="h-9 w-9 text-violet-400 mb-3" />
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                {notebooks.length === 0
                  ? 'Create your first personal notebook'
                  : 'No notebooks match your filter'}
              </h3>
              <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
                {notebooks.length === 0
                  ? 'Pick a pastel cover, choose lined, grid, or Cornell paper, and start writing offline.'
                  : 'Try clearing your search query or switching back to All subjects.'}
              </p>
              <div className="mt-5 flex items-center gap-3">
                {(searchQuery || selectedSubject !== 'All') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedSubject('All');
                    }}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Clear Filters
                  </button>
                )}
                <button
                  type="button"
                  onClick={onCreateNew}
                  className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700"
                >
                  New Notebook
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {filteredNotebooks.map((nb) => renderNotebookCard(nb))}
            </div>
          )}
        </section>
      </main>

      {/* Rename Modal */}
      <ConfirmModal
        open={renameTarget !== null}
        title="Rename Notebook"
        description="Update the title shown on your notebook cover and dashboard."
        confirmLabel="Save Name"
        inputLabel="Notebook Name"
        initialInputValue={renameTarget?.title || ''}
        onConfirm={(nextTitle) => {
          if (renameTarget && nextTitle) {
            onRenameNotebook(renameTarget.id, nextTitle);
          }
          setRenameTarget(null);
        }}
        onCancel={() => setRenameTarget(null)}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={deleteTarget !== null}
        title="Delete Notebook?"
        description={`"${deleteTarget?.title}" and all ${deleteTarget?.pages.length || 0} pages inside it will be permanently removed from this device.`}
        confirmLabel="Delete Notebook"
        variant="danger"
        onConfirm={() => {
          if (deleteTarget) onDeleteNotebook(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
