import { canViewAdminDashboard } from './pricing.js';

export const RESELLER_STATUS = {
  NONE: 'none',
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

const VALID_STATUSES = new Set(Object.values(RESELLER_STATUS));

/**
 * Normalizes reseller approval status and derives the authoritative `isReseller` flag.
 * Pending and rejected applications MUST NEVER grant active Reseller pricing privileges.
 */
export function normalizeResellerStatus(rawStatus, rawIsReseller) {
  const cleaned = typeof rawStatus === 'string' ? rawStatus.trim().toLowerCase() : '';
  const isResellerBool = rawIsReseller === true || rawIsReseller === 1 || rawIsReseller === '1';

  if (VALID_STATUSES.has(cleaned)) {
    if (cleaned === RESELLER_STATUS.PENDING) {
      return { resellerStatus: RESELLER_STATUS.PENDING, isReseller: false };
    }
    if (cleaned === RESELLER_STATUS.REJECTED) {
      return { resellerStatus: RESELLER_STATUS.REJECTED, isReseller: false };
    }
    if (cleaned === RESELLER_STATUS.APPROVED) {
      return { resellerStatus: RESELLER_STATUS.APPROVED, isReseller: true };
    }
    return { resellerStatus: RESELLER_STATUS.NONE, isReseller: false };
  }

  if (isResellerBool) {
    return { resellerStatus: RESELLER_STATUS.APPROVED, isReseller: true };
  }
  return { resellerStatus: RESELLER_STATUS.NONE, isReseller: false };
}

export function isPendingReseller(user) {
  if (!user || typeof user !== 'object') return false;
  const status = String(user.resellerStatus ?? user.reseller_status ?? '').trim().toLowerCase();
  return status === RESELLER_STATUS.PENDING;
}

export function isRejectedReseller(user) {
  if (!user || typeof user !== 'object') return false;
  const status = String(user.resellerStatus ?? user.reseller_status ?? '').trim().toLowerCase();
  return status === RESELLER_STATUS.REJECTED;
}

/**
 * Both Administrator and PLANEC Staff (Sales, Accountant) are authorized to approve or reject
 * incoming Re-seller partner registration requests.
 */
export function canApproveReseller(user, isAuthenticated = false) {
  return canViewAdminDashboard(user, isAuthenticated);
}

/**
 * Filters users awaiting Re-seller approval, ordered newest application first.
 */
export function getPendingResellerUsers(users = []) {
  if (!Array.isArray(users)) return [];
  return users
    .filter((u) => isPendingReseller(u))
    .slice()
    .sort((a, b) => {
      const ta = Date.parse(a.resellerRequestedAt || a.createdAt || '') || 0;
      const tb = Date.parse(b.resellerRequestedAt || b.createdAt || '') || 0;
      return tb - ta;
    });
}

/**
 * Returns user-facing tier & status labels (EN/KH) and visual tone for headers, account cards & admin tables.
 */
export function getResellerStatusBadge(user, lang = 'EN') {
  const isKh = lang === 'KH';
  if (isPendingReseller(user)) {
    return {
      status: RESELLER_STATUS.PENDING,
      shortLabel: isKh ? 'Re-seller (កំពុងរង់ចាំអនុម័ត)' : 'Re-seller (Pending)',
      fullLabel: isKh ? 'កំពុងរង់ចាំការអនុម័ត Re-seller' : 'Pending Re-seller Approval',
      tone: 'amber',
    };
  }
  if (isRejectedReseller(user)) {
    return {
      status: RESELLER_STATUS.REJECTED,
      shortLabel: isKh ? 'End User (សំណើមិនត្រូវបានអនុម័ត)' : 'End User (Request Declined)',
      fullLabel: isKh ? 'សំណើ Re-seller ត្រូវបានបដិសេធ' : 'Re-seller Request Declined',
      tone: 'rose',
    };
  }
  if (user?.isReseller) {
    return {
      status: RESELLER_STATUS.APPROVED,
      shortLabel: 'Re-seller',
      fullLabel: isKh ? 'Re-seller (តម្លៃដៃគូ · បានអនុម័ត)' : 'Re-seller (Approved · Partner Price)',
      tone: 'emerald',
    };
  }
  return {
    status: RESELLER_STATUS.NONE,
    shortLabel: 'End User',
    fullLabel: isKh ? 'End User (តម្លៃបញ្ជី)' : 'End User (List Price)',
    tone: 'sky',
  };
}
