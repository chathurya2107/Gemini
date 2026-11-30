/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CreateNotebookModal } from './components/dashboard/CreateNotebookModal';
import { Dashboard } from './components/dashboard/Dashboard';
import { NotebookEditor } from './components/editor/NotebookEditor';
import {
  Notebook,
  NotebookCover,
  PageOrientation,
  PageSize,
  PaperStyle,
  SaveStatus,
} from './types/notebook';
import {
  deleteNotebookFromDb,
  getAllNotebooks,
  getSetting,
  saveManyNotebooks,
  saveNotebook,
  setSetting,
} from './utils/db';
import { createStarterNotebooks } from './utils/seedData';

export default function App() {
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeNotebookId, setActiveNotebookId] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);

  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);

  const [modalState, setModalState] = useState<{
    open: boolean;
    mode: 'create' | 'edit';
    target: Notebook | null;
  }>({ open: false, mode: 'create', target: null });

  const saveTimerRef = useRef<number | null>(null);
  const pendingNotebookRef = useRef<Notebook | null>(null);

  // Initial load from IndexedDB
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [storedDark, seeded, existing] = await Promise.all([
          getSetting<boolean>('darkMode', false),
          getSetting<boolean>('seeded', false),
          getAllNotebooks(),
        ]);

        if (!mounted) return;
        setDarkMode(storedDark);

        if (existing.length === 0 && !seeded) {
          const starters = createStarterNotebooks();
          await saveManyNotebooks(starters);
          await setSetting('seeded', true);
          if (!mounted) return;
          setNotebooks(starters);
        } else {
          if (!seeded) await setSetting('seeded', true);
          setNotebooks(existing);
        }
        setLastSavedAt(Date.now());
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    setSetting('darkMode', darkMode).catch(() => {});
  }, [darkMode]);

  const flushPendingSave = useCallback(async () => {
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    const pending = pendingNotebookRef.current;
    if (pending) {
      pendingNotebookRef.current = null;
      await saveNotebook(pending);
      setSaveStatus('saved');
      setLastSavedAt(Date.now());
    }
  }, []);

  useEffect(() => {
    const handleBeforeUnload = () => {
      if (pendingNotebookRef.current) {
        saveNotebook(pendingNotebookRef.current).catch(() => {});
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  const handleUpdateNotebook = useCallback((updated: Notebook) => {
    setNotebooks((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
    setSaveStatus('saving');
    pendingNotebookRef.current = updated;

    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(async () => {
      const toSave = pendingNotebookRef.current;
      pendingNotebookRef.current = null;
      saveTimerRef.current = null;
      if (toSave) {
        try {
          await saveNotebook(toSave);
          setSaveStatus('saved');
          setLastSavedAt(Date.now());
        } catch {
          setSaveStatus('error');
        }
      }
    }, 350);
  }, []);

  const handleOpenNotebook = async (id: string) => {
    await flushPendingSave();
    const target = notebooks.find((n) => n.id === id);
    if (target) {
      const touched = { ...target, lastOpenedAt: Date.now() };
      setNotebooks((prev) => prev.map((n) => (n.id === id ? touched : n)));
      saveNotebook(touched).catch(() => {});
    }
    setActiveNotebookId(id);
  };

  const handleBackToDashboard = async () => {
    await flushPendingSave();
    setActiveNotebookId(null);
  };

  const handleSaveModal = async (data: {
    title: string;
    subject: string;
    cover: NotebookCover;
    pageSize: PageSize;
    orientation: PageOrientation;
    defaultPaperStyle: PaperStyle;
    defaultPaperColor: string;
  }) => {
    const now = Date.now();
    if (modalState.mode === 'create') {
      const newNotebook: Notebook = {
        id: `nb-${now}-${Math.random().toString(36).slice(2, 7)}`,
        title: data.title,
        subject: data.subject,
        cover: data.cover,
        pageSize: data.pageSize,
        orientation: data.orientation,
        defaultPaperStyle: data.defaultPaperStyle,
        defaultPaperColor: data.defaultPaperColor,
        createdAt: now,
        updatedAt: now,
        lastOpenedAt: now,
        pages: [
          {
            id: `page-${now}-1`,
            paperStyle: data.defaultPaperStyle,
            paperColor: data.defaultPaperColor,
            contentHtml: '',
            cornellCueHtml: '',
            cornellSummaryHtml: '',
            strokes: [],
            elements: [],
            showPageNumber: true,
            updatedAt: now,
          },
        ],
      };
      setNotebooks((prev) => [newNotebook, ...prev]);
      await saveNotebook(newNotebook);
      setLastSavedAt(now);
      setModalState({ open: false, mode: 'create', target: null });
      setActiveNotebookId(newNotebook.id);
    } else if (modalState.target) {
      const updated: Notebook = {
        ...modalState.target,
        title: data.title,
        subject: data.subject,
        cover: data.cover,
        pageSize: data.pageSize,
        orientation: data.orientation,
        defaultPaperStyle: data.defaultPaperStyle,
        defaultPaperColor: data.defaultPaperColor,
        updatedAt: now,
      };
      setNotebooks((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
      await saveNotebook(updated);
      setLastSavedAt(now);
      setModalState({ open: false, mode: 'create', target: null });
    }
  };

  const handleRenameNotebook = async (id: string, newTitle: string) => {
    const target = notebooks.find((n) => n.id === id);
    if (!target) return;
    const updated = { ...target, title: newTitle, updatedAt: Date.now() };
    setNotebooks((prev) => prev.map((n) => (n.id === id ? updated : n)));
    await saveNotebook(updated);
  };

  const handleDuplicateNotebook = async (id: string) => {
    const source = notebooks.find((n) => n.id === id);
    if (!source) return;
    const now = Date.now();
    const copy: Notebook = {
      ...JSON.parse(JSON.stringify(source)),
      id: `nb-${now}-${Math.random().toString(36).slice(2, 7)}`,
      title: `${source.title} (Copy)`,
      createdAt: now,
      updatedAt: now,
      lastOpenedAt: now,
    };
    setNotebooks((prev) => [copy, ...prev]);
    await saveNotebook(copy);
  };

  const handleDeleteNotebook = async (id: string) => {
    setNotebooks((prev) => prev.filter((n) => n.id !== id));
    await deleteNotebookFromDb(id);
    if (activeNotebookId === id) {
      setActiveNotebookId(null);
    }
  };

  const handleImportNotebooks = async (imported: Notebook[]) => {
    setNotebooks((prev) => [...imported, ...prev]);
    await saveManyNotebooks(imported);
  };

  const availableSubjects = useMemo(
    () => Array.from(new Set(notebooks.map((n) => n.subject).filter(Boolean))),
    [notebooks]
  );

  const activeNotebook = useMemo(
    () => notebooks.find((n) => n.id === activeNotebookId) || null,
    [notebooks, activeNotebookId]
  );

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF8FC] dark:bg-[#13111A]">
        <div className="text-center space-y-2">
          <div className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
            PastelPages
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Loading your local notebooks...
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {activeNotebook ? (
        <NotebookEditor
          notebook={activeNotebook}
          saveStatus={saveStatus}
          lastSavedAt={lastSavedAt}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          onUpdateNotebook={handleUpdateNotebook}
          onOpenSettings={() =>
            setModalState({ open: true, mode: 'edit', target: activeNotebook })
          }
          onBack={handleBackToDashboard}
        />
      ) : (
        <Dashboard
          notebooks={notebooks}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          onOpenNotebook={handleOpenNotebook}
          onCreateNew={() =>
            setModalState({ open: true, mode: 'create', target: null })
          }
          onEditSettings={(nb) =>
            setModalState({ open: true, mode: 'edit', target: nb })
          }
          onRenameNotebook={handleRenameNotebook}
          onDuplicateNotebook={handleDuplicateNotebook}
          onDeleteNotebook={handleDeleteNotebook}
          onImportNotebooks={handleImportNotebooks}
        />
      )}

      <CreateNotebookModal
        open={modalState.open}
        mode={modalState.mode}
        initialNotebook={modalState.target}
        availableSubjects={availableSubjects}
        onSave={handleSaveModal}
        onClose={() => setModalState({ open: false, mode: 'create', target: null })}
      />
    </>
  );
}
