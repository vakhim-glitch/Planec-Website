import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { documentApi } from '../services/api.js';
import { useCatalogStore } from './catalog.js';
import { PRODUCT_DOCUMENT_DIRECTORY } from '../data/productDocumentsData.js';
import {
  DOCUMENT_BRANDS,
  computeDocumentStats,
  inferPartNumberFromFilename,
  isSafeDocumentUrl,
  normalizeDocumentType,
  validatePdfFile,
} from '../utils/documents.js';
import { inferCategoryFromProduct } from '../utils/categoryFit.js';

function normalizeCatalogBrandForSync(brand = '') {
  const clean = String(brand || '').trim();
  if (!clean) return 'PLANEC';
  if (/^softing\b/i.test(clean)) return 'Softing / LinkXpert';
  if (/^tyco-hid$/i.test(clean)) return 'HID';
  return clean;
}

const STORAGE_KEY = 'planec_doc_directory_overrides_v2';

// Keep in-memory Blob URLs for uploaded PDFs during offline preview sessions
const sessionBlobUrls = new Map();

function readLocalOverrides() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveLocalOverrides(map) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota issues
  }
}

function normalizeKey(partNumber) {
  return String(partNumber || '').trim().toUpperCase();
}

function buildInitialEntries() {
  const overrides = readLocalOverrides();
  const baseByKey = new Map();

  for (const row of PRODUCT_DOCUMENT_DIRECTORY) {
    const key = normalizeKey(row.partNumber);
    const override = overrides[key];
    if (override) {
      baseByKey.set(key, {
        ...row,
        ...override,
        partNumber: override.partNumber || row.partNumber,
        brand: override.brand || row.brand,
        documentType: normalizeDocumentType(override.documentType || row.documentType),
        pdfUrl: override.pdfUrl && isSafeDocumentUrl(override.pdfUrl) ? override.pdfUrl : null,
        downloadUrl: override.downloadUrl && isSafeDocumentUrl(override.downloadUrl) ? override.downloadUrl : null,
        isCatalogSku: true,
      });
    } else {
      baseByKey.set(key, { ...row });
    }
  }

  // Append custom non-catalog entries stored in overrides
  for (const [key, item] of Object.entries(overrides)) {
    if (!baseByKey.has(key) && item && !item._deleted) {
      baseByKey.set(key, {
        id: item.id || `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        partNumber: item.partNumber || key,
        brand: item.brand || 'PLANEC',
        documentType: normalizeDocumentType(item.documentType || 'Datasheet'),
        title: item.title || `${item.partNumber || key} Technical Datasheet`,
        pdfUrl: item.pdfUrl && isSafeDocumentUrl(item.pdfUrl) ? item.pdfUrl : null,
        downloadUrl: item.downloadUrl && isSafeDocumentUrl(item.downloadUrl) ? item.downloadUrl : null,
        fileName: item.fileName || null,
        fileSize: item.fileSize || null,
        sourceKind: item.sourceKind || (item.pdfUrl ? 'link' : 'none'),
        isCatalogSku: false,
        backendId: item.backendId || null,
        updatedAt: item.updatedAt || new Date().toISOString().slice(0, 10),
      });
    }
  }

  return Array.from(baseByKey.values());
}

export const useDocumentsStore = defineStore('documents', () => {
  const entries = ref(buildInitialEntries());
  const loading = ref(false);
  const syncedWithBackend = ref(false);

  const stats = computed(() => computeDocumentStats(entries.value));

  const availableBrands = computed(() => {
    const set = new Set(DOCUMENT_BRANDS);
    for (const row of entries.value) {
      if (row.brand) set.add(row.brand);
    }
    return Array.from(set);
  });

  const directoryBrandOptions = computed(() => {
    const set = new Set();
    for (const row of entries.value) {
      if (row.brand) set.add(row.brand);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  });

  const partNumberSuggestions = computed(() => entries.value.map((e) => e.partNumber));

  function persistOverrideForEntry(entry) {
    if (entry.pdfUrl && entry.pdfUrl.startsWith('blob:')) {
      return;
    }
    const overrides = readLocalOverrides();
    const key = normalizeKey(entry.partNumber);
    overrides[key] = {
      id: entry.id,
      partNumber: entry.partNumber,
      brand: entry.brand,
      documentType: entry.documentType,
      title: entry.title,
      pdfUrl: entry.pdfUrl || null,
      downloadUrl: entry.downloadUrl || null,
      fileName: entry.fileName || null,
      fileSize: entry.fileSize || null,
      sourceKind: entry.sourceKind,
      status: entry.status || (entry.pdfUrl ? 'Original' : 'Not found'),
      isCatalogSku: Boolean(entry.isCatalogSku),
      backendId: entry.backendId || null,
      updatedAt: entry.updatedAt,
    };
    saveLocalOverrides(overrides);
  }

  async function syncFromBackend() {
    const catalog = useCatalogStore();
    const isOnline = catalog.backendOnline === null ? await catalog.ensureBackendChecked() : catalog.backendOnline;
    if (!isOnline) {
      syncedWithBackend.value = false;
      return;
    }
    loading.value = true;
    try {
      const res = await documentApi.list();
      const rows = Array.isArray(res?.data) ? res.data : [];
      if (rows.length > 0) {
        for (const doc of rows) {
          const pn = String(doc.part_number || doc.product?.part_number || doc.title || '').trim();
          if (!pn) continue;
          const hasStoredFile = Boolean(doc.file_path);
          const safeRemoteUrl = hasStoredFile
            ? documentApi.fileUrl(doc.id)
            : isSafeDocumentUrl(doc.source_url)
              ? doc.source_url
              : null;
          const safeDownloadUrl = hasStoredFile
            ? documentApi.downloadUrl(doc.id)
            : safeRemoteUrl;

          upsertLocalEntry({
            partNumber: pn,
            brand: doc.brand?.name || doc.brand || 'PLANEC',
            documentType: normalizeDocumentType(doc.document_type || 'Datasheet'),
            title: doc.title || `${pn} Datasheet`,
            pdfUrl: safeRemoteUrl,
            downloadUrl: safeDownloadUrl,
            fileName: doc.original_filename || `${pn}.pdf`,
            fileSize: doc.file_size || null,
            sourceKind: hasStoredFile ? 'upload' : safeRemoteUrl ? 'link' : 'none',
            backendId: doc.id,
            updatedAt: doc.updated_at || new Date().toISOString().slice(0, 10),
          }, false);
        }
      }
      syncedWithBackend.value = true;
    } catch {
      syncedWithBackend.value = false;
    } finally {
      loading.value = false;
    }
  }

  function upsertLocalEntry(payload, shouldPersist = true) {
    const key = normalizeKey(payload.partNumber);
    const existingIdx = entries.value.findIndex((item) => normalizeKey(item.partNumber) === key);
    const today = new Date().toISOString().slice(0, 10);

    if (existingIdx !== -1) {
      const prev = entries.value[existingIdx];
      const next = {
        ...prev,
        partNumber: payload.partNumber.trim(),
        brand: payload.brand || prev.brand,
        documentType: normalizeDocumentType(payload.documentType || prev.documentType),
        title: payload.title || `${payload.partNumber.trim()} ${normalizeDocumentType(payload.documentType || prev.documentType)}`,
        pdfUrl: payload.pdfUrl !== undefined ? payload.pdfUrl : prev.pdfUrl,
        downloadUrl:
          payload.downloadUrl !== undefined
            ? payload.downloadUrl
            : payload.pdfUrl !== undefined
              ? payload.pdfUrl
              : prev.downloadUrl,
        fileName: payload.fileName ?? prev.fileName ?? null,
        fileSize: payload.fileSize ?? prev.fileSize ?? null,
        sourceKind:
          payload.sourceKind ||
          (payload.pdfUrl ? 'link' : payload.pdfUrl === null ? 'none' : prev.sourceKind),
        status: payload.status || prev.status || (payload.pdfUrl || prev.pdfUrl ? 'Original' : 'Not found'),
        backendId: payload.backendId ?? prev.backendId ?? null,
        updatedAt: payload.updatedAt || today,
      };
      entries.value.splice(existingIdx, 1, next);
      if (shouldPersist) persistOverrideForEntry(next);
      return next;
    }

    const created = {
      id: payload.id || `doc-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      partNumber: payload.partNumber.trim(),
      brand: payload.brand || 'PLANEC',
      documentType: normalizeDocumentType(payload.documentType || 'Datasheet'),
      title: payload.title || `${payload.partNumber.trim()} ${normalizeDocumentType(payload.documentType || 'Datasheet')}`,
      pdfUrl: payload.pdfUrl || null,
      downloadUrl: payload.downloadUrl || payload.pdfUrl || null,
      fileName: payload.fileName || null,
      fileSize: payload.fileSize || null,
      sourceKind: payload.sourceKind || (payload.pdfUrl ? 'link' : 'none'),
      status: payload.status || (payload.pdfUrl ? 'Original' : 'Not found'),
      isCatalogSku: Boolean(payload.isCatalogSku),
      backendId: payload.backendId || null,
      updatedAt: payload.updatedAt || today,
    };
    entries.value.unshift(created);
    if (shouldPersist) persistOverrideForEntry(created);
    return created;
  }

  /**
   * Uploads a PDF file OR saves a direct PDF URL for a Part Number.
   */
  async function saveDocument({
    partNumber,
    brand,
    documentType = 'Datasheet',
    title = '',
    file = null,
    pdfUrl = '',
    editingId = null,
  }) {
    const cleanPart = String(partNumber || '').trim();
    const cleanBrand = String(brand || '').trim() || 'PLANEC';
    const cleanType = normalizeDocumentType(documentType);

    if (!cleanPart) {
      throw new Error('Part Number is required.');
    }

    let resolvedPdfUrl = null;
    let resolvedDownloadUrl = null;
    let fileName = null;
    let fileSize = null;
    let sourceKind = 'link';
    let backendId = null;

    if (file) {
      const check = validatePdfFile(file);
      if (!check.valid) throw new Error(check.error);
      fileName = file.name;
      fileSize = file.size;
      sourceKind = 'upload';

      // Create instant local blob URL so Read PDF & Download work immediately even offline
      const existingBlob = sessionBlobUrls.get(normalizeKey(cleanPart));
      if (existingBlob) {
        try {
          URL.revokeObjectURL(existingBlob);
        } catch {
          // Ignore
        }
      }
      const blobUrl = URL.createObjectURL(file);
      sessionBlobUrls.set(normalizeKey(cleanPart), blobUrl);
      resolvedPdfUrl = blobUrl;
      resolvedDownloadUrl = blobUrl;

      // Attempt Laravel upload if backend is running
      const catalog = useCatalogStore();
      if (catalog.backendOnline !== false) {
        try {
          const fd = new FormData();
          fd.append('part_number', cleanPart);
          fd.append('brand', cleanBrand);
          fd.append('document_type', cleanType);
          fd.append('title', title || `${cleanPart} ${cleanType}`);
          fd.append('file', file);

          const existing = editingId ? entries.value.find((e) => e.id === editingId) : null;
          const res = existing?.backendId
            ? await documentApi.update(existing.backendId, fd)
            : await documentApi.create(fd);

          if (res?.data?.id) {
            backendId = res.data.id;
            resolvedPdfUrl = documentApi.fileUrl(backendId);
            resolvedDownloadUrl = documentApi.downloadUrl(backendId);
          }
        } catch {
          // Offline preview mode uses the session blob URL cleanly
        }
      }
    } else {
      const cleanUrl = String(pdfUrl || '').trim();
      if (!isSafeDocumentUrl(cleanUrl)) {
        throw new Error('Please upload a PDF file or enter a valid https:// PDF URL.');
      }
      resolvedPdfUrl = cleanUrl;
      resolvedDownloadUrl = cleanUrl;
      fileName = `${cleanPart}.pdf`;
      sourceKind = 'link';

      const catalog = useCatalogStore();
      if (catalog.backendOnline !== false) {
        try {
          const payload = {
            part_number: cleanPart,
            brand: cleanBrand,
            document_type: cleanType,
            title: title || `${cleanPart} ${cleanType}`,
            source_url: cleanUrl,
          };
          const existing = editingId ? entries.value.find((e) => e.id === editingId) : null;
          const res = existing?.backendId
            ? await documentApi.update(existing.backendId, payload)
            : await documentApi.create(payload);

          if (res?.data?.id) {
            backendId = res.data.id;
          }
        } catch {
          // Offline preview mode saves locally
        }
      }
    }

    // If editing an existing entry whose Part Number was changed, clean up old custom entry
    if (editingId) {
      const oldIdx = entries.value.findIndex((e) => e.id === editingId);
      if (oldIdx !== -1 && normalizeKey(entries.value[oldIdx].partNumber) !== normalizeKey(cleanPart)) {
        const oldEntry = entries.value[oldIdx];
        if (!oldEntry.isCatalogSku) {
          entries.value.splice(oldIdx, 1);
          const overrides = readLocalOverrides();
          delete overrides[normalizeKey(oldEntry.partNumber)];
          saveLocalOverrides(overrides);
        }
      }
    }

    return upsertLocalEntry({
      partNumber: cleanPart,
      brand: cleanBrand,
      documentType: cleanType,
      title: title || `${cleanPart} ${cleanType}`,
      pdfUrl: resolvedPdfUrl,
      downloadUrl: resolvedDownloadUrl,
      fileName,
      fileSize,
      sourceKind,
      backendId,
    });
  }

  /**
   * Bulk imports multiple PDF files, auto-matching Part Numbers from filenames.
   */
  async function bulkUploadPdfFiles(files, { brand = 'Siemon', documentType = 'Datasheet' } = {}) {
    const imported = [];
    const errors = [];
    const validFiles = [];

    for (const file of Array.from(files || [])) {
      const check = validatePdfFile(file);
      if (!check.valid) {
        errors.push(`${file.name}: ${check.error}`);
        continue;
      }
      validFiles.push(file);
    }

    if (validFiles.length === 0) {
      return { imported, errors };
    }

    // Attempt backend bulk upload first
    const catalog = useCatalogStore();
    let backendDocsByPart = new Map();
    if (catalog.backendOnline !== false) {
      try {
        const fd = new FormData();
        fd.append('brand', brand);
        fd.append('document_type', normalizeDocumentType(documentType));
        validFiles.forEach((f) => fd.append('files[]', f));
        const res = await documentApi.bulkCreate(fd);
        if (Array.isArray(res?.data)) {
          res.data.forEach((d) => {
            backendDocsByPart.set(normalizeKey(d.part_number || d.title), d);
          });
        }
      } catch {
        // Fallback to local session preview below
      }
    }

    for (const file of validFiles) {
      const inferredPn = inferPartNumberFromFilename(file.name) || file.name.replace(/\.pdf$/i, '');
      const existingRow = entries.value.find((e) => normalizeKey(e.partNumber) === normalizeKey(inferredPn));
      const matchedBrand = existingRow?.brand || brand;
      const backendDoc = backendDocsByPart.get(normalizeKey(inferredPn));

      const blobUrl = URL.createObjectURL(file);
      sessionBlobUrls.set(normalizeKey(inferredPn), blobUrl);

      const saved = upsertLocalEntry({
        partNumber: existingRow?.partNumber || inferredPn,
        brand: matchedBrand,
        documentType: normalizeDocumentType(documentType),
        title: `${existingRow?.partNumber || inferredPn} ${normalizeDocumentType(documentType)}`,
        pdfUrl: backendDoc?.id ? documentApi.fileUrl(backendDoc.id) : blobUrl,
        downloadUrl: backendDoc?.id ? documentApi.downloadUrl(backendDoc.id) : blobUrl,
        fileName: file.name,
        fileSize: file.size,
        sourceKind: 'upload',
        backendId: backendDoc?.id || null,
      });
      imported.push(saved);
    }

    return { imported, errors };
  }

  /**
   * Bulk imports validated direct PDF link rows.
   */
  async function bulkImportLinks(parsedRows) {
    const imported = [];
    if (!Array.isArray(parsedRows) || parsedRows.length === 0) {
      return { imported };
    }

    const catalog = useCatalogStore();
    let backendByPart = new Map();
    if (catalog.backendOnline !== false) {
      try {
        const res = await documentApi.bulkCreate({
          items: parsedRows.map((r) => ({
            part_number: r.partNumber,
            brand: r.brand,
            document_type: r.documentType,
            source_url: r.pdfUrl,
          })),
        });
        if (Array.isArray(res?.data)) {
          res.data.forEach((d) => {
            backendByPart.set(normalizeKey(d.part_number), d);
          });
        }
      } catch {
        // Fallback to local state persistence
      }
    }

    for (const row of parsedRows) {
      const bDoc = backendByPart.get(normalizeKey(row.partNumber));
      const saved = upsertLocalEntry({
        partNumber: row.partNumber,
        brand: row.brand,
        documentType: row.documentType,
        title: `${row.partNumber} ${row.documentType}`,
        pdfUrl: row.pdfUrl,
        downloadUrl: row.pdfUrl,
        fileName: `${row.partNumber}.pdf`,
        sourceKind: 'link',
        backendId: bDoc?.id || null,
      });
      imported.push(saved);
    }

    return { imported };
  }

  /**
   * Bulk imports parsed document directory rows (from .pdf, .xlsx, .csv, or .json files).
   * Optionally adds any missing Part Numbers into the Shop & Product Catalog as "Wait for Update".
   */
  async function bulkImportDirectoryRows(
    rows,
    { syncCatalog = false, catalogStore = null } = {}
  ) {
    const imported = [];
    const createdCatalogSkus = [];
    if (!Array.isArray(rows) || rows.length === 0) {
      return { imported, createdCatalogSkus };
    }

    const catalog = catalogStore || useCatalogStore();
    const linkedRows = rows.filter((r) => r.pdfUrl && isSafeDocumentUrl(r.pdfUrl));
    const backendByPart = new Map();

    if (linkedRows.length > 0 && catalog.backendOnline !== false) {
      try {
        const res = await documentApi.bulkCreate({
          items: linkedRows.map((r) => ({
            part_number: r.partNumber,
            brand: r.brand || 'PLANEC',
            document_type: normalizeDocumentType(r.documentType || 'Datasheet'),
            source_url: r.pdfUrl,
          })),
        });
        if (Array.isArray(res?.data)) {
          res.data.forEach((d) => {
            backendByPart.set(normalizeKey(d.part_number), d);
          });
        }
      } catch {
        // Fallback to local state persistence cleanly
      }
    }

    for (const row of rows) {
      const pn = String(row.partNumber || '').trim();
      if (!pn) continue;
      const safeUrl = row.pdfUrl && isSafeDocumentUrl(row.pdfUrl) ? row.pdfUrl : null;
      const docType = normalizeDocumentType(row.documentType || 'Datasheet');
      const bDoc = backendByPart.get(normalizeKey(pn));
      const existingDoc = entries.value.find((e) => normalizeKey(e.partNumber) === normalizeKey(pn));
      const resolvedUrl = safeUrl || existingDoc?.pdfUrl || null;

      const saved = upsertLocalEntry({
        partNumber: pn,
        brand: row.brand || existingDoc?.brand || 'PLANEC',
        documentType: docType,
        title: row.title || `${pn} ${docType}`,
        pdfUrl: resolvedUrl,
        downloadUrl: resolvedUrl,
        fileName: resolvedUrl ? `${pn}.pdf` : null,
        sourceKind: resolvedUrl ? 'link' : 'none',
        status: row.status || (resolvedUrl ? 'Imported' : 'Not found'),
        isCatalogSku: existingDoc?.isCatalogSku || syncCatalog,
        backendId: bDoc?.id || existingDoc?.backendId || null,
      });
      imported.push(saved);

      if (syncCatalog && !catalog.findByPartNumber(pn)) {
        try {
          const syncedBrand = normalizeCatalogBrandForSync(row.brand);
          const syncedDescription =
            row.productDescription ||
            `${syncedBrand} ${pn} — Technical Product (Price Preparing / Wait for Update)`;
          const inferredCategory =
            row.category ||
            inferCategoryFromProduct(
              { partNumber: pn, brand: syncedBrand, description: syncedDescription },
              catalog.categories
            ) ||
            'Structured Cabling Systems';

          const createdProd = await catalog.createProduct({
            part_number: pn,
            description: syncedDescription,
            brand: syncedBrand,
            category: inferredCategory,
            unit: 'pcs',
            moq: 1,
            stock_qty: 0,
            availability: 'Wait for Update',
            list_price: 0,
            reseller_price: 0,
            pricePending: true,
            show_in_products: true,
            show_in_shop: true,
            show_price: true,
            allow_cart: true,
          });
          if (createdProd) createdCatalogSkus.push(createdProd);
        } catch {
          // Continue importing remaining documents
        }
      }
    }

    return { imported, createdCatalogSkus };
  }

  /**
   * Deletes an uploaded/linked document.
   * - If the row belongs to the 196-SKU official DSRP catalog, removes its PDF so it displays "PDF Not Found".
   * - If the row is a custom non-catalog entry, deletes the row completely.
   */
  async function deleteDocument(entryId) {
    const idx = entries.value.findIndex((e) => e.id === entryId);
    if (idx === -1) return false;

    const target = entries.value[idx];
    const key = normalizeKey(target.partNumber);

    const catalog = useCatalogStore();
    if (target.backendId && catalog.backendOnline !== false) {
      try {
        await documentApi.delete(target.backendId);
      } catch {
        // Continue clearing local state
      }
    }

    const blob = sessionBlobUrls.get(key);
    if (blob) {
      try {
        URL.revokeObjectURL(blob);
      } catch {
        // Ignore
      }
      sessionBlobUrls.delete(key);
    }

    const overrides = readLocalOverrides();

    if (target.isCatalogSku) {
      const cleared = {
        ...target,
        pdfUrl: null,
        downloadUrl: null,
        fileName: null,
        fileSize: null,
        sourceKind: 'none',
        backendId: null,
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      entries.value.splice(idx, 1, cleared);
      overrides[key] = {
        ...cleared,
      };
      saveLocalOverrides(overrides);
    } else {
      entries.value.splice(idx, 1);
      delete overrides[key];
      saveLocalOverrides(overrides);
    }

    return true;
  }

  function findByPartNumber(partNumber) {
    const key = normalizeKey(partNumber);
    if (!key) return null;
    const exact = entries.value.find((e) => normalizeKey(e.partNumber) === key);
    if (exact) return exact;
    const compact = key.replace(/[^A-Z0-9]/g, '');
    const compactMatch = entries.value.find(
      (e) => normalizeKey(e.partNumber).replace(/[^A-Z0-9]/g, '') === compact
    );
    if (compactMatch) return compactMatch;
    const zeroNormalized = compact.replace(/O/g, '0');
    const zeroMatch = entries.value.find(
      (e) => normalizeKey(e.partNumber).replace(/[^A-Z0-9]/g, '').replace(/O/g, '0') === zeroNormalized
    );
    if (zeroMatch) return zeroMatch;
    if (zeroNormalized.length >= 10) {
      return (
        entries.value.find((e) => {
          const candidate = normalizeKey(e.partNumber).replace(/[^A-Z0-9]/g, '').replace(/O/g, '0');
          return (
            candidate.length >= 10 &&
            Math.abs(candidate.length - zeroNormalized.length) === 1 &&
            (candidate.startsWith(zeroNormalized) || zeroNormalized.startsWith(candidate))
          );
        }) || null
      );
    }
    return null;
  }

  return {
    entries,
    loading,
    syncedWithBackend,
    stats,
    availableBrands,
    directoryBrandOptions,
    partNumberSuggestions,
    findByPartNumber,
    syncFromBackend,
    saveDocument,
    bulkUploadPdfFiles,
    bulkImportLinks,
    bulkImportDirectoryRows,
    deleteDocument,
  };
});
