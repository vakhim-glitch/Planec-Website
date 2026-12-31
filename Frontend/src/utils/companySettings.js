import { ref } from 'vue';
import { COMPANY_INFO } from '../data/planecData.js';

export const COMPANY_SETTINGS_KEY = 'planec_company_quotation_settings_v1';

export const DEFAULT_COMPANY_QUOTATION_ADDRESS =
  COMPANY_INFO.address || '#B28, Chamkadong, Sangkat Dangkao, Khan Dangkao, Phnom Penh, Cambodia';

function readStoredCompanyAddress(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return DEFAULT_COMPANY_QUOTATION_ADDRESS;
  try {
    const raw = storage.getItem(COMPANY_SETTINGS_KEY);
    if (!raw) return DEFAULT_COMPANY_QUOTATION_ADDRESS;
    const parsed = JSON.parse(raw);
    const saved = String(parsed?.address || '').trim();
    return saved || DEFAULT_COMPANY_QUOTATION_ADDRESS;
  } catch {
    return DEFAULT_COMPANY_QUOTATION_ADDRESS;
  }
}

export const companyQuotationAddress = ref(readStoredCompanyAddress());

export function getCompanyQuotationAddress(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (storage && storage !== (typeof localStorage !== 'undefined' ? localStorage : null)) {
    return readStoredCompanyAddress(storage);
  }
  return companyQuotationAddress.value || DEFAULT_COMPANY_QUOTATION_ADDRESS;
}

export function saveCompanyQuotationAddress(
  nextAddress,
  storage = typeof localStorage !== 'undefined' ? localStorage : null
) {
  const clean = String(nextAddress || '').trim() || DEFAULT_COMPANY_QUOTATION_ADDRESS;
  companyQuotationAddress.value = clean;
  if (storage) {
    try {
      storage.setItem(
        COMPANY_SETTINGS_KEY,
        JSON.stringify({ address: clean, updatedAt: new Date().toISOString() })
      );
    } catch {
      // Ignore storage quota errors
    }
  }
  return clean;
}

export function resetCompanyQuotationAddress(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  return saveCompanyQuotationAddress(DEFAULT_COMPANY_QUOTATION_ADDRESS, storage);
}
