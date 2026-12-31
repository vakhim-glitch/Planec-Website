import { isSafeProductImageUrl } from './inventory.js';

export const AUTHORIZED_BRANDS_STORAGE_KEY = 'planec_authorized_brands_v1';
export const MAX_BRAND_LOGO_BYTES = 5 * 1024 * 1024;
export const ALLOWED_BRAND_LOGO_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/svg+xml',
]);

export const BRAND_ACCENT_PRESETS = [
  {
    key: 'sky-blue',
    label: 'Ocean Blue',
    accentClass: 'bg-gradient-to-b from-sky-300 via-blue-600 to-blue-950',
    swatch: 'linear-gradient(180deg, #7dd3fc 0%, #2563eb 55%, #172554 100%)',
  },
  {
    key: 'cyan-teal',
    label: 'Cyan Teal',
    accentClass: 'bg-gradient-to-b from-cyan-300 via-sky-500 to-teal-900',
    swatch: 'linear-gradient(180deg, #67e8f9 0%, #0ea5e9 55%, #134e4a 100%)',
  },
  {
    key: 'orange-red',
    label: 'Flame Orange',
    accentClass: 'bg-gradient-to-b from-amber-300 via-orange-500 to-red-600',
    swatch: 'linear-gradient(180deg, #fcd34d 0%, #f97316 55%, #dc2626 100%)',
  },
  {
    key: 'rose-crimson',
    label: 'Crimson Red',
    accentClass: 'bg-gradient-to-b from-rose-300 via-red-600 to-red-800',
    swatch: 'linear-gradient(180deg, #fda4af 0%, #dc2626 55%, #991b1b 100%)',
  },
  {
    key: 'emerald-teal',
    label: 'Emerald Green',
    accentClass: 'bg-gradient-to-b from-emerald-300 via-emerald-600 to-teal-900',
    swatch: 'linear-gradient(180deg, #6ee7b7 0%, #059669 55%, #134e4a 100%)',
  },
  {
    key: 'indigo-navy',
    label: 'Royal Indigo',
    accentClass: 'bg-gradient-to-b from-indigo-300 via-indigo-600 to-slate-900',
    swatch: 'linear-gradient(180deg, #a5b4fc 0%, #4f46e5 55%, #0f172a 100%)',
  },
];

export const DEFAULT_AUTHORIZED_BRANDS = [
  {
    id: 'tyco',
    name: 'Tyco',
    brandFilter: 'TYCO',
    logo: '/assets/aistudio/Group_322_ca03899f.png',
    path: '/shop?brand=TYCO',
    accentKey: 'sky-blue',
    accentClass: 'bg-gradient-to-b from-sky-300 via-blue-600 to-blue-950',
  },
  {
    id: 'johnson-controls',
    name: 'Johnson Controls',
    brandFilter: 'TYCO',
    logo: '/assets/aistudio/image_ac8d751d.png',
    path: '/shop?brand=TYCO',
    accentKey: 'cyan-teal',
    accentClass: 'bg-gradient-to-b from-cyan-300 via-sky-500 to-teal-900',
    imgClass:
      'max-h-[18px] sm:max-h-[28px] md:max-h-[36px] lg:max-h-[58px] max-w-[92%] lg:max-w-[96%] w-auto scale-[1.04] lg:scale-[1.16] group-hover:scale-[1.1] lg:group-hover:scale-[1.20]',
  },
  {
    id: 'planet',
    name: 'PLANET Networking & Communication',
    brandFilter: 'PLANET',
    logo: '/assets/aistudio/Group_321_8dc53770.png',
    path: '/shop?brand=PLANET',
    accentKey: 'cyan-teal',
    accentClass: 'bg-gradient-to-b from-cyan-300 via-sky-600 to-teal-900',
  },
  {
    id: 'aginode',
    name: 'Aginode',
    brandFilter: 'Nexans',
    logo: '/assets/aistudio/image_c6f57fcb.png',
    path: '/shop?brand=Nexans',
    accentKey: 'orange-red',
    accentClass: 'bg-gradient-to-b from-amber-300 via-orange-500 to-red-600',
    imgClass:
      'max-h-[16px] sm:max-h-[26px] md:max-h-[34px] lg:max-h-none w-[90%] lg:w-[94%] lg:max-w-[138px] h-auto scale-[1.04] lg:scale-[1.12] group-hover:scale-[1.1] lg:group-hover:scale-[1.16]',
  },
  {
    id: 'nexans',
    name: 'Nexans',
    brandFilter: 'Nexans',
    logo: '/assets/aistudio/Group_320_c5a13b7c.png',
    path: '/shop?brand=Nexans',
    accentKey: 'orange-red',
    accentClass: 'bg-gradient-to-b from-amber-300 via-orange-600 to-red-700',
  },
  {
    id: 'siemon',
    name: 'SIEMON',
    brandFilter: 'Siemon',
    logo: '/assets/aistudio/Group_310__1__8606f8a7.png',
    path: '/shop?brand=Siemon',
    accentKey: 'rose-crimson',
    accentClass: 'bg-gradient-to-b from-rose-300 via-red-600 to-red-800',
  },
  {
    id: 'finen',
    name: 'FINEN',
    brandFilter: 'Finen',
    logo: '/assets/aistudio/Group_319_a53267fe.png',
    path: '/shop?brand=Finen',
    accentKey: 'sky-blue',
    accentClass: 'bg-gradient-to-b from-sky-300 via-blue-600 to-blue-800',
  },
  {
    id: 'softing',
    name: 'Softing',
    brandFilter: 'Softing / LinkXpert',
    logo: '/assets/aistudio/Group_323_32a9d1a3.png',
    path: `/shop?brand=${encodeURIComponent('Softing / LinkXpert')}`,
    accentKey: 'cyan-teal',
    accentClass: 'bg-gradient-to-b from-cyan-300 via-sky-500 to-blue-700',
  },
];

