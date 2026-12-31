<template>
  <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
    <div v-if="loading" class="p-12 text-center bg-white rounded-2xl border border-slate-200 text-xs font-bold text-slate-500">
      {{ ui.tx('Loading official quotation...', 'កំពុងផ្ទុកសម្រង់តម្លៃផ្លូវការ...') }}
    </div>

    <div v-else-if="!quotation" class="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-4">
      <h1 class="text-xl font-black text-[#0B2A4A]">{{ ui.tx('Quotation Not Found', 'រកមិនឃើញសម្រង់តម្លៃ') }}</h1>
      <RouterLink to="/account" class="inline-flex px-5 py-2.5 rounded-xl bg-[#0B2A4A] text-white text-xs font-extrabold">
        {{ ui.tx('Back to My Account', 'ត្រឡប់ទៅគណនីខ្ញុំ') }}
      </RouterLink>
    </div>

    <template v-else>
      <div class="p-5 rounded-2xl bg-[#0B2A4A] text-white flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <RouterLink to="/account" class="text-[11px] font-bold text-cyan-300 hover:underline">
            ← {{ ui.tx('Back to Quotations', 'ត្រឡប់ទៅសម្រង់តម្លៃ') }}
          </RouterLink>
          <h1 class="text-xl font-black mt-1">{{ quotation.id }}</h1>
          <p class="text-xs text-slate-300">
            Status: <strong>{{ translateQuotationStatus(quotation.status, ui.language) }}</strong>
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <label
            v-if="auth.isStaff"
            class="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 text-xs font-bold cursor-pointer"
          >
            <input v-model="includeVat" type="checkbox" class="rounded accent-cyan-400" />
            <span>VAT 10%</span>
          </label>
          <span
            v-else
            class="inline-flex items-center px-3 py-2 rounded-xl text-xs font-bold border"
            :class="
              includeVat
                ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                : quotation?.vatRequestStatus === 'requested'
                  ? 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                  : 'bg-white/10 border-white/15 text-slate-200'
            "
          >
            {{
              includeVat
                ? 'VAT 10%'
                : quotation?.vatRequestStatus === 'requested'
                  ? ui.tx('VAT Requested', 'បានស្នើសុំ VAT')
                  : ui.tx('No VAT (0%)', 'មិនមាន VAT (0%)')
            }}
          </span>
          <button
            type="button"
            class="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            @click="toggleAddressEditor"
          >
            <MapPin class="w-3.5 h-3.5 text-cyan-400" />
            <span>{{ ui.tx('Edit Company Address', 'កែអាសយដ្ឋានក្រុមហ៊ុន') }}</span>
          </button>
          <button
            type="button"
            :disabled="exportingPdf"
            class="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-[0_4px_14px_rgba(14,165,233,0.35)] cursor-pointer disabled:opacity-60"
            @click="savePdfFile"
          >
            <Download class="w-4 h-4" />
            {{ exportingPdf ? ui.tx('Saving...', 'កំពុងរក្សាទុក...') : ui.tx('Save PDF', 'រក្សាទុក PDF') }}
          </button>
          <button
            type="button"
            :disabled="printing"
            class="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            @click="printSheet"
          >
            <Printer class="w-4 h-4" />
            {{ ui.tx('Print', 'បោះពុម្ព') }}
          </button>
        </div>
      </div>

      <div
        v-if="editingAddress"
        class="p-4 rounded-2xl bg-[#0D2E52] text-white border border-slate-700 space-y-2 print:hidden"
      >
        <div class="flex items-center justify-between gap-2">
          <label for="detail-company-address" class="text-xs font-extrabold text-cyan-300">
            PLANEC CO., LTD — {{ ui.tx('Company Address on Official Quotation & PDF', 'អាសយដ្ឋានក្រុមហ៊ុនលើសម្រង់តម្លៃផ្លូវការ') }}
          </label>
          <button
            type="button"
            class="text-[11px] font-bold text-slate-300 hover:text-cyan-300 underline cursor-pointer"
            @click="resetAddress"
          >
            {{ ui.tx('Reset Default', 'ប្រើអាសយដ្ឋានដើម') }}
          </button>
        </div>
        <div class="flex flex-col sm:flex-row gap-2">
          <input
            id="detail-company-address"
            v-model="companyAddressDraft"
            type="text"
            class="flex-1 px-3 py-2 rounded-lg bg-[#071628] border border-slate-600 text-xs text-white focus:outline-none focus:border-cyan-400"
            @keydown.enter.prevent="saveAddress"
          />
          <button
            type="button"
            class="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-white text-xs font-extrabold cursor-pointer shrink-0"
            @click="saveAddress"
          >
            {{ ui.tx('Save Address', 'រក្សាទុកអាសយដ្ឋាន') }}
          </button>
        </div>
      </div>

      <CustomerVatRequestCard
        v-if="!auth.isStaff"
        :quotation="quotation"
        class="print:hidden"
        @updated="(q) => (quotation = q)"
      />

      <div class="official-quotation-paper bg-white rounded-2xl border border-slate-200 shadow-lg p-6 sm:p-10">
        <OfficialQuotationSheet
          :quotation="quotation"
          :include-vat="includeVat"
          :company-address="companyQuotationAddress"
        />
      </div>
    </template>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { Download, MapPin, Printer } from 'lucide-vue-next';
