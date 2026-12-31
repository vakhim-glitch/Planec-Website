import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import {
  buildInquiryDispatchPayload,
  buildOrderDispatchPayload,
  buildVatRequestDispatchPayload,
  clearLiveNotifications,
  formatTwoDigitCount,
  loadLiveNotifications,
  markAllLiveNotificationsRead,
  markLiveNotificationRead,
  mergeRemoteNotifications,
  pushLiveNotification,
  resetAllActivityStorage,
} from '../utils/dispatchNotifications.js';
import { contactInquiryApi, isBackendOfflineError, quotationApi } from '../services/api.js';

export const useNotificationsStore = defineStore('notifications', () => {
  const items = ref(loadLiveNotifications());
  const activePopup = ref(null);
  const floatingAlert = ref(null);
  const loading = ref(false);
  const error = ref('');
  const badgePulse = ref(false);
  let floatingTimer = null;
  let pulseTimer = null;

  const totalCount = computed(() => items.value.length);
  const unreadCount = computed(() => items.value.filter((item) => !item.read).length);
  const formattedUnreadCount = computed(() => formatTwoDigitCount(unreadCount.value));
  const formattedTotalCount = computed(() => formatTwoDigitCount(totalCount.value));

  function triggerBadgePulse() {
    badgePulse.value = false;
    if (pulseTimer) clearTimeout(pulseTimer);
    requestAnimationFrame(() => {
      badgePulse.value = true;
      pulseTimer = setTimeout(() => {
        badgePulse.value = false;
      }, 900);
    });
  }

  function showFloatingAlert(entry) {
    floatingAlert.value = entry;
    if (floatingTimer) clearTimeout(floatingTimer);
    floatingTimer = setTimeout(() => {
      floatingAlert.value = null;
    }, 6500);
  }

  function dismissFloatingAlert() {
    floatingAlert.value = null;
    if (floatingTimer) {
      clearTimeout(floatingTimer);
      floatingTimer = null;
    }
  }

  function openPopup(payload) {
    if (payload?.id && !payload.read) {
      markRead(payload.id);
    }
    activePopup.value = payload;
  }

  function closePopup() {
    activePopup.value = null;
  }

  function notifyProductOrder(quotation, { openModal = false } = {}) {
    const payload = buildOrderDispatchPayload(quotation);
    items.value = pushLiveNotification(payload);
    if (openModal) {
      activePopup.value = payload;
      showFloatingAlert(payload);
    }
    triggerBadgePulse();
    return payload;
  }

  function notifyUserInquiry(inquiry) {
    const payload = buildInquiryDispatchPayload(inquiry);
    items.value = pushLiveNotification(payload);
    activePopup.value = payload;
    showFloatingAlert(payload);
    triggerBadgePulse();
    return payload;
  }

  function notifyVatRequest(quotation, { vatTin = '', note = '' } = {}) {
    const payload = buildVatRequestDispatchPayload(quotation, { vatTin, note });
    items.value = pushLiveNotification(payload);
    triggerBadgePulse();
    return payload;
  }

  function markRead(id) {
    items.value = markLiveNotificationRead(id);
  }

  function markAllRead() {
    items.value = markAllLiveNotificationsRead();
  }

  function clearNotificationsOnly() {
    items.value = clearLiveNotifications();
    error.value = '';
    dismissFloatingAlert();
  }

  function resetAllToZero() {
    resetAllActivityStorage();
    items.value = [];
    error.value = '';
    activePopup.value = null;
    dismissFloatingAlert();
  }

  /**
   * Synchronizes real notifications from the Laravel backend when an authenticated
   * session is active and the API is reachable. Never writes fake demo records and
   * never deletes or overwrites database records.
   */
  async function syncFromBackend({ isStaff = false, force = false } = {}) {
    if (loading.value) return;
    const token = typeof localStorage !== 'undefined' ? localStorage.getItem('planec_token') || '' : '';
    const hasBackendToken = Boolean(token && !token.startsWith('local_token_'));
    if (!hasBackendToken) {
      if (force) {
        items.value = loadLiveNotifications();
        error.value = '';
      }
      return;
    }

    loading.value = true;
    error.value = '';
    try {
      const remoteEntries = [];

      const quotesRes = await quotationApi.list();
      const quoteList = Array.isArray(quotesRes?.data)
        ? quotesRes.data
        : Array.isArray(quotesRes)
          ? quotesRes
          : [];
      for (const q of quoteList.slice(0, 20)) {
        const entry = buildOrderDispatchPayload({
          id: q.quotation_number || q.id,
          customerName: q.customer_name || q.customerName,
          company: q.company_name || q.company,
          phone: q.telegram_contact || q.phone,
          telegram: q.telegram_contact || q.telegram,
          email: q.email,
          address: q.address,
          subtotal: q.subtotal,
          vatAmount: q.vat_amount ?? q.vatAmount,
          total: q.total ?? q.grand_total,
          items: q.items || [],
        });
        if (q.created_at) entry.createdAt = q.created_at;
        remoteEntries.push(entry);
      }

      if (isStaff) {
        try {
          const inqRes = await contactInquiryApi.adminList({ per_page: 15 });
          const inqList = Array.isArray(inqRes?.data)
            ? inqRes.data
            : Array.isArray(inqRes)
              ? inqRes
              : [];
          for (const inq of inqList.slice(0, 15)) {
            const entry = buildInquiryDispatchPayload(inq);
            if (inq.created_at) entry.createdAt = inq.created_at;
            remoteEntries.push(entry);
          }
        } catch (inqErr) {
          if (!isBackendOfflineError(inqErr)) {
            throw inqErr;
          }
        }
      }

      if (remoteEntries.length > 0) {
        items.value = mergeRemoteNotifications(remoteEntries);
      }
    } catch (err) {
      if (isBackendOfflineError(err)) {
        // Offline / local fallback mode: keep persisted local notifications cleanly without showing a false error
        items.value = loadLiveNotifications();
        error.value = '';
      } else {
        error.value =
          err?.response?.data?.message ||
          err?.message ||
          'Unable to load notifications from server. Please try again.';
      }
    } finally {
      loading.value = false;
    }
  }

  return {
    items,
    activePopup,
    floatingAlert,
    loading,
    error,
    badgePulse,
    totalCount,
    unreadCount,
    formattedUnreadCount,
    formattedTotalCount,
    openPopup,
    closePopup,
    dismissFloatingAlert,
    notifyProductOrder,
    notifyUserInquiry,
    notifyVatRequest,
    markRead,
    markAllRead,
    clearNotificationsOnly,
    resetAllToZero,
    syncFromBackend,
  };
});