export function isSafeBrandLogoUrl(url) {
  const value = String(url || '').trim();
  if (!value) return false;
  if (/^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,[a-zA-Z0-9+/=\s]+$/i.test(value)) {
    return true;
  }
  return isSafeProductImageUrl(value);
}

export function validateBrandLogoFile(file) {
  if (!file) return { ok: false, error: 'Please select a logo image file.' };
  const ext = String(file.name || '').toLowerCase().split('.').pop();
  const validExt = ['png', 'jpg', 'jpeg', 'webp', 'svg'].includes(ext);
  const validType = !file.type || ALLOWED_BRAND_LOGO_TYPES.has(file.type.toLowerCase());
  if (!validExt || !validType) {
    return { ok: false, error: 'Unsupported file format. Please upload PNG, JPG, JPEG, WEBP, or SVG.' };
  }
  if (typeof file.size === 'number' && file.size > MAX_BRAND_LOGO_BYTES) {
    return { ok: false, error: 'Logo file is too large. Maximum allowed size is 5MB.' };
  }
  return { ok: true };
}

export function resolveAccentClass(accentKey, fallbackClass = '') {
  const preset = BRAND_ACCENT_PRESETS.find((p) => p.key === accentKey);
  if (preset) return preset.accentClass;
  if (fallbackClass && /^bg-gradient-to-/.test(String(fallbackClass))) {
    return String(fallbackClass);
  }
  return BRAND_ACCENT_PRESETS[0].accentClass;
}