import OfficialQuotationSheet from '../components/OfficialQuotationSheet.vue';
import CustomerVatRequestCard from '../components/CustomerVatRequestCard.vue';
import { isBackendOfflineError, quotationApi } from '../services/api.js';
import { normalizeQuotation } from '../utils/normalizers.js';
import { findStoredQuotation } from '../utils/quotationOrders.js';
import { useCartStore } from '../stores/cart.js';
import { useCatalogStore } from '../stores/catalog.js';
import { useUiStore } from '../stores/ui.js';
import { useAuthStore } from '../stores/auth.js';
import { translateQuotationStatus } from '../utils/i18n.js';
import {
  companyQuotationAddress,
  resetCompanyQuotationAddress,
  saveCompanyQuotationAddress,
} from '../utils/companySettings.js';
import { downloadQuotationPdf, printQuotationDocument } from '../utils/quotationPdfExport.js';

const route = useRoute();
const cart = useCartStore();
const catalog = useCatalogStore();
const ui = useUiStore();
const auth = useAuthStore();

const quotation = ref(null);
const loading = ref(true);
const includeVat = ref(false);
const exportingPdf = ref(false);
const printing = ref(false);
const editingAddress = ref(false);
const companyAddressDraft = ref(companyQuotationAddress.value);

watch(
  quotation,
  (q) => {
    includeVat.value = Boolean(q?.includeVat ?? Number(q?.vatAmount || 0) > 0);
  },
  { immediate: true, deep: true }
);

function getSaleRepName() {
  if (auth.user && auth.isStaff) return String(auth.user.name || 'Sona').split('.')[0];
  return 'Sona';
}

function toggleAddressEditor() {
  editingAddress.value = !editingAddress.value;
  if (editingAddress.value) companyAddressDraft.value = companyQuotationAddress.value;
}

function saveAddress() {
  companyAddressDraft.value = saveCompanyQuotationAddress(companyAddressDraft.value);
  editingAddress.value = false;
  ui.showToast(ui.tx('Company quotation address updated!', 'បានធ្វើបច្ចុប្បន្នភាពអាសយដ្ឋានក្រុមហ៊ុន!'));
}

function resetAddress() {
  companyAddressDraft.value = resetCompanyQuotationAddress();
  ui.showToast(ui.tx('Company address restored to PLANEC default.', 'បានស្ដារអាសយដ្ឋានក្រុមហ៊ុនដើម PLANEC។'));
}

async function loadQuotation() {
  loading.value = true;
  const id = String(route.params.id || '');
  try {
    const isOnline = catalog.backendOnline === null ? await catalog.ensureBackendChecked() : catalog.backendOnline;
    if (isOnline) {
      try {
        const res = await quotationApi.get(id);
        quotation.value = normalizeQuotation(res?.quotation || res?.data || res);
        if (quotation.value) return;
      } catch (err) {
        if (isBackendOfflineError(err)) catalog.backendOnline = false;
      }
    }
    quotation.value = findStoredQuotation(id, cart.lastQuotation);
  } finally {
    loading.value = false;
  }
}

watch(() => route.params.id, loadQuotation);
onMounted(loadQuotation);

async function savePdfFile() {
  if (!quotation.value || exportingPdf.value) return;
  exportingPdf.value = true;
  try {
    const res = await downloadQuotationPdf(quotation.value, {
      includeVat: includeVat.value,
      companyAddress: companyQuotationAddress.value,
      saleRepName: getSaleRepName(),
    });
    if (res.ok) ui.showToast(ui.tx(`Saved ${res.filename}`, `បានរក្សាទុក ${res.filename}`));
  } finally {
    exportingPdf.value = false;
  }
}

async function printSheet() {
  if (!quotation.value || printing.value) return;
  printing.value = true;
  try {
    await printQuotationDocument(quotation.value, {
      includeVat: includeVat.value,
      companyAddress: companyQuotationAddress.value,
      saleRepName: getSaleRepName(),
    });
  } finally {
    printing.value = false;
  }
}
</script>
