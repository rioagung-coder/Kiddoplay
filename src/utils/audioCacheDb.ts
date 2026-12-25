const DB_NAME = 'kiddoplay_vo_cache_v1';
const DB_VERSION = 1;
const STORE_NAME = 'clips';
const MAX_CLIPS = 700;

interface StoredAudioClip {
  key: string;
  buffer: ArrayBuffer;
  updatedAt: number;
}

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openAudioCacheDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'key' });
          store.createIndex('updatedAt', 'updatedAt', { unique: false });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

export async function getCachedAudioBuffer(key: string): Promise<ArrayBuffer | null> {
  const db = await openAudioCacheDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        const record = req.result as StoredAudioClip | undefined;
        if (record && record.buffer instanceof ArrayBuffer && record.buffer.byteLength > 0) {
          resolve(record.buffer);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function pruneOldestClipsIfNeeded(db: IDBDatabase): Promise<void> {
  try {
    const count = await new Promise<number>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).count();
      req.onsuccess = () => resolve(req.result ?? 0);
      req.onerror = () => resolve(0);
    });
    if (count <= MAX_CLIPS) return;

    const toDelete = count - Math.floor(MAX_CLIPS * 0.85);
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const index = tx.objectStore(STORE_NAME).index('updatedAt');
      let deleted = 0;
      const cursorReq = index.openCursor();
      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (!cursor || deleted >= toDelete) {
          resolve();
          return;
        }
        cursor.delete();
        deleted += 1;
        cursor.continue();
      };
      cursorReq.onerror = () => resolve();
    });
  } catch {
    // Ignore pruning failures
  }
}

export async function putCachedAudioBuffer(key: string, buffer: ArrayBuffer): Promise<void> {
  if (!buffer || buffer.byteLength === 0) return;
  const db = await openAudioCacheDb();
  if (!db) return;

  const copy = buffer.slice(0);
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put({
        key,
        buffer: copy,
        updatedAt: Date.now(),
      } satisfies StoredAudioClip);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });

  if (Math.random() < 0.05) {
    void pruneOldestClipsIfNeeded(db);
  }
}
