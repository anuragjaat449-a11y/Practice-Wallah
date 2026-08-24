// IndexedDB utility for storing large PDF files offline without hitting localStorage quota limits

const DB_NAME = "pw_pdf_notes_vault";
const STORE_NAME = "pdf_files";
const DB_VERSION = 1;

let dbPromise: Promise<IDBDatabase> | null = null;

function getDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB not supported in this environment"));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "key" });
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });

  return dbPromise;
}

export async function savePdfToStorage(key: string, dataUrl: string, metadata: { name: string; size: number; type: string }): Promise<void> {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.put({
        key,
        dataUrl,
        name: metadata.name,
        size: metadata.size,
        type: metadata.type,
        savedAt: new Date().toISOString(),
      });
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn("IndexedDB storage failed, falling back to memory/session:", err);
    try {
      sessionStorage.setItem(`pdf_${key}`, dataUrl);
    } catch {
      // ignore
    }
  }
}

export async function getPdfFromStorage(key: string): Promise<string | null> {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        if (req.result && req.result.dataUrl) {
          resolve(req.result.dataUrl);
        } else {
          // Check session fallback
          const sessionFallback = sessionStorage.getItem(`pdf_${key}`);
          resolve(sessionFallback);
        }
      };
      req.onerror = () => {
        const sessionFallback = sessionStorage.getItem(`pdf_${key}`);
        resolve(sessionFallback);
      };
    });
  } catch (err) {
    return sessionStorage.getItem(`pdf_${key}`);
  }
}

export async function deletePdfFromStorage(key: string): Promise<void> {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(key);
      req.onsuccess = () => {
        sessionStorage.removeItem(`pdf_${key}`);
        resolve();
      };
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    sessionStorage.removeItem(`pdf_${key}`);
  }
}
