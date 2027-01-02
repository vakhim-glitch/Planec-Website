import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { catalogApi, documentApi, healthApi, isBackendOfflineError, partnerApi } from '../services/api.js';
import {
  CATEGORIES_LIST,
  FALLBACK_CATALOG,
  INITIAL_PARTNERS,
  SAMPLE_DOCUMENTS,
} from '../data/planecData.js';
import { normalizeDocument, normalizePartner, normalizeProduct } from '../utils/normalizers.js';
import {
  applyStockAdjustment,
  computeInventorySummary,
  deriveAvailabilityFromStock,
} from '../utils/inventory.js';
import {
  isSafeModel3DUrl,
  validate3DModelBuffer,
  validate3DModelFile,
} from '../utils/media3D.js';
import { deleteLocal3DModel, saveLocal3DModel } from '../utils/model3DStorage.js';
import { getCatalogProducts, getShopProducts } from '../utils/catalogSeparation.js';
import {
  loadAuthorizedBrands,
  moveAuthorizedBrand,
  removeAuthorizedBrand,
  resetAuthorizedBrands,
  saveAuthorizedBrands,
  upsertAuthorizedBrand,
  validateAuthorizedBrand,
} from '../utils/authorizedBrands.js';
import {
  CATEGORIES_CMS_STORAGE_KEY,
  moveListItem,
  normalizeCategoryItem,
  removeByKey,
  slugifyCategory,
  upsertByKey,
  validateCategoryItem,
} from '../utils/pageCms.js';
import {
  fitCatalogProductsToCategories,
  fitProductToCategories,
  getDefaultProductImageForCategory,
  mergeCategorySubcategories,
} from '../utils/categoryFit.js';

const LOCAL_OVERRIDES_KEY = 'planec_catalog_overrides_v1';
const LOCAL_PARTNERS_KEY = 'planec_partners_v1';
const LOCAL_STOCK_LOG_KEY = 'planec_stock_history_v1';

function readJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function applyLocalOverrides(baseList, activeCategories = CATEGORIES_LIST) {
  const overrides = readJsonStorage(LOCAL_OVERRIDES_KEY, { updated: {}, created: [], deleted: [] });
  const deletedSet = new Set(overrides.deleted || []);
  const updatedMap = overrides.updated || {};

  const merged = baseList
    .filter((p) => !deletedSet.has(String(p.id)) && !deletedSet.has(p.partNumber))
    .map((p) => {
      const patch = updatedMap[p.partNumber] || updatedMap[String(p.id)];
      return patch ? normalizeProduct({ ...p, ...patch }) : p;
    });

  const existingSkus = new Set(merged.map((p) => p.partNumber.toLowerCase()));
  const created = (overrides.created || [])
    .map((c) => normalizeProduct(c))
    .filter((c) => c && !deletedSet.has(c.partNumber) && !existingSkus.has(c.partNumber.toLowerCase()));

  return fitCatalogProductsToCategories([...created, ...merged], activeCategories);
}

function saveLocalProductPatch(product, isNew = false) {
  const overrides = readJsonStorage(LOCAL_OVERRIDES_KEY, { updated: {}, created: [], deleted: [] });
  if (isNew) {
    overrides.created = [product, ...(overrides.created || []).filter((c) => c.partNumber !== product.partNumber)];
  } else {
    overrides.updated = overrides.updated || {};
    overrides.updated[product.partNumber] = product;
    if (Array.isArray(overrides.created)) {
      overrides.created = overrides.created.map((c) => (c.partNumber === product.partNumber ? product : c));
    }
  }
  overrides.deleted = (overrides.deleted || []).filter((k) => k !== product.partNumber && k !== String(product.id));
  writeJsonStorage(LOCAL_OVERRIDES_KEY, overrides);
}

function saveLocalProductDelete(idOrSku) {
  const overrides = readJsonStorage(LOCAL_OVERRIDES_KEY, { updated: {}, created: [], deleted: [] });
  overrides.deleted = Array.from(new Set([...(overrides.deleted || []), String(idOrSku)]));
  if (overrides.updated) delete overrides.updated[idOrSku];
  if (Array.isArray(overrides.created)) {
    overrides.created = overrides.created.filter((c) => c.partNumber !== idOrSku && String(c.id) !== String(idOrSku));
  }
  writeJsonStorage(LOCAL_OVERRIDES_KEY, overrides);
}

function loadInitialPartners() {
  const stored = readJsonStorage(LOCAL_PARTNERS_KEY, null);
  if (Array.isArray(stored) && stored.length > 0) {
    return stored.map(normalizePartner).filter(Boolean);
  }
  return INITIAL_PARTNERS.map((p) => normalizePartner(p)).filter(Boolean);
}

const CATEGORIES_SEED_MIGRATION_KEY = 'planec_categories_seed_9_v2';
const LEGACY_REPLACED_SLUGS = new Set([
  'structured-cabling',
  'network-rack',
  'rack-cabinet',
  'lan-switches',
  'network-switches',
  'professional-tools',
  'access-control',
  'media-conversion',
  'wireless-lan',
  'ip-telephony',
  'network-management',
  'fire-alarm',
  'peripherals',
  'industrial',
  'industrial-switches',
]);

