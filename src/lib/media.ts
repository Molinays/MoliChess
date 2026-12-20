// File multimediali scelti dall'utente (per ora: il video della mossa brillante).
// Restano solo su questo PC, in IndexedDB: non fanno parte dell'app né dell'installer.

const DB = 'molichess-media';
const STORE = 'files';

function open(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((res, rej) => {
    const r = fn(db.transaction(STORE, mode).objectStore(STORE));
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

export const saveMedia = (key: string, blob: Blob) => tx('readwrite', (s) => s.put(blob, key));
export const deleteMedia = (key: string) => tx('readwrite', (s) => s.delete(key));
export const loadMedia = (key: string) => tx<Blob | undefined>('readonly', (s) => s.get(key) as IDBRequest<Blob | undefined>);

export const BRILLIANT_VIDEO = 'brilliant-video';