export function slugifyBrandId(name) {
  const slug = String(name || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || `brand-${Date.now()}`;
}

export function normalizeAuthorizedBrand(raw = {}) {
  const name = String(raw.name || '').trim();
  const id = String(raw.id || '').trim() || slugifyBrandId(name);
  const brandFilter = String(raw.brandFilter || raw.brand_filter || name).trim();
  const rawPath = String(raw.path || '').trim();
  const safePath =
    rawPath && rawPath.startsWith('/') && !rawPath.startsWith('//')
      ? rawPath
      : brandFilter
      ? `/shop?brand=${encodeURIComponent(brandFilter)}`
      : '/shop';
  const rawLogo = String(raw.logo || '').trim();
  const logo = isSafeBrandLogoUrl(rawLogo) ? rawLogo : '';
  const accentKey = BRAND_ACCENT_PRESETS.some((p) => p.key === raw.accentKey)
    ? raw.accentKey
    : 'sky-blue';
  const accentClass = resolveAccentClass(raw.accentKey, raw.accentClass);

  return {
    id,
    name: name || 'Authorized Brand',
    brandFilter,
    logo,
    path: safePath,
    accentKey,
    accentClass,
    imgClass: typeof raw.imgClass === 'string' && raw.imgClass.trim() ? raw.imgClass.trim() : '',
  };
}

export function validateAuthorizedBrand(payload = {}) {
  const name = String(payload.name || '').trim();
  if (!name || name.length < 2) {
    return { ok: false, error: 'Brand name must be at least 2 characters.' };
  }
  const logo = String(payload.logo || '').trim();
  if (!logo) {
    return { ok: false, error: 'Please upload a brand logo image or provide a valid logo URL.' };
  }
  if (!isSafeBrandLogoUrl(logo)) {
    return { ok: false, error: 'Invalid logo URL. Use an uploaded image, /assets/... path, or https:// URL.' };
  }
  return { ok: true };
}

export function loadAuthorizedBrands(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return DEFAULT_AUTHORIZED_BRANDS.map((b) => normalizeAuthorizedBrand(b));
  try {
    const raw = storage.getItem(AUTHORIZED_BRANDS_STORAGE_KEY);
    if (!raw) return DEFAULT_AUTHORIZED_BRANDS.map((b) => normalizeAuthorizedBrand(b));
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_AUTHORIZED_BRANDS.map((b) => normalizeAuthorizedBrand(b));
    }
    return parsed.map((item) => normalizeAuthorizedBrand(item));
  } catch {
    return DEFAULT_AUTHORIZED_BRANDS.map((b) => normalizeAuthorizedBrand(b));
  }
}

export function saveAuthorizedBrands(brands, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  const normalized = (Array.isArray(brands) ? brands : []).map((b) => normalizeAuthorizedBrand(b));
  if (storage) {
    try {
      storage.setItem(AUTHORIZED_BRANDS_STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      // Ignore storage quota errors
    }
  }
  return normalized;
}

export function resetAuthorizedBrands(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (storage) {
    try {
      storage.removeItem(AUTHORIZED_BRANDS_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  return DEFAULT_AUTHORIZED_BRANDS.map((b) => normalizeAuthorizedBrand(b));
}

export function upsertAuthorizedBrand(list, payload) {
  const current = Array.isArray(list) ? list.map((b) => normalizeAuthorizedBrand(b)) : [];
  const existingIndex = payload?.id
    ? current.findIndex((b) => String(b.id) === String(payload.id))
    : -1;

  if (existingIndex >= 0) {
    const existing = current[existingIndex];
    const nextItem = normalizeAuthorizedBrand({
      ...existing,
      ...payload,
      // Reset custom imgClass if logo changed to a newly uploaded file so it scales cleanly
      imgClass: payload.logo && payload.logo !== existing.logo ? '' : payload.imgClass ?? existing.imgClass,
    });
    const nextList = current.slice();
    nextList[existingIndex] = nextItem;
    return { brands: nextList, saved: nextItem };
  }

  let candidateId = slugifyBrandId(payload?.id || payload?.name);
  if (current.some((b) => b.id === candidateId)) {
    candidateId = `${candidateId}-${Date.now().toString(36).slice(-4)}`;
  }
  const created = normalizeAuthorizedBrand({
    ...payload,
    id: candidateId,
  });
  return { brands: [...current, created], saved: created };
}

export function removeAuthorizedBrand(list, id) {
  const current = Array.isArray(list) ? list : [];
  return current.filter((b) => String(b.id) !== String(id));
}

export function moveAuthorizedBrand(list, id, direction) {
  const current = Array.isArray(list) ? list.slice() : [];
  const idx = current.findIndex((b) => String(b.id) === String(id));
  if (idx < 0) return current;
  const targetIdx = direction === 'left' || direction === 'up' ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= current.length) return current;
  const [item] = current.splice(idx, 1);
  current.splice(targetIdx, 0, item);
  return current;
}
