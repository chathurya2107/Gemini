import { Notebook } from '../types/notebook';

const DB_NAME = 'pastelpages_db';
const DB_VERSION = 1;
const NOTEBOOKS_STORE = 'notebooks';
const SETTINGS_STORE = 'settings';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this environment.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(NOTEBOOKS_STORE)) {
        db.createObjectStore(NOTEBOOKS_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(SETTINGS_STORE)) {
        db.createObjectStore(SETTINGS_STORE, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function getAllNotebooks(): Promise<Notebook[]> {
  try {
    const db = await openDatabase();
    return await new Promise<Notebook[]>((resolve, reject) => {
      const tx = db.transaction(NOTEBOOKS_STORE, 'readonly');
      const store = tx.objectStore(NOTEBOOKS_STORE);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as Notebook[]) || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    const raw = localStorage.getItem('pastelpages_notebooks_fallback');
    return raw ? (JSON.parse(raw) as Notebook[]) : [];
  }
}

export async function saveNotebook(notebook: Notebook): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(NOTEBOOKS_STORE, 'readwrite');
      const store = tx.objectStore(NOTEBOOKS_STORE);
      const req = store.put(notebook);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    const existing = await getAllNotebooks();
    const idx = existing.findIndex((n) => n.id === notebook.id);
    if (idx >= 0) existing[idx] = notebook;
    else existing.push(notebook);
    localStorage.setItem('pastelpages_notebooks_fallback', JSON.stringify(existing));
  }
}

export async function saveManyNotebooks(notebooks: Notebook[]): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(NOTEBOOKS_STORE, 'readwrite');
      const store = tx.objectStore(NOTEBOOKS_STORE);
      for (const nb of notebooks) {
        store.put(nb);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    localStorage.setItem('pastelpages_notebooks_fallback', JSON.stringify(notebooks));
  }
}

export async function deleteNotebookFromDb(id: string): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(NOTEBOOKS_STORE, 'readwrite');
      const store = tx.objectStore(NOTEBOOKS_STORE);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    const existing = await getAllNotebooks();
    const next = existing.filter((n) => n.id !== id);
    localStorage.setItem('pastelpages_notebooks_fallback', JSON.stringify(next));
  }
}

export async function getSetting<T>(key: string, defaultValue: T): Promise<T> {
  try {
    const db = await openDatabase();
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(SETTINGS_STORE, 'readonly');
      const store = tx.objectStore(SETTINGS_STORE);
      const req = store.get(key);
      req.onsuccess = () => {
        const result = req.result as { key: string; value: T } | undefined;
        resolve(result ? result.value : defaultValue);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    const raw = localStorage.getItem(`pastelpages_setting_${key}`);
    return raw ? (JSON.parse(raw) as T) : defaultValue;
  }
}

export async function setSetting<T>(key: string, value: T): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(SETTINGS_STORE, 'readwrite');
      const store = tx.objectStore(SETTINGS_STORE);
      const req = store.put({ key, value });
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    localStorage.setItem(`pastelpages_setting_${key}`, JSON.stringify(value));
  }
}
