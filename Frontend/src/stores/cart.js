import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { isBackendOfflineError, quotationApi } from '../services/api.js';
import { useAuthStore } from './auth.js';
import { useCatalogStore } from './catalog.js';
import { getEffectiveUnitPrice, isPricePending } from '../utils/pricing.js';
import {
  calculateTotals,
  computeOfficialQuotationSummary,
  generateQuotationId,
  validateMOQ,
} from '../utils/quotation.js';
import { normalizeQuotation } from '../utils/normalizers.js';
import {
  applyCustomerVatRequest,
  prependStoredQuotation,
  resolveUserVatEnabled,
  updateStoredQuotation,
} from '../utils/quotationOrders.js';
import { buildCheckoutIdempotencyKey, recordLocalTelegramNotification } from '../utils/telegramAdmin.js';
import { ensureActivityResetApplied } from '../utils/dispatchNotifications.js';
import { useNotificationsStore } from './notifications.js';

const CART_STORAGE_KEY = 'planec_vue_cart_v1';
const LAST_QUOTE_KEY = 'planec_last_quotation_v1';

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function loadLastQuotation() {
  try {
    ensureActivityResetApplied();
    const raw = localStorage.getItem(LAST_QUOTE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const useCartStore = defineStore('cart', () => {
  const items = ref(loadCart());
  const submitting = ref(false);
  const lastQuotation = ref(loadLastQuotation());
  const checkoutNonce = ref(Date.now().toString(36));

  function persist() {
    checkoutNonce.value = Date.now().toString(36);
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items.value));
  }

  function persistLastQuotation(q) {
    lastQuotation.value = q;
    if (q) {
      localStorage.setItem(LAST_QUOTE_KEY, JSON.stringify(q));
    } else {
      localStorage.removeItem(LAST_QUOTE_KEY);
    }
  }

  const pricedItems = computed(() => {
    const auth = useAuthStore();
    return items.value.map((item) => {
      const pending = isPricePending(item);
      const unitPrice = pending
        ? 0
        : getEffectiveUnitPrice(
            { listPrice: item.listPrice, resellerPrice: item.resellerPrice },
            auth.user,
            auth.isAuthenticated
          );
      return {
        ...item,
        pricePending: pending,
        unitPrice,
        lineTotal: Math.round(unitPrice * item.qty * 100) / 100,
      };
    });
  });

  const hasPendingPriceItems = computed(() => pricedItems.value.some((item) => item.pricePending));

  const itemCount = computed(() =>
    items.value.reduce((sum, item) => sum + Number(item.qty || 0), 0)
  );

  const totals = computed(() => calculateTotals(pricedItems.value, 0));

  const userVatEnabled = computed(() => {
    const auth = useAuthStore();
    return resolveUserVatEnabled(auth.user);
  });

  function addItem(product, qty = 1) {
    const moq = Math.max(1, Number(product.moq || 1));
    const pending = isPricePending(product);
    const existing = items.value.find((i) => i.partNumber === product.partNumber);
    if (existing) {
      existing.qty = validateMOQ(existing.qty + Math.max(moq, Number(qty || moq)), moq);
      existing.pricePending = pending;
    } else {
      items.value.push({
        partNumber: product.partNumber,
        description: product.description,
        brand: product.brand,
        unit: product.unit || 'pcs',
        moq,
        listPrice: pending ? 0 : Number(product.listPrice ?? product.list_price ?? 0),
        resellerPrice: pending ? 0 : Number(product.resellerPrice ?? product.reseller_price ?? product.listPrice ?? 0),
        pricePending: pending,
        availability: product.availability || (pending ? 'Wait for Update' : 'In Stock (Phnom Penh)'),
        image: product.image || '/assets/catalog/cabling.jpg',
        qty: validateMOQ(qty, moq),
      });
    }
    persist();
  }

  function updateQty(partNumber, nextQty) {
    const item = items.value.find((i) => i.partNumber === partNumber);
    if (!item) return;
    if (nextQty <= 0) {
      removeItem(partNumber);
      return;
    }
    item.qty = validateMOQ(nextQty, item.moq || 1);
    persist();
  }

  function removeItem(partNumber) {
    items.value = items.value.filter((i) => i.partNumber !== partNumber);
    persist();
  }

  function clear() {
    items.value = [];
    persist();
  }

  function buildLocalQuotation(customerInfo, auth, includeVat = false) {
    const summary = computeOfficialQuotationSummary(totals.value.subtotal, 0, Boolean(includeVat));
    const quote = normalizeQuotation({
      dbId: Date.now(),
      id: generateQuotationId(Math.floor(100 + Math.random() * 899)),
      user_id: auth.user?.id || 'guest',
      customer_name: customerInfo.customerName,
      company_name: customerInfo.company || (auth.isReseller ? 'Re-seller' : 'End User'),
      phone: customerInfo.phone || customerInfo.telegram,
      telegram_contact: customerInfo.telegram || customerInfo.phone,
      email: customerInfo.email,
      address: customerInfo.address || 'Phnom Penh, Cambodia',
      notes: customerInfo.notes || '',
      status: 'Pending',
      payment_status: 'Unpaid',
      subtotal: summary.subtotal,
      discount: 0,
      vat_amount: summary.vatAmount,
      include_vat: Boolean(includeVat),
      vat_request_status: includeVat ? 'approved' : 'none',
      total: summary.grandTotal,
      telegram_sent: false,
      dateStr: new Date().toISOString(),
      createdAt: Date.now(),
      items: pricedItems.value.map((i) => ({
        part_number: i.partNumber,
        description: i.description,
        brand: i.brand,
        unit: i.unit,
        qty: i.qty,
        unit_price: i.unitPrice,
        line_total: i.lineTotal,
        price_pending: Boolean(i.pricePending),
      })),
    });
    if (Number.isFinite(Number(customerInfo.deliveryLat)) && Number.isFinite(Number(customerInfo.deliveryLng))) {
      quote.deliveryLat = Number(customerInfo.deliveryLat);
      quote.deliveryLng = Number(customerInfo.deliveryLng);
      quote.deliveryMapUrl = customerInfo.deliveryMapUrl || '';
    }
    quote.offlinePreview = true;
    return quote;
  }

  async function dispatchOrderToTelegramGroup(quote, auth) {
    const fallback = {
      ok: false,
      delivered: false,
      status: 'failed',
      reason: 'network_error',
      telegramMessageId: '',
      chatIdMasked: '',
      detail: 'Unable to reach PLANEC Telegram dispatch endpoint.',
    };
    if (typeof fetch !== 'function' || !quote) {
      return fallback;
    }
    try {
      const response = await fetch('/api/telegram/send-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          id: quote.id,
          accountType: auth?.isReseller ? 'Reseller (Partner Account)' : 'End User (Standard Customer)',
          customerName: quote.customerName,
          company: quote.company,
          phone: quote.phone,
          telegram: quote.telegram || quote.phone,
          email: quote.email,
          address: quote.address,
          notes: quote.notes,
          deliveryLat: quote.deliveryLat,
          deliveryLng: quote.deliveryLng,
          subtotal: quote.subtotal,
          vatAmount: quote.vatAmount,
          total: quote.total,
          status: quote.status || 'Pending',
          dateStr: quote.dateStr || new Date().toISOString(),
          items: Array.isArray(quote.items)
            ? quote.items.map((i) => ({
                partNumber: i.partNumber,
                description: i.description,
                brand: i.brand,
                unit: i.unit,
                qty: i.qty,
                unitPrice: i.unitPrice,
                lineTotal: i.lineTotal,
                pricePending: i.pricePending,
                imageUrl: i.imageUrl || i.image || i.image_url || undefined,
              }))
            : [],
        }),
      });
      const data = await response.json().catch(() => null);
      if (!data) return fallback;
      return {
        ok: Boolean(data.ok),
        delivered: Boolean(data.delivered),
        status: data.status || (data.delivered ? 'sent' : 'failed'),
        reason: data.reason || '',
        telegramMessageId: data.telegramMessageId || '',
        chatIdMasked: data.chatIdMasked || '',
        detail: data.detail || '',
      };
    } catch {
      return fallback;
    }
  }

  async function submitQuotation(customerInfo) {
    if (pricedItems.value.length === 0) {
      return { ok: false, error: 'Your quotation cart is empty.' };
    }
    if (submitting.value) {
      return { ok: false, error: 'Order submission is already in progress.' };
    }
    submitting.value = true;
    const auth = useAuthStore();
    const catalog = useCatalogStore();
    try {
      const idempotencyKey = buildCheckoutIdempotencyKey(pricedItems.value, customerInfo, checkoutNonce.value);
      const effectiveIncludeVat =
        typeof customerInfo.includeVat === 'boolean' && auth.isStaff
          ? customerInfo.includeVat
          : resolveUserVatEnabled(auth.user);
      const payload = {
        idempotency_key: idempotencyKey,
        customer_name: customerInfo.customerName,
        company_name: customerInfo.company || '',
        phone: customerInfo.phone || customerInfo.telegram,
        telegram_contact: customerInfo.telegram || customerInfo.phone,
        email: customerInfo.email,
        address: customerInfo.address || 'Phnom Penh, Cambodia',
        notes: customerInfo.notes || '',
        include_vat: effectiveIncludeVat,
        delivery_lat: Number.isFinite(Number(customerInfo.deliveryLat)) ? Number(customerInfo.deliveryLat) : undefined,
        delivery_lng: Number.isFinite(Number(customerInfo.deliveryLng)) ? Number(customerInfo.deliveryLng) : undefined,
        items: pricedItems.value.map((i) => ({
          part_number: i.partNumber,
          description: i.description,
          brand: i.brand,
          unit: i.unit,
          qty: i.qty,
          quantity: i.qty,
          unit_price: i.unitPrice,
          image_url: i.image || i.imageUrl || i.image_url || undefined,
        })),
      };

      const isOnline = await catalog.ensureBackendChecked({ force: true });
      if (isOnline) {
        try {
          const res = await quotationApi.submit(payload);
          const created = normalizeQuotation(res?.quotation || res?.data || res);
          if (created) {
            if (!created.userId || created.userId === 'guest') {
              created.userId = auth.user?.id ? String(auth.user.id) : 'guest';
            }
            if (created.deliveryLat === null && Number.isFinite(Number(customerInfo.deliveryLat))) {
              created.deliveryLat = Number(customerInfo.deliveryLat);
            }
            if (created.deliveryLng === null && Number.isFinite(Number(customerInfo.deliveryLng))) {
              created.deliveryLng = Number(customerInfo.deliveryLng);
            }
            if (!created.deliveryMapUrl && customerInfo.deliveryMapUrl) {
              created.deliveryMapUrl = customerInfo.deliveryMapUrl;
            }
            if (created.telegramSent) {
              created.telegramGroupDelivered = true;
              created.telegramGroupStatus = 'sent';
              created.telegramGroupDetail = 'Dispatched automatically to PLANEC sales staff.';
            } else {
              const tgResult = await dispatchOrderToTelegramGroup(created, auth);
              created.telegramSent = tgResult.delivered;
              created.telegramGroupDelivered = tgResult.delivered;
              created.telegramGroupStatus = tgResult.status;
              created.telegramGroupDetail = tgResult.detail;
              created.telegramMessageId = tgResult.telegramMessageId;
            }
          }
          catalog.markBackendOnline(true);
          persistLastQuotation(created);
          prependStoredQuotation(created);
          clear();
          try {
            const notifications = useNotificationsStore();
            await notifications.syncFromBackend({ isStaff: auth.isStaff, force: true });
          } catch {
            // Non-blocking notification sync
          }
          return { ok: true, quotation: created, telegramSent: Boolean(created?.telegramSent) };
        } catch (err) {
          if (!isBackendOfflineError(err)) {
            const firstValidation = err?.response?.data?.errors
              ? Object.values(err.response.data.errors).flat()[0]
              : null;
            return {
              ok: false,
              error: firstValidation || err?.response?.data?.message || 'Failed to submit quotation.',
            };
          }
          catalog.markBackendOnline(false);
        }
      }

      const localQuote = buildLocalQuotation(customerInfo, auth, effectiveIncludeVat);
      const tgResult = await dispatchOrderToTelegramGroup(localQuote, auth);
      localQuote.telegramSent = tgResult.delivered;
      localQuote.telegramGroupDelivered = tgResult.delivered;
      localQuote.telegramGroupStatus = tgResult.status;
      localQuote.telegramGroupDetail = tgResult.detail;
      localQuote.telegramMessageId = tgResult.telegramMessageId;

      persistLastQuotation(localQuote);
      prependStoredQuotation(localQuote);
      recordLocalTelegramNotification({
        orderNumber: localQuote.id,
        quotationId: localQuote.dbId,
        notificationType: 'quotation',
        customerType: auth.isReseller ? 'reseller' : 'nuser',
        customerName: localQuote.customerName,
        companyName: localQuote.company,
        total: localQuote.total,
        destinations: ['internal'],
        status: tgResult.delivered ? 'sent' : 'failed',
        telegramMessageId: tgResult.telegramMessageId || null,
        errorMessage: tgResult.delivered ? null : tgResult.detail,
        chatIdMasked: tgResult.chatIdMasked || null,
      });
      clear();
      return {
        ok: true,
        quotation: localQuote,
        telegramSent: tgResult.delivered,
        telegramGroup: tgResult,
      };
    } finally {
      submitting.value = false;
    }
  }

  async function dispatchVatRequestToTelegramGroup(quote, { vatTin = '', note = '' } = {}) {
    const fallback = {
      ok: false,
      delivered: false,
      status: 'failed',
      reason: 'network_error',
      detail: 'Unable to reach PLANEC Telegram VAT request endpoint.',
    };
    if (typeof fetch !== 'function' || !quote) return fallback;
    try {
      const response = await fetch('/api/telegram/send-vat-request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          id: quote.id,
          customerName: quote.customerName,
          company: quote.company,
          phone: quote.phone,
          telegram: quote.telegram || quote.phone,
          email: quote.email,
          vatTin,
          note,
          subtotal: quote.subtotal,
          discount: quote.discount,
          requestedAt: new Date().toISOString(),
        }),
      });
      const data = await response.json().catch(() => null);
      if (!data) return fallback;
      return {
        ok: Boolean(data.ok),
        delivered: Boolean(data.delivered),
        status: data.status || (data.delivered ? 'sent' : 'failed'),
        reason: data.reason || '',
        telegramMessageId: data.telegramMessageId || '',
        chatIdMasked: data.chatIdMasked || '',
        detail: data.detail || '',
      };
    } catch {
      return fallback;
    }
  }

  async function requestQuotationVat(quotation, { vatTin = '', note = '' } = {}) {
    if (!quotation) return { ok: false, error: 'Quotation not found.' };
    const updated = applyCustomerVatRequest(quotation, { vatTin, note });
    if (!updated) return { ok: false, error: 'Invalid quotation.' };

    const catalog = useCatalogStore();
    const notifications = useNotificationsStore();

    if (catalog.backendOnline !== false) {
      try {
        await quotationApi.requestVat(updated.dbId || updated.id, {
          vat_tin: updated.vatTin,
          note: updated.vatRequestNote,
        });
      } catch (err) {
        if (isBackendOfflineError(err)) catalog.backendOnline = false;
      }
    }

    const tgResult = await dispatchVatRequestToTelegramGroup(updated, {
      vatTin: updated.vatTin,
      note: updated.vatRequestNote,
    });

    const { quotation: persisted } = updateStoredQuotation(updated.id, updated);
    const finalQuote = persisted || updated;
    if (lastQuotation.value && String(lastQuotation.value.id) === String(finalQuote.id)) {
      persistLastQuotation(finalQuote);
    }

    notifications.notifyVatRequest(finalQuote, {
      vatTin: finalQuote.vatTin,
      note: finalQuote.vatRequestNote,
    });

    recordLocalTelegramNotification({
      orderNumber: finalQuote.id,
      quotationId: finalQuote.dbId,
      notificationType: 'vat_request',
      customerType: String(finalQuote.company || '').toLowerCase().includes('re-seller') ? 'reseller' : 'nuser',
      customerName: finalQuote.customerName,
      companyName: finalQuote.company,
      total: finalQuote.total,
      destinations: ['internal'],
      status: tgResult.delivered ? 'sent' : 'failed',
      telegramMessageId: tgResult.telegramMessageId || null,
      errorMessage: tgResult.delivered ? null : tgResult.detail,
      chatIdMasked: tgResult.chatIdMasked || null,
    });

    return {
      ok: true,
      quotation: finalQuote,
      telegram: tgResult,
    };
  }

  return {
    items,
    pricedItems,
    hasPendingPriceItems,
    itemCount,
    totals,
    userVatEnabled,
    submitting,
    lastQuotation,
    addItem,
    updateQty,
    removeItem,
    clear,
    submitQuotation,
    requestQuotationVat,
    persistLastQuotation,
  };
});
