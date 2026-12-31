import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { authApi, isBackendOfflineError, profileApi } from '../services/api.js';
import { useCatalogStore } from './catalog.js';
import { normalizeUser } from '../utils/normalizers.js';
import { canViewAdminDashboard, isAdminUser, isResellerPriceUser } from '../utils/pricing.js';
import {
  canApproveReseller,
  isPendingReseller as checkPendingReseller,
  isRejectedReseller as checkRejectedReseller,
} from '../utils/resellerApproval.js';
import {
  authenticateLocalAccount,
  changeLocalAccountPassword,
  findLocalAccountByIdOrEmail,
  getLocalPendingResellerCount,
  registerLocalAccount,
  requestLocalResellerUpgrade,
  updateLocalAccountProfile,
} from '../utils/localAccounts.js';

function loadStoredUser() {
  try {
    const raw = localStorage.getItem('planec_user');
    return raw ? normalizeUser(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

function readFileAsDataUrl(file) {
  return new Promise((resolve) => {
    if (!file || typeof FileReader === 'undefined') {
      resolve('');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

async function extractProfilePatch(payload) {
  if (typeof FormData !== 'undefined' && payload instanceof FormData) {
    const patch = {
      name: payload.get('name') ?? undefined,
      company: payload.get('company') ?? undefined,
      phone: payload.get('phone') ?? undefined,
      telegram_username: payload.get('telegram_username') ?? undefined,
      telegram_phone: payload.get('telegram_phone') ?? undefined,
      address: payload.get('address') ?? undefined,
    };
    const imgFile = payload.get('profile_image');
    if (imgFile && typeof imgFile === 'object') {
      const dataUrl = await readFileAsDataUrl(imgFile);
      if (dataUrl) patch.avatar = dataUrl;
    }
    return patch;
  }
  return { ...(payload || {}) };
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('planec_token') || '');
  const user = ref(loadStoredUser());
  const loading = ref(false);
  const initialized = ref(false);
  const pendingResellerCount = ref(getLocalPendingResellerCount());

  const isAuthenticated = computed(() => Boolean(token.value && user.value));
  const isStaff = computed(() => canViewAdminDashboard(user.value, isAuthenticated.value));
  const isAdmin = computed(() => isAdminUser(user.value, isAuthenticated.value));
  const isReseller = computed(() => isResellerPriceUser(user.value, isAuthenticated.value));
  const isPendingReseller = computed(() => isAuthenticated.value && checkPendingReseller(user.value));
  const isRejectedReseller = computed(() => isAuthenticated.value && checkRejectedReseller(user.value));
  const canApproveResellers = computed(() => canApproveReseller(user.value, isAuthenticated.value));

  function refreshPendingResellerCount(explicitCount) {
    if (typeof explicitCount === 'number' && Number.isFinite(explicitCount)) {
      pendingResellerCount.value = Math.max(0, explicitCount);
      return pendingResellerCount.value;
    }
    pendingResellerCount.value = getLocalPendingResellerCount();
    return pendingResellerCount.value;
  }

  function persist(nextToken, nextUser) {
    const normalized = normalizeUser(nextUser);
    token.value = nextToken || '';
    user.value = normalized;
    if (token.value) {
      localStorage.setItem('planec_token', token.value);
    } else {
      localStorage.removeItem('planec_token');
    }
    if (normalized) {
      localStorage.setItem('planec_user', JSON.stringify(normalized));
    } else {
      localStorage.removeItem('planec_user');
    }
  }

  function isLocalSession() {
    return String(token.value || '').startsWith('local_token_');
  }

  async function refreshCurrentUser() {
    if (!token.value) return user.value;
    if (isLocalSession()) {
      const localFound = findLocalAccountByIdOrEmail(user.value?.id, user.value?.email);
      if (localFound) {
        persist(token.value, localFound);
      }
      refreshPendingResellerCount();
      return user.value;
    }

    const catalog = useCatalogStore();
    if (catalog.backendOnline === false) return user.value;

    try {
      const res = await authApi.me();
      if (res?.user) {
        persist(token.value, res.user);
      }
    } catch (err) {
      if (err?.response?.status === 401) {
        persist('', null);
      } else if (isBackendOfflineError(err)) {
        catalog.backendOnline = false;
      }
    }
    return user.value;
  }

  async function initSession() {
    if (initialized.value) return;
    initialized.value = true;
    refreshPendingResellerCount();
    if (!token.value) return;
    await refreshCurrentUser();
  }

  async function login(email, password) {
    loading.value = true;
    const catalog = useCatalogStore();
    try {
      const isOnline = catalog.backendOnline === null ? await catalog.ensureBackendChecked() : catalog.backendOnline;
      if (isOnline) {
        try {
          const res = await authApi.login({ email, password });
          if (!res?.token || !res?.user) {
            throw new Error(res?.message || 'Invalid response from authentication server.');
          }
          persist(res.token, res.user);
          return { ok: true, user: user.value };
        } catch (err) {
          if (!isBackendOfflineError(err)) {
            const serverMsg =
              err?.response?.data?.message ||
              err?.response?.data?.error ||
              err?.response?.data?.errors?.email?.[0] ||
              'Invalid email or password.';
            return { ok: false, error: serverMsg };
          }
          catalog.backendOnline = false;
        }
      }

      const localRes = authenticateLocalAccount(email, password);
      if (!localRes.ok) {
        return localRes;
      }
      persist(localRes.token, localRes.user);
      refreshPendingResellerCount();
      return { ok: true, user: user.value };
    } finally {
      loading.value = false;
    }
  }

  async function register(payload) {
    loading.value = true;
    const catalog = useCatalogStore();
    try {
      const requestedReseller = Boolean(payload.isReseller || payload.accountType === 'reseller');
      const body = {
        name: payload.name,
        email: payload.email,
        password: payload.password,
        password_confirmation: payload.password_confirmation || payload.password,
        phone: payload.phone || '',
        company: payload.company || '',
        address: payload.address || '',
        telegram_username: payload.telegram || payload.telegram_username || '',
        telegram_phone: payload.phone || '',
        is_reseller: requestedReseller,
        reseller_status: requestedReseller ? 'pending' : 'none',
      };

      const isOnline = catalog.backendOnline === null ? await catalog.ensureBackendChecked() : catalog.backendOnline;
      if (isOnline) {
        try {
          const res = await authApi.register(body);
          if (!res?.token || !res?.user) {
            throw new Error(res?.message || 'Registration failed.');
          }
          const normalizedResUser = normalizeUser({
            ...res.user,
            ...(requestedReseller && !res.user.reseller_status
              ? { is_reseller: false, reseller_status: 'pending' }
              : {}),
          });
          persist(res.token, normalizedResUser);
          return {
            ok: true,
            pendingApproval: Boolean(res?.pending_approval || user.value?.resellerStatus === 'pending'),
            user: user.value,
          };
        } catch (err) {
          if (!isBackendOfflineError(err)) {
            const firstValidation = err?.response?.data?.errors
              ? Object.values(err.response.data.errors).flat()[0]
              : null;
            const serverMsg =
              firstValidation ||
              err?.response?.data?.message ||
              err?.response?.data?.error ||
              'Unable to create account.';
            return { ok: false, error: serverMsg };
          }
          catalog.backendOnline = false;
        }
      }

      const localRes = registerLocalAccount(body);
      if (!localRes.ok) {
        return localRes;
      }
      persist(localRes.token, localRes.user);
      refreshPendingResellerCount();
      return {
        ok: true,
        pendingApproval: Boolean(localRes.pendingApproval),
        user: user.value,
      };
    } finally {
      loading.value = false;
    }
  }

  async function requestResellerUpgrade(details = {}) {
    if (!user.value) return { ok: false, error: 'Please sign in first.' };
    loading.value = true;
    try {
      const localRes = requestLocalResellerUpgrade(user.value.id, user.value.email, details);
      if (!localRes.ok) return localRes;
      persist(token.value, localRes.user);
      refreshPendingResellerCount();
      return { ok: true, user: user.value };
    } finally {
      loading.value = false;
    }
  }

  async function updateProfile(payload) {
    loading.value = true;
    const catalog = useCatalogStore();
    try {
      if (catalog.backendOnline !== false && !isLocalSession()) {
        try {
          const res = await profileApi.update(payload);
          if (res?.user) {
            persist(token.value, res.user);
          }
          return { ok: true, user: user.value };
        } catch (err) {
          if (!isBackendOfflineError(err)) {
            const msg =
              err?.response?.data?.message ||
              err?.response?.data?.error ||
              'Failed to update profile.';
            return { ok: false, error: msg };
          }
          catalog.backendOnline = false;
        }
      }

      const patch = await extractProfilePatch(payload);
      const localRes = updateLocalAccountProfile(user.value?.id, user.value?.email, patch);
      if (!localRes.ok) return localRes;
      persist(token.value, localRes.user);
      return { ok: true, user: user.value };
    } finally {
      loading.value = false;
    }
  }

  async function changePassword(payload) {
    loading.value = true;
    const catalog = useCatalogStore();
    try {
      if (catalog.backendOnline !== false && !isLocalSession()) {
        try {
          const res = await profileApi.changePassword(payload);
          return { ok: true, message: res?.message || 'Password updated.' };
        } catch (err) {
          if (!isBackendOfflineError(err)) {
            const firstValidation = err?.response?.data?.errors
              ? Object.values(err.response.data.errors).flat()[0]
              : null;
            return {
              ok: false,
              error: firstValidation || err?.response?.data?.message || 'Failed to update password.',
            };
          }
          catalog.backendOnline = false;
        }
      }

      return changeLocalAccountPassword(user.value?.id, user.value?.email, payload);
    } finally {
      loading.value = false;
    }
  }

  function syncCurrentUser(updatedUser) {
    if (!updatedUser || !user.value) return;
    if (
      String(updatedUser.id) === String(user.value.id) ||
      String(updatedUser.email || '').toLowerCase() === String(user.value.email || '').toLowerCase()
    ) {
      persist(token.value, updatedUser);
    }
  }

  async function logout() {
    const catalog = useCatalogStore();
    try {
      if (token.value && !isLocalSession() && catalog.backendOnline !== false) {
        await authApi.logout();
      }
    } catch {
      // Ignore network errors on logout
    } finally {
      persist('', null);
    }
  }

  return {
    token,
    user,
    loading,
    pendingResellerCount,
    isAuthenticated,
    isStaff,
    isAdmin,
    isReseller,
    isPendingReseller,
    isRejectedReseller,
    canApproveResellers,
    refreshPendingResellerCount,
    refreshCurrentUser,
    initSession,
    login,
    register,
    requestResellerUpgrade,
    updateProfile,
    changePassword,
    syncCurrentUser,
    logout,
  };
});
