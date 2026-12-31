/**
 * Browser IndexedDB persistence for Admin/Staff uploaded 3D model files (.glb / .gltf)
 * so large binary meshes (up to 25MB) survive page reloads cleanly when running in
 * standalone / preview mode without a live Laravel storage server.
 */

const DB_NAME = 'planec_3d_models_db_v1';
const STORE_NAME = 'models';
const DB_VERSION = 1;

function normalizeKey(partNumber) {
  return String(partNumber || '')
    .trim()
    .replace(/[^a-zA-Z0-9._-]/g, '_');
}

export function buildLocal3DRefUrl(partNumber) {
  return `idb-3d://${normalizeKey(partNumber)}`;
}

export function extractLocal3DKeyFromUrl(url) {
  const clean = String(url || '').trim();
  if (!clean.startsWith('idb-3d://')) return '';
  return normalizeKey(clean.slice('idb-3d://'.length));
}

function openModelsDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open 3D model storage.'));
  });
}

export async function saveLocal3DModel(partNumber, { buffer, fileName, mimeType = 'model/gltf-binary', size = 0 }) {
  const key = normalizeKey(partNumber);
  if (!key || !(buffer instanceof ArrayBuffer)) {
    throw new Error('Invalid 3D model payload.');
  }
  const db = await openModelsDb();
  if (!db) {
    return {
      key,
      refUrl: buildLocal3DRefUrl(key),
      fileName: fileName || `${key}.glb`,
      size: size || buffer.byteLength,
    };
  }

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const record = {
      key,
      fileName: String(fileName || `${key}.glb`),
      mimeType: String(mimeType || 'model/gltf-binary'),
      size: Number(size || buffer.byteLength),
      buffer,
      updatedAt: new Date().toISOString(),
    };
    const putReq = store.put(record);
    putReq.onsuccess = () => {
      resolve({
        key,
        refUrl: buildLocal3DRefUrl(key),
        fileName: record.fileName,
        size: record.size,
        updatedAt: record.updatedAt,
      });
    };
    putReq.onerror = () => reject(putReq.error || new Error('Failed to save 3D model locally.'));
  });
}

export async function loadLocal3DModel(partNumberOrUrl) {
  const key = String(partNumberOrUrl || '').startsWith('idb-3d://')
    ? extractLocal3DKeyFromUrl(partNumberOrUrl)
    : normalizeKey(partNumberOrUrl);
  if (!key) return null;

  const db = await openModelsDb();
  if (!db) return null;

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const getReq = store.get(key);
    getReq.onsuccess = () => resolve(getReq.result || null);
    getReq.onerror = () => reject(getReq.error || new Error('Failed to read local 3D model.'));
  });
}

export async function deleteLocal3DModel(partNumberOrUrl) {
  const key = String(partNumberOrUrl || '').startsWith('idb-3d://')
    ? extractLocal3DKeyFromUrl(partNumberOrUrl)
    : normalizeKey(partNumberOrUrl);
  if (!key) return;

  const db = await openModelsDb();
  if (!db) return;

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const delReq = store.delete(key);
    delReq.onsuccess = () => resolve();
    delReq.onerror = () => reject(delReq.error || new Error('Failed to remove local 3D model.'));
  });
}
