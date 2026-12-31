<template>
  <div
    v-if="ui.activePdfQuotation"
    class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 backdrop-blur-xs"
    role="dialog"
    aria-modal="true"
    aria-label="Official Quotation Document"
    @click.self="ui.closePdfQuotation()"
  >
    <div class="w-full max-w-[920px] max-h-[92vh] bg-[#0B2A4A] rounded-2xl border border-slate-700 shadow-2xl flex flex-col overflow-hidden">
      <!-- Top Action Bar -->
      <div class="px-5 py-3 bg-[#09203A] border-b border-slate-800 flex flex-wrap lg:flex-nowrap items-center justify-between gap-2.5 print:hidden">
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0284c7] to-[#06b6d4] text-white flex items-center justify-center shrink-0">
            <FileText class="w-5 h-5" />
          </div>
          <div class="min-w-0">
            <h2 class="text-sm font-extrabold text-white truncate">
              Quotation Document: {{ ui.activePdfQuotation.id }}
            </h2>
            <p class="text-[11px] text-slate-300 truncate">Doc. Ref.: PLANEC-S-F-Q1 · Rev 0.3</p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <label
            v-if="auth.isStaff"
            data-testid="pdf-modal-vat-checkbox-label"
            class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 text-xs font-semibold text-slate-200 cursor-pointer whitespace-nowrap"
          >
            <input v-model="includeVat" type="checkbox" class="rounded accent-cyan-400" />
            <span>VAT 10%</span>
          </label>
          <span
            v-else
            data-testid="pdf-modal-vat-badge"
            class="inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-bold border whitespace-nowrap"
            :class="
              includeVat
                ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                : ui.activePdfQuotation?.vatRequestStatus === 'requested'
                  ? 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                  : 'bg-slate-800/80 border-slate-700 text-slate-300'
            "
          >
            {{
              includeVat
                ? 'VAT 10%'
                : ui.activePdfQuotation?.vatRequestStatus === 'requested'
                  ? ui.tx('VAT Requested', 'បានស្នើសុំ VAT')
                  : ui.tx('No VAT (0%)', 'មិនមាន VAT (0%)')
            }}
          </span>

          <button
            type="button"
            data-testid="quotation-edit-company-address-btn"
            class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600/80 text-slate-100 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
            @click="toggleAddressEditor"
          >
            <MapPin class="w-3.5 h-3.5 text-cyan-400" />
            <span>{{ editingAddress ? ui.tx('Close Editor', 'បិទការកែសម្រួល') : ui.tx('Edit Company Address', 'កែអាសយដ្ឋានក្រុមហ៊ុន') }}</span>
          </button>

          <button
            type="button"
            data-testid="quotation-save-pdf-btn"
            :disabled="exportingPdf"
            class="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-60 whitespace-nowrap"
            @click="savePdfFile"
          >
            <Download class="w-3.5 h-3.5" />
            <span>{{ exportingPdf ? ui.tx('Saving...', 'កំពុងរក្សាទុក...') : ui.tx('Save PDF', 'រក្សាទុក PDF') }}</span>
          </button>

          <button
            type="button"
            data-testid="quotation-print-btn"
            :disabled="printing"
            class="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-60 whitespace-nowrap"
            @click="printSheet"
          >
            <Printer class="w-3.5 h-3.5" />
            <span>{{ ui.tx('Print', 'បោះពុម្ព') }}</span>
          </button>

          <button
            type="button"
            aria-label="Close quotation preview"
            class="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white transition cursor-pointer"
            @click="ui.closePdfQuotation()"
          >
            <X class="w-4 h-4" />
          </button>
        </div>
      </div>

      <!-- Collapsible Inline Company Address Editor -->
      <div
        v-if="editingAddress"
        data-testid="company-address-editor-panel"
        class="px-5 py-3.5 bg-[#0D2E52] border-b border-slate-700/80 space-y-2.5 print:hidden"
      >
        <div class="flex items-center justify-between gap-2">
          <label for="modal-company-address-input" class="text-xs font-extrabold text-cyan-300">
            PLANEC CO., LTD — {{ ui.tx('Company Address on Official Quotation & PDF', 'អាសយដ្ឋានក្រុមហ៊ុនលើសម្រង់តម្លៃផ្លូវការ') }}
          </label>
          <button
            type="button"
            data-testid="company-address-reset-btn"
            class="text-[11px] font-bold text-slate-300 hover:text-cyan-300 underline cursor-pointer"
            @click="resetAddress"
          >
            {{ ui.tx('Reset to PLANEC Default', 'ប្រើអាសយដ្ឋានដើម PLANEC') }}
          </button>
        </div>
        <div class="flex flex-col sm:flex-row gap-2">
          <input
            id="modal-company-address-input"
            v-model="companyAddressDraft"
            data-testid="company-address-input"
            type="text"
            placeholder="#B28, Chamkadong, Sangkat Dangkao, Khan Dangkao, Phnom Penh, Cambodia"
            class="flex-1 px-3 py-2 rounded-lg bg-[#071628] border border-slate-600 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
            @keydown.enter.prevent="saveAddress"
          />
          <button
            type="button"
            data-testid="company-address-save-btn"
            class="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-white text-xs font-extrabold transition cursor-pointer shrink-0"
            @click="saveAddress"
          >
            {{ ui.tx('Save Address', 'រក្សាទុកអាសយដ្ឋាន') }}
          </button>
        </div>
      </div>

      <!-- Crisp White Official Paper Container -->
      <div class="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-900/60 space-y-4">
        <div v-if="!auth.isStaff" class="mx-auto max-w-[820px] print:hidden">
          <CustomerVatRequestCard
            :quotation="ui.activePdfQuotation"
            compact
            @updated="onModalQuotationUpdated"
          />
        </div>
        <div class="official-quotation-paper bg-white rounded-xl border border-slate-200 shadow-lg p-5 sm:p-8 mx-auto max-w-[820px]">
          <OfficialQuotationSheet
            :quotation="ui.activePdfQuotation"
            :include-vat="includeVat"
            :company-address="companyQuotationAddress"
          />
        </div>
      </div>

      <!-- Footer -->
      <div class="px-5 py-3 bg-[#09203A] border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300 print:hidden">
        <span>
          {{ ui.tx('Assistance needed? Reach sales directly via', 'ត្រូវការជំនួយ? ទាក់ទងផ្នែកលក់ផ្ទាល់តាម') }}
          <TelegramContactLink
            class="text-sky-400 hover:underline font-semibold ml-1 cursor-pointer inline"
          >
            Telegram
          </TelegramContactLink>
        </span>
        <div class="flex items-center gap-2">
          <TelegramContactLink
            class="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-white font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <Send class="w-3.5 h-3.5" />
            Telegram
          </TelegramContactLink>
          <button
            type="button"
            class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold transition cursor-pointer"
            @click="ui.closePdfQuotation()"
          >
            {{ ui.tx('Close', 'បិទ') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import { Download, FileText, MapPin, Printer, Send, X } from 'lucide-vue-next';
import { useUiStore } from '../stores/ui.js';
import { useAuthStore } from '../stores/auth.js';
import {
  companyQuotationAddress,
  resetCompanyQuotationAddress,
  saveCompanyQuotationAddress,
} from '../utils/companySettings.js';
import { downloadQuotationPdf, printQuotationDocument } from '../utils/quotationPdfExport.js';
import OfficialQuotationSheet from './OfficialQuotationSheet.vue';
import CustomerVatRequestCard from './CustomerVatRequestCard.vue';
import TelegramContactLink from './TelegramContactLink.vue';

const ui = useUiStore();
const auth = useAuthStore();
const includeVat = ref(false);
const exportingPdf = ref(false);
const printing = ref(false);
const editingAddress = ref(false);
const companyAddressDraft = ref(companyQuotationAddress.value);

watch(
  () => ui.activePdfQuotation,
  (q) => {
    includeVat.value = Boolean(q?.includeVat ?? Number(q?.vatAmount || 0) > 0);
  },
  { immediate: true, deep: true }
);

function onModalQuotationUpdated(updated) {
  if (updated) {
    ui.activePdfQuotation = updated;
    includeVat.value = Boolean(updated.includeVat ?? Number(updated.vatAmount || 0) > 0);
  }
}

function getSaleRepName() {
  if (auth.user && auth.isStaff) return String(auth.user.name || 'Sona').split('.')[0];
  return 'Sona';
}

function toggleAddressEditor() {
  editingAddress.value = !editingAddress.value;
  if (editingAddress.value) {
    companyAddressDraft.value = companyQuotationAddress.value;
  }
}

function saveAddress() {
  const saved = saveCompanyQuotationAddress(companyAddressDraft.value);
  companyAddressDraft.value = saved;
  editingAddress.value = false;
  ui.showToast(ui.tx('Company quotation address updated!', 'បានធ្វើបច្ចុប្បន្នភាពអាសយដ្ឋានក្រុមហ៊ុន!'));
}

function resetAddress() {
  const restored = resetCompanyQuotationAddress();
  companyAddressDraft.value = restored;
  ui.showToast(ui.tx('Company address restored to PLANEC default.', 'បានស្ដារអាសយដ្ឋានក្រុមហ៊ុនដើម PLANEC។'));
}

async function savePdfFile() {
  if (!ui.activePdfQuotation || exportingPdf.value) return;
  exportingPdf.value = true;
  try {
    const res = await downloadQuotationPdf(ui.activePdfQuotation, {
      includeVat: includeVat.value,
      companyAddress: companyQuotationAddress.value,
      saleRepName: getSaleRepName(),
    });
    if (res.ok) {
      ui.showToast(ui.tx(`Saved ${res.filename}`, `បានរក្សាទុក ${res.filename}`));
    } else {
      ui.showToast(res.error || 'Could not save PDF.', 'error');
    }
  } finally {
    exportingPdf.value = false;
  }
}

async function printSheet() {
  if (!ui.activePdfQuotation || printing.value) return;
  printing.value = true;
  try {
    const res = await printQuotationDocument(ui.activePdfQuotation, {
      includeVat: includeVat.value,
      companyAddress: companyQuotationAddress.value,
      saleRepName: getSaleRepName(),
    });
    if (!res.ok) {
      ui.showToast(res.error || 'Unable to print. Try Save PDF.', 'error');
    }
  } finally {
    printing.value = false;
  }
}
</script>