function loadInitialCategories() {
  const stored = readJsonStorage(CATEGORIES_CMS_STORAGE_KEY, null);
  if (Array.isArray(stored) && stored.length > 0) {
    const normalized = stored.map((c, idx) => normalizeCategoryItem(c, idx));
    const migrated = readJsonStorage(CATEGORIES_SEED_MIGRATION_KEY, false);
    if (!migrated) {
      const customCategories = normalized.filter((c) => !LEGACY_REPLACED_SLUGS.has(c.slug));
      const nextDefaults = CATEGORIES_LIST.map((c, idx) => normalizeCategoryItem(c, idx));
      const merged = [
        ...nextDefaults,
        ...customCategories.map((c, idx) => normalizeCategoryItem(c, nextDefaults.length + idx)),
      ];
      writeJsonStorage(CATEGORIES_CMS_STORAGE_KEY, merged);
      writeJsonStorage(CATEGORIES_SEED_MIGRATION_KEY, true);
      return merged;
    }
    return normalized;
  }
  return CATEGORIES_LIST.map((c, idx) => normalizeCategoryItem(c, idx));
}

function isNetworkOfflineError(err) {
  return isBackendOfflineError(err);
}

export const useCatalogStore = defineStore('catalog', () => {
  const rawCategories = ref(loadInitialCategories());
  const products = ref(applyLocalOverrides(FALLBACK_CATALOG, rawCategories.value));
  const partners = ref(loadInitialPartners());
  const authorizedBrands = ref(loadAuthorizedBrands());
  const documents = ref(SAMPLE_DOCUMENTS);
  const stockHistory = ref(readJsonStorage(LOCAL_STOCK_LOG_KEY, []));
  const loading = ref(false);
  const loadedFromApi = ref(false);
  const backendOnline = ref(null); // null = checking, true = online, false = offline
  const lastSyncError = ref('');

  const catalogProducts = computed(() => getCatalogProducts(products.value));
  const shopProducts = computed(() => getShopProducts(products.value));

  const categories = computed(() =>
    rawCategories.value.map((cat) => {
      const items = catalogProducts.value.filter((p) => p.category === cat.name);
      return {
        ...cat,
        subcategories: mergeCategorySubcategories(cat, items),
        count: items.length,
      };
    })
  );

  const shopCategories = computed(() =>
    rawCategories.value.map((cat) => {
      const items = shopProducts.value.filter((p) => p.category === cat.name);
      return {
        ...cat,
        subcategories: mergeCategorySubcategories(cat, items),
        count: items.length,
      };
    })
  );

  const brands = computed(() => {
    const set = new Set(products.value.map((p) => p.brand).filter(Boolean));
    return Array.from(set).sort();
  });

  const featuredProducts = computed(() => {
    const featured = products.value.filter((p) => p.featured);
    return featured.length >= 6 ? featured.slice(0, 8) : products.value.slice(0, 8);
  });

  const inventorySummary = computed(() => computeInventorySummary(products.value));
  const shopInventorySummary = computed(() => computeInventorySummary(shopProducts.value));

  function recordStockLog(entry) {
    stockHistory.value = [entry, ...stockHistory.value].slice(0, 40);
    writeJsonStorage(LOCAL_STOCK_LOG_KEY, stockHistory.value);
  }

  async function fetchProducts() {
    loading.value = true;
    try {
      const res = await catalogApi.getProducts({ per_page: 500 });
      const rows = Array.isArray(res) ? res : res?.data || res?.products || [];
      if (rows.length > 0) {
        products.value = fitCatalogProductsToCategories(
          rows.map(normalizeProduct).filter(Boolean),
          rawCategories.value
        );
        loadedFromApi.value = true;
        backendOnline.value = true;
        lastSyncError.value = '';
      }
    } catch {
      backendOnline.value = false;
      lastSyncError.value = '';
    } finally {
      loading.value = false;
    }
  }

  async function fetchPartners() {
    try {
      const res = await partnerApi.list();
      const rows = Array.isArray(res) ? res : res?.data || res?.partners || [];
      if (rows.length > 0) {
        partners.value = rows.map(normalizePartner).filter(Boolean);
      }
    } catch {
      // Keep fallback partners silently
    }
  }

  async function fetchDocuments() {
    try {
      const res = await documentApi.list();
      const rows = Array.isArray(res) ? res : res?.data || res?.documents || [];
      if (rows.length > 0) {
        documents.value = rows.map(normalizeDocument).filter(Boolean);
      }
    } catch {
      // Keep fallback documents silently
    }
  }

  let healthCheckPromise = null;

  function markBackendOnline(online = true) {
    backendOnline.value = Boolean(online);
    if (online) lastSyncError.value = '';
    return backendOnline.value;
  }

  async function ensureBackendChecked({ force = false } = {}) {
    if (!force && backendOnline.value !== null) return backendOnline.value;
    if (healthCheckPromise) return healthCheckPromise;

    healthCheckPromise = healthApi
      .check()
      .then((health) => {
        backendOnline.value = health?.status === 'ok';
        if (backendOnline.value) lastSyncError.value = '';
        return backendOnline.value;
      })
      .catch(() => {
        backendOnline.value = false;
        return false;
      })
      .finally(() => {
        healthCheckPromise = null;
      });

    return healthCheckPromise;
  }

  async function initializeCatalog() {
    const online = await ensureBackendChecked();
    if (online) {
      await Promise.all([fetchProducts(), fetchPartners(), fetchDocuments()]);
    }
  }

  function findByPartNumber(partNumber) {
    const clean = String(partNumber || '').trim().toLowerCase();
    if (!clean) return undefined;
    const exact = products.value.find(
      (p) => p.partNumber.toLowerCase() === clean || String(p.id).toLowerCase() === clean
    );
    if (exact) return exact;
    const compact = clean.replace(/[^a-z0-9]/g, '');
    if (!compact) return undefined;
    const compactMatch = products.value.find(
      (p) => p.partNumber.toLowerCase().replace(/[^a-z0-9]/g, '') === compact
    );
    if (compactMatch) return compactMatch;
    const zeroNorm = compact.replace(/o/g, '0');
    const zeroMatch = products.value.find(
      (p) => p.partNumber.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/o/g, '0') === zeroNorm
    );
    if (zeroMatch) return zeroMatch;
    if (zeroNorm.length >= 10) {
      return products.value.find((p) => {
        const candidate = p.partNumber.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/o/g, '0');
        return (
          candidate.length >= 10 &&
          Math.abs(candidate.length - zeroNorm.length) === 1 &&
          (candidate.startsWith(zeroNorm) || zeroNorm.startsWith(candidate))
        );
      });
    }
    return undefined;
  }

  async function createProduct(payload, imageFile = null, previewDataUrl = '', model3DFile = null) {
    const stockQty = Math.max(0, Math.floor(Number(payload.stock_qty ?? 10) || 0));
    const availability = payload.availability || deriveAvailabilityFromStock(stockQty);

    if (backendOnline.value) {
      try {
        let body = { ...payload, stock_qty: stockQty, availability };
        if (imageFile || model3DFile) {
          const fd = new FormData();
          Object.entries(body).forEach(([k, v]) => {
            if (v !== undefined && v !== null && v !== '') fd.append(k, String(v));
          });
          if (imageFile) fd.append('image', imageFile);
          if (model3DFile) fd.append('model_3d', model3DFile);
          body = fd;
        }
        const res = await catalogApi.createProduct(body);
        const created = fitProductToCategories(
          normalizeProduct(res?.product || res?.data || res),
          rawCategories.value
        );
        if (created) {
          products.value = [created, ...products.value];
        }
        return created;
      } catch (err) {
        if (!isNetworkOfflineError(err)) throw err;
        backendOnline.value = false;
      }
    }

    const tempCategory = payload.category_name || payload.category || rawCategories.value[0]?.name || 'Structured Cabling Systems';
    const tempCatObj = rawCategories.value.find((c) => c.name === tempCategory) || null;
    const resolvedImage =
      previewDataUrl ||
      payload.image_url ||
      getDefaultProductImageForCategory(tempCategory, payload, tempCatObj);
    let localModelFields = {
      model3DUrl: payload.model_3d_url || '',
      model3DName: payload.model_3d_name || '',
      model3DSize: Number(payload.model_3d_size || 0),
    };
    if (model3DFile) {
      const stored = await persistLocal3DFile(payload.part_number || `SKU-${Date.now()}`, model3DFile);
      localModelFields = {
        model3DUrl: stored.refUrl,
        model3DName: stored.fileName,
        model3DSize: stored.size,
        model3DUpdatedAt: stored.updatedAt,
      };
    }

    const localCreated = fitProductToCategories(
      normalizeProduct({
        id: `local-${Date.now()}`,
        ...payload,
        stock_qty: stockQty,
        availability,
        image: resolvedImage,
        image_url: resolvedImage,
        has3D: payload.has_3d !== undefined ? Boolean(payload.has_3d) : true,
        model3DType: payload.model_3d_type || payload.model3DType || null,
        ...localModelFields,
      }),
      rawCategories.value
    );
    if (localCreated) {
      products.value = [localCreated, ...products.value];
      saveLocalProductPatch(localCreated, true);
    }
    return localCreated;
  }

  async function updateProduct(id, payload, imageFile = null, previewDataUrl = '', model3DFile = null) {
    const existing = findByPartNumber(id);
    const stockQty =
      payload.stock_qty !== undefined
        ? Math.max(0, Math.floor(Number(payload.stock_qty) || 0))
        : existing?.stockQty ?? 12;
    const availability = payload.availability || deriveAvailabilityFromStock(stockQty, existing?.availability);

    if (backendOnline.value) {
      try {
        const res = await catalogApi.updateProduct(id, {
          ...payload,
          stock_qty: stockQty,
          availability,
        });
        let updated = normalizeProduct(res?.product || res?.data || res);
        if (imageFile && updated) {
          const fd = new FormData();
          fd.append('image', imageFile);
          const imgRes = await catalogApi.uploadProductImage(updated.id || updated.partNumber, fd);
          const nextImg = imgRes?.image_url || imgRes?.data?.image_url;
          updated = normalizeProduct(imgRes?.data || { ...updated, image: nextImg, image_url: nextImg });
        }
        if (model3DFile && updated) {
          const fd = new FormData();
          fd.append('model_3d', model3DFile);
          if (payload.model_3d_type) fd.append('model_3d_type', payload.model_3d_type);
          const mRes = await catalogApi.uploadProduct3DModel(updated.id || updated.partNumber, fd);
          updated = normalizeProduct(
            mRes?.data || {
              ...updated,
              model_3d_url: mRes?.model_3d_url,
              model_3d_name: mRes?.model_3d_name || model3DFile.name,
              model_3d_size: mRes?.model_3d_size || model3DFile.size,
              has_3d: true,
            }
          );
        }
        if (updated) {
          products.value = products.value.map((p) =>
            String(p.id) === String(id) || p.partNumber === id ? updated : p
          );
        }
        return updated;
      } catch (err) {
        if (!isNetworkOfflineError(err)) throw err;
        backendOnline.value = false;
      }
    }

    const targetCategory =
      payload.category_name || payload.category || existing?.category || rawCategories.value[0]?.name || 'Structured Cabling Systems';
    const targetCatObj = rawCategories.value.find((c) => c.name === targetCategory) || null;
    const resolvedImage =
      previewDataUrl ||
      (payload.image_url !== undefined && payload.image_url !== '' ? payload.image_url : existing?.image) ||
      getDefaultProductImageForCategory(targetCategory, { ...(existing || {}), ...payload }, targetCatObj);

    let model3DUrl =
      payload.model_3d_url !== undefined ? payload.model_3d_url : existing?.model3DUrl || '';
    let model3DName =
      payload.model_3d_name !== undefined ? payload.model_3d_name : existing?.model3DName || '';
    let model3DSize =
      payload.model_3d_size !== undefined ? Number(payload.model_3d_size || 0) : existing?.model3DSize || 0;
    let model3DUpdatedAt = existing?.model3DUpdatedAt || '';

    if (model3DFile) {
      const stored = await persistLocal3DFile(existing?.partNumber || payload.part_number || id, model3DFile);
      model3DUrl = stored.refUrl;
      model3DName = stored.fileName;
      model3DSize = stored.size;
      model3DUpdatedAt = stored.updatedAt;
    }

    const merged = fitProductToCategories(
      normalizeProduct({
        ...(existing || {}),
        ...payload,
        stockQty,
        stock_qty: stockQty,
        availability,
        image: resolvedImage,
        image_url: resolvedImage,
        has3D: payload.has_3d !== undefined ? Boolean(payload.has_3d) : existing?.has3D ?? true,
        model3DType: payload.model_3d_type || payload.model3DType || existing?.model3DType || null,
        model3DUrl,
        model3DName,
        model3DSize,
        model3DUpdatedAt,
      }),
      rawCategories.value
    );
    if (merged) {
      products.value = products.value.map((p) =>
        String(p.id) === String(id) || p.partNumber === id ? merged : p
      );
      saveLocalProductPatch(merged, false);
    }
    return merged;
  }

  async function persistLocal3DFile(partNumber, file) {
    const fileCheck = validate3DModelFile(file);
    if (!fileCheck.ok) {
      throw new Error(fileCheck.error);
    }
    const buffer = await file.arrayBuffer();
    const bufCheck = validate3DModelBuffer(buffer, file.name);
    if (!bufCheck.ok) {
      throw new Error(bufCheck.error);
    }
    return saveLocal3DModel(partNumber, {
      buffer,
      fileName: file.name,
      mimeType: file.type || (bufCheck.format === 'gltf' ? 'model/gltf+json' : 'model/gltf-binary'),
      size: file.size || buffer.byteLength,
    });
  }

  async function uploadProductImage(id, file, previewDataUrl = '') {
    const existing = findByPartNumber(id);

    if (backendOnline.value && file) {
      try {
        const fd = new FormData();
        fd.append('image', file);
        const res = await catalogApi.uploadProductImage(id, fd);
        const updated = normalizeProduct(res?.data || { ...(existing || {}), image_url: res?.image_url });
        if (updated) {
          products.value = products.value.map((p) =>
            String(p.id) === String(id) || p.partNumber === id ? updated : p
          );
        }
        return updated;
      } catch (err) {
        if (!isNetworkOfflineError(err)) throw err;
        backendOnline.value = false;
      }
    }

    if (!existing || !previewDataUrl) return existing;
    const updated = normalizeProduct({ ...existing, image: previewDataUrl, image_url: previewDataUrl });
    products.value = products.value.map((p) =>
      String(p.id) === String(id) || p.partNumber === id ? updated : p
    );
    saveLocalProductPatch(updated, false);
    return updated;
  }

  async function uploadProduct3DModel(id, file, { model3DType } = {}) {
    const existing = findByPartNumber(id);
    if (!existing) throw new Error('Product not found.');

    const fileCheck = validate3DModelFile(file);
    if (!fileCheck.ok) throw new Error(fileCheck.error);

    const buffer = await file.arrayBuffer();
    const bufCheck = validate3DModelBuffer(buffer, file.name);
    if (!bufCheck.ok) throw new Error(bufCheck.error);

    if (backendOnline.value) {
      try {
        const fd = new FormData();
        fd.append('model_3d', file);
        if (model3DType) fd.append('model_3d_type', model3DType);
        const res = await catalogApi.uploadProduct3DModel(existing.id || existing.partNumber, fd);
        const updated = normalizeProduct(
          res?.data || {
            ...existing,
            has_3d: true,
            model_3d_type: model3DType || existing.model3DType,
            model_3d_url: res?.model_3d_url,
            model_3d_name: res?.model_3d_name || file.name,
            model_3d_size: res?.model_3d_size || file.size,
          }
        );
        if (updated) {
          products.value = products.value.map((p) =>
            String(p.id) === String(existing.id) || p.partNumber === existing.partNumber ? updated : p
          );
        }
        return updated;
      } catch (err) {
        if (!isNetworkOfflineError(err)) throw err;
        backendOnline.value = false;
      }
    }

    const stored = await saveLocal3DModel(existing.partNumber, {
      buffer,
      fileName: file.name,
      mimeType: file.type || (bufCheck.format === 'gltf' ? 'model/gltf+json' : 'model/gltf-binary'),
      size: file.size || buffer.byteLength,
    });

    const updated = normalizeProduct({
      ...existing,
      has3D: true,
      has_3d: true,
      model3DType: model3DType || existing.model3DType,
      model3DUrl: stored.refUrl,
      model_3d_url: stored.refUrl,
      model3DName: stored.fileName,
      model_3d_name: stored.fileName,
      model3DSize: stored.size,
      model_3d_size: stored.size,
      model3DUpdatedAt: stored.updatedAt,
    });
    products.value = products.value.map((p) =>
      String(p.id) === String(existing.id) || p.partNumber === existing.partNumber ? updated : p
    );
    saveLocalProductPatch(updated, false);
    return updated;
  }

  async function removeProduct3DModel(id) {
    const existing = findByPartNumber(id);
    if (!existing) throw new Error('Product not found.');

    if (backendOnline.value) {
      try {
        const res = await catalogApi.deleteProduct3DModel(existing.id || existing.partNumber);
        const updated = normalizeProduct(
          res?.data || {
            ...existing,
            model_3d_url: '',
            model_3d_name: '',
            model_3d_size: 0,
          }
        );
        if (updated) {
          products.value = products.value.map((p) =>
            String(p.id) === String(existing.id) || p.partNumber === existing.partNumber ? updated : p
          );
        }
        return updated;
      } catch (err) {
        if (!isNetworkOfflineError(err)) throw err;
        backendOnline.value = false;
      }
    }

    await deleteLocal3DModel(existing.model3DUrl || existing.partNumber);
    const updated = normalizeProduct({
      ...existing,
      model3DUrl: '',
      model_3d_url: '',
      model3DName: '',
      model_3d_name: '',
      model3DSize: 0,
      model_3d_size: 0,
      model3DUpdatedAt: '',
    });
    products.value = products.value.map((p) =>
      String(p.id) === String(existing.id) || p.partNumber === existing.partNumber ? updated : p
    );
    saveLocalProductPatch(updated, false);
    return updated;
  }

  async function updateProductMedia(
    id,
    {
      imageFile = null,
      previewDataUrl = '',
      imageUrl = undefined,
      model3DFile = null,
      model3DUrl = undefined,
      model3DType = undefined,
      has3D = undefined,
    } = {}
  ) {
    const existing = findByPartNumber(id);
    if (!existing) throw new Error('Product not found.');

    if (model3DUrl && !isSafeModel3DUrl(model3DUrl)) {
      throw new Error('Invalid 3D model URL. Use a relative path (/assets/...) or https:// URL.');
    }

    let current = existing;

    if (imageFile) {
      current = await uploadProductImage(current.id || current.partNumber, imageFile, previewDataUrl);
    }

    if (model3DFile) {
      current = await uploadProduct3DModel(current.id || current.partNumber, model3DFile, {
        model3DType: model3DType || current.model3DType,
      });
    }

    const patchPayload = {};
    if (imageUrl !== undefined && !imageFile) {
      patchPayload.image_url = imageUrl;
    }
    if (model3DUrl !== undefined && !model3DFile) {
      patchPayload.model_3d_url = model3DUrl;
      if (!model3DUrl) {
        patchPayload.model_3d_name = '';
        patchPayload.model_3d_size = 0;
      } else if (!current.model3DName) {
        const cleanTail = model3DUrl.split('/').pop()?.split('?')[0] || 'custom-model.glb';
        patchPayload.model_3d_name = cleanTail;
      }
    }
    if (model3DType !== undefined) {
      patchPayload.model_3d_type = model3DType;
    }
    if (has3D !== undefined) {
      patchPayload.has_3d = Boolean(has3D);
    }

    if (Object.keys(patchPayload).length > 0) {
      current = await updateProduct(current.id || current.partNumber, patchPayload);
    }

    return current;
  }

  async function adjustProductStock(id, { mode = 'set', quantity = 0, availability = '', reason = '', actorName = 'Staff' }) {
    const existing = findByPartNumber(id);
    if (!existing) throw new Error('Product not found.');

    const calc = applyStockAdjustment(existing.stockQty, mode, quantity, availability || existing.availability);
    const finalAvailability = availability || calc.availability;

    let updated = null;
    if (backendOnline.value) {
      try {
        const res = await catalogApi.updateProductStock(id, {
          mode,
          quantity: Math.max(0, Math.floor(Number(quantity) || 0)),
          availability: finalAvailability,
          reason,
        });
        updated = normalizeProduct(res?.data || {
          ...existing,
          stock_qty: calc.nextQty,
          availability: finalAvailability,
        });
      } catch (err) {
        if (!isNetworkOfflineError(err)) throw err;
        backendOnline.value = false;
      }
    }

    if (!updated) {
      updated = normalizeProduct({
        ...existing,
        stockQty: calc.nextQty,
        stock_qty: calc.nextQty,
        availability: finalAvailability,
        inStock: calc.nextQty > 0,
      });
      saveLocalProductPatch(updated, false);
    }

    products.value = products.value.map((p) =>
      String(p.id) === String(id) || p.partNumber === id ? updated : p
    );

    recordStockLog({
      id: `stk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      partNumber: updated.partNumber,
      description: updated.description,
      mode,
      previousQty: calc.previousQty,
      nextQty: updated.stockQty,
      delta: updated.stockQty - calc.previousQty,
      reason: reason || (mode === 'in' ? 'Stock In' : mode === 'out' ? 'Stock Out' : 'Manual Count'),
      actorName,
      timestamp: new Date().toISOString(),
    });

    return updated;
  }

  async function bulkImportProducts(updates = [], { actorName = 'Staff', reason = '', newProducts = [] } = {}) {
    const hasUpdates = Array.isArray(updates) && updates.length > 0;
    const hasNew = Array.isArray(newProducts) && newProducts.length > 0;
    if (!hasUpdates && !hasNew) {
      return { createdCount: 0, updatedCount: 0, stockLoggedCount: 0, failedCount: 0 };
    }

    const updatedBySku = new Map();
    const createdList = [];
    let createdCount = 0;
    let updatedCount = 0;
    let stockLoggedCount = 0;
    let failedCount = 0;
    const timestamp = new Date().toISOString();
    const auditReason = String(reason || '').trim() || 'Bulk Excel Import (Add New Products / Stock Update)';

    // 1. Add new products from Excel
    if (hasNew) {
      for (let i = 0; i < newProducts.length; i += 1) {
        const item = newProducts[i];
        const rawPayload = item?.payload || item || {};
        const sku = String(rawPayload.part_number || item?.partNumber || '').trim();
        if (!sku || findByPartNumber(sku)) {
          failedCount += 1;
          continue;
        }

        const nextStockQty = Math.max(0, Math.floor(Number(rawPayload.stock_qty ?? item?.stockQty ?? 0) || 0));
        const nextListPrice = Number(rawPayload.list_price ?? item?.listPrice ?? 0) || 0;
        const nextResellerPrice = Number(rawPayload.reseller_price ?? item?.resellerPrice ?? nextListPrice) || 0;
        const nextMoq = Math.max(1, Math.floor(Number(rawPayload.moq ?? item?.moq ?? 1) || 1));
        const nextAvailability =
          String(rawPayload.availability ?? item?.availability ?? '').trim() || deriveAvailabilityFromStock(nextStockQty);
        const nextDescription = String(rawPayload.description ?? item?.description ?? '').trim();
        const nextBrand = String(rawPayload.brand ?? item?.brand ?? '').trim() || 'PLANEC';
        const nextCategory = String(rawPayload.category ?? item?.category ?? '').trim() || 'Structured Cabling Systems';
        const nextUnit = String(rawPayload.unit ?? item?.unit ?? '').trim() || 'Unit';
        const nextImage = rawPayload.image_url || '/assets/catalog/cabling.jpg';

        const createPayload = {
          part_number: sku,
          description: nextDescription,
          brand: nextBrand,
          category: nextCategory,
          unit: nextUnit,
          moq: nextMoq,
          stock_qty: nextStockQty,
          availability: nextAvailability,
          list_price: nextListPrice,
          reseller_price: nextResellerPrice,
          image_url: nextImage,
          show_in_products: true,
          show_in_shop: true,
          show_price: true,
          allow_cart: true,
        };

        let created = null;
        if (backendOnline.value) {
          try {
            const res = await catalogApi.createProduct(createPayload);
            created = normalizeProduct(res?.product || res?.data || res);
          } catch (err) {
            if (!isNetworkOfflineError(err)) {
              failedCount += 1;
              continue;
            }
            backendOnline.value = false;
          }
        }

        if (!created) {
          created = fitProductToCategories(
            normalizeProduct({
              id: `local-imp-${Date.now()}-${i}`,
              ...createPayload,
              image: rawPayload.image_url || '',
              has3D: true,
            }),
            rawCategories.value
          );
          if (created) {
            saveLocalProductPatch(created, true);
          }
        } else {
          created = fitProductToCategories(created, rawCategories.value);
        }

        if (created) {
          createdList.push(created);
          createdCount += 1;
          if (created.stockQty > 0) {
            recordStockLog({
              id: `stk-new-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
              partNumber: created.partNumber,
              description: created.description,
              mode: 'in',
              previousQty: 0,
              nextQty: created.stockQty,
              delta: created.stockQty,
              reason: auditReason,
              actorName,
              timestamp,
            });
            stockLoggedCount += 1;
          }
        }
      }
    }

    // 2. Update existing products from Excel
    if (hasUpdates) {
      for (const item of updates) {
        const existing = findByPartNumber(item.partNumber || item.id);
        if (!existing) {
          failedCount += 1;
          continue;
        }

        const patch = item.patch || {};
        const nextStockQty =
          patch.stock_qty !== undefined ? Math.max(0, Math.floor(Number(patch.stock_qty) || 0)) : existing.stockQty;
        const nextListPrice =
          patch.list_price !== undefined ? Number(patch.list_price) : existing.listPrice;
        const nextResellerPrice =
          patch.reseller_price !== undefined ? Number(patch.reseller_price) : existing.resellerPrice;
        const nextMoq =
          patch.moq !== undefined ? Math.max(1, Math.floor(Number(patch.moq) || 1)) : existing.moq;
        const nextAvailability =
          patch.availability !== undefined ? patch.availability : existing.availability;
        const nextDescription =
          patch.description !== undefined ? patch.description : existing.description;
        const nextBrand = patch.brand !== undefined ? patch.brand : existing.brand;
        const nextCategory = patch.category !== undefined ? patch.category : existing.category;
        const nextUnit = patch.unit !== undefined ? patch.unit : existing.unit;

        let updated = null;
        if (backendOnline.value) {
          try {
            const res = await catalogApi.updateProduct(existing.id || existing.partNumber, {
              ...patch,
              stock_qty: nextStockQty,
              list_price: nextListPrice,
              reseller_price: nextResellerPrice,
              moq: nextMoq,
              availability: nextAvailability,
              description: nextDescription,
              brand: nextBrand,
              category: nextCategory,
              unit: nextUnit,
            });
            updated = normalizeProduct(
              res?.data || {
                ...existing,
                stockQty: nextStockQty,
                stock_qty: nextStockQty,
                listPrice: nextListPrice,
                list_price: nextListPrice,
                resellerPrice: nextResellerPrice,
                reseller_price: nextResellerPrice,
                moq: nextMoq,
                availability: nextAvailability,
                description: nextDescription,
                brand: nextBrand,
                category: nextCategory,
                unit: nextUnit,
                inStock: nextStockQty > 0,
              }
            );
          } catch (err) {
            if (!isNetworkOfflineError(err)) {
              failedCount += 1;
              continue;
            }
            backendOnline.value = false;
          }
        }

        if (!updated) {
          updated = fitProductToCategories(
            normalizeProduct({
              ...existing,
              stockQty: nextStockQty,
              stock_qty: nextStockQty,
              listPrice: nextListPrice,
              list_price: nextListPrice,
              resellerPrice: nextResellerPrice,
              reseller_price: nextResellerPrice,
              moq: nextMoq,
              availability: nextAvailability,
              description: nextDescription,
              brand: nextBrand,
              category: nextCategory,
              unit: nextUnit,
              inStock: nextStockQty > 0,
            }),
            rawCategories.value
          );
          saveLocalProductPatch(updated, false);
        } else {
          updated = fitProductToCategories(updated, rawCategories.value);
        }

        updatedBySku.set(String(existing.partNumber).toUpperCase(), updated);
        updatedCount += 1;

        if (nextStockQty !== existing.stockQty) {
          const delta = nextStockQty - existing.stockQty;
          recordStockLog({
            id: `stk-imp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            partNumber: updated.partNumber,
            description: updated.description,
            mode: delta < 0 ? 'out' : delta > 0 ? 'in' : 'set',
            previousQty: existing.stockQty,
            nextQty: updated.stockQty,
            delta,
            reason: auditReason,
            actorName,
            timestamp,
          });
          stockLoggedCount += 1;
        }
      }
    }

    if (updatedBySku.size > 0 || createdList.length > 0) {
      const updatedProducts = products.value.map((p) => {
        const replacement = updatedBySku.get(String(p.partNumber || '').toUpperCase());
        return replacement || p;
      });
      products.value = [...createdList, ...updatedProducts];
    }

    return { createdCount, updatedCount, stockLoggedCount, failedCount };
  }

  async function setProductChannels(id, channelPatch = {}) {
    const existing = findByPartNumber(id);
    if (!existing) throw new Error('Product not found.');
    const payload = {
      show_in_products:
        channelPatch.showInProducts !== undefined ? Boolean(channelPatch.showInProducts) : existing.showInProducts,
      show_in_shop:
        channelPatch.showInShop !== undefined ? Boolean(channelPatch.showInShop) : existing.showInShop,
      show_price:
        channelPatch.showPrice !== undefined ? Boolean(channelPatch.showPrice) : existing.showPrice,
      allow_cart:
        channelPatch.allowCart !== undefined ? Boolean(channelPatch.allowCart) : existing.allowCart,
    };
    return updateProduct(existing.id || existing.partNumber, payload);
  }

  async function deleteProduct(id) {
    if (backendOnline.value) {
      try {
        await catalogApi.deleteProduct(id);
      } catch (err) {
        if (!isNetworkOfflineError(err)) throw err;
        backendOnline.value = false;
      }
    }
    const target = findByPartNumber(id);
    products.value = products.value.filter(
      (p) => String(p.id) !== String(id) && p.partNumber !== id
    );
    saveLocalProductDelete(target?.partNumber || id);
  }

  function persistLocalPartners() {
    writeJsonStorage(LOCAL_PARTNERS_KEY, partners.value);
  }

  async function savePartner(payload, logoFile = null, logoPreviewUrl = '') {
    const existingId = payload.id || null;
    if (backendOnline.value) {
      try {
        let targetId = existingId;
        const baseData = {
          name: payload.name,
          badge: payload.badge || 'Authorized Distributor',
          country: payload.country || 'Cambodia',
          website: payload.website || '',
          tagline: payload.tagline || '',
          description: payload.description || '',
        };
        if (targetId) {
          await partnerApi.update(targetId, baseData);
        } else {
          const created = await partnerApi.create(baseData);
          targetId = created?.data?.id || created?.partner?.id || created?.id;
        }
        if (logoFile && targetId) {
          const fd = new FormData();
          fd.append('logo', logoFile);
          await partnerApi.uploadLogo(targetId, fd);
        }
        await fetchPartners();
        return partners.value.find((p) => String(p.id) === String(targetId)) || null;
      } catch (err) {
        if (!isNetworkOfflineError(err)) throw err;
        backendOnline.value = false;
      }
    }

    if (existingId) {
      const existing = partners.value.find((p) => String(p.id) === String(existingId));
      const resolvedLogo =
        logoPreviewUrl ||
        (Object.prototype.hasOwnProperty.call(payload, 'logo') ? payload.logo : existing?.logo || '');
      const updated = normalizePartner({
        ...(existing || {}),
        ...payload,
        logo: resolvedLogo || '',
      });
      partners.value = partners.value.map((p) => (String(p.id) === String(existingId) ? updated : p));
      persistLocalPartners();
      return updated;
    }

    const created = normalizePartner({
      id: `partner-${Date.now()}`,
      name: payload.name,
      badge: payload.badge || 'Authorized Distributor',
      country: payload.country || 'Cambodia',
      category: payload.category || 'Authorized Partner',
      website: payload.website || '',
      tagline: payload.tagline || '',
      description: payload.description || '',
      logo: logoPreviewUrl || payload.logo || '',
    });
    partners.value = [created, ...partners.value];
    persistLocalPartners();
    return created;
  }

  async function deletePartner(id) {
    if (backendOnline.value) {
      try {
        await partnerApi.delete(id);
        await fetchPartners();
        return;
      } catch (err) {
        if (!isNetworkOfflineError(err)) throw err;
        backendOnline.value = false;
      }
    }
    partners.value = partners.value.filter((p) => String(p.id) !== String(id));
    persistLocalPartners();
  }

  function movePartner(id, direction) {
    const idx = partners.value.findIndex((p) => String(p.id) === String(id));
    if (idx === -1) return;
    partners.value = moveListItem(partners.value, idx, direction);
    persistLocalPartners();
  }

  function resetPartnersToDefaults() {
    partners.value = INITIAL_PARTNERS.map((p) => normalizePartner(p)).filter(Boolean);
    persistLocalPartners();
    return partners.value;
  }

  function saveAuthorizedBrand(payload) {
    const check = validateAuthorizedBrand(payload);
    if (!check.ok) return { ok: false, error: check.error };
    const { brands: nextBrands, saved } = upsertAuthorizedBrand(authorizedBrands.value, payload);
    authorizedBrands.value = saveAuthorizedBrands(nextBrands);
    return { ok: true, saved };
  }

  function deleteAuthorizedBrand(id) {
    const nextBrands = removeAuthorizedBrand(authorizedBrands.value, id);
    authorizedBrands.value = saveAuthorizedBrands(nextBrands);
    return authorizedBrands.value;
  }

  function reorderAuthorizedBrand(id, direction) {
    const nextBrands = moveAuthorizedBrand(authorizedBrands.value, id, direction);
    authorizedBrands.value = saveAuthorizedBrands(nextBrands);
    return authorizedBrands.value;
  }

  function resetAuthorizedBrandsList() {
    authorizedBrands.value = resetAuthorizedBrands();
    return authorizedBrands.value;
  }

  function persistCategories() {
    writeJsonStorage(CATEGORIES_CMS_STORAGE_KEY, rawCategories.value);
  }

  function upsertCategory(payload, previousSlug = '') {
    const check = validateCategoryItem(payload);
    if (!check.valid) {
      const firstErr = Object.values(check.errors)[0] || 'Please check the category fields.';
      return { ok: false, error: firstErr, errors: check.errors };
    }

    const existing = previousSlug
      ? rawCategories.value.find((c) => c.slug === previousSlug)
      : rawCategories.value.find((c) => c.slug === slugifyCategory(payload.slug || payload.name));

    let targetSlug = previousSlug
      ? previousSlug
      : slugifyCategory(payload.slug || payload.name);

    if (!previousSlug && !existing) {
      const used = new Set(rawCategories.value.map((c) => c.slug));
      let candidate = targetSlug;
      let suffix = 2;
      while (used.has(candidate)) {
        candidate = `${targetSlug}-${suffix}`;
        suffix += 1;
      }
      targetSlug = candidate;
    }

    const normalized = normalizeCategoryItem(
      {
        ...(existing || {}),
        ...payload,
        slug: targetSlug,
      },
      rawCategories.value.length
    );

    // Keep linked product category names aligned if an existing category was renamed
    if (existing && existing.name !== normalized.name) {
      products.value = products.value.map((p) =>
        p.category === existing.name ? { ...p, category: normalized.name } : p
      );
    }

    rawCategories.value = upsertByKey(rawCategories.value, normalized, 'slug');
    persistCategories();
    return { ok: true, saved: normalized };
  }

  function deleteCategory(slug) {
    if (rawCategories.value.length <= 1) {
      return { ok: false, error: 'At least one product category must remain active.' };
    }
    rawCategories.value = removeByKey(rawCategories.value, slug, 'slug');
    // Re-fit any products whose category was removed so zero orphaned products remain
    products.value = fitCatalogProductsToCategories(products.value, rawCategories.value);
    persistCategories();
    return { ok: true };
  }

  function moveCategory(slug, direction) {
    const idx = rawCategories.value.findIndex((c) => c.slug === slug);
    if (idx === -1) return;
    rawCategories.value = moveListItem(rawCategories.value, idx, direction);
    persistCategories();
  }

  function resetCategoriesToDefaults() {
    rawCategories.value = CATEGORIES_LIST.map((c, idx) => normalizeCategoryItem(c, idx));
    products.value = fitCatalogProductsToCategories(products.value, rawCategories.value);
    persistCategories();
    return rawCategories.value;
  }

  function autoFitAllProductsToCategories() {
    products.value = fitCatalogProductsToCategories(products.value, rawCategories.value);
    return products.value;
  }

  return {
    products,
    catalogProducts,
    shopProducts,
    partners,
    authorizedBrands,
    documents,
    stockHistory,
    categories,
    shopCategories,
    brands,
    featuredProducts,
    inventorySummary,
    shopInventorySummary,
    loading,
    loadedFromApi,
    backendOnline,
    lastSyncError,
    markBackendOnline,
    ensureBackendChecked,
    initializeCatalog,
    fetchProducts,
    fetchPartners,
    fetchDocuments,
    findByPartNumber,
    createProduct,
    updateProduct,
    setProductChannels,
    uploadProductImage,
    uploadProduct3DModel,
    removeProduct3DModel,
    updateProductMedia,
    adjustProductStock,
    bulkImportProducts,
    deleteProduct,
    savePartner,
    deletePartner,
    movePartner,
    resetPartnersToDefaults,
    saveAuthorizedBrand,
    deleteAuthorizedBrand,
    reorderAuthorizedBrand,
    resetAuthorizedBrandsList,
    upsertCategory,
    deleteCategory,
    moveCategory,
    resetCategoriesToDefaults,
    autoFitAllProductsToCategories,
  };
});
