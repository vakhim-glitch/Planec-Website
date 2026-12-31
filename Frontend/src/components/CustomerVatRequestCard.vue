<template>
  <div
    v-if="quotation"
    data-testid="customer-vat-request-card"
    class="rounded-xl border transition"
    :class="[
      compact ? 'p-3.5 space-y-2.5' : 'p-4 space-y-3',
      ui.darkMode
        ? 'bg-[#0D2138] border-slate-700/80 text-slate-100'
        : 'bg-white border-slate-200 text-slate-900',
    ]"
  >
    <!-- Status Header -->
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2 min-w-0">
        <span
          class="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
          :class="
            hasVat
              ? 'bg-emerald-500/15 text-emerald-500'
              : isRequested
                ? 'bg-amber-500/15 text-amber-500'
                : 'bg-sky-500/15 text-sky-500'
          "
        >
          <Receipt class="w-4 h-4" />
        </span>
        <div class="min-w-0">
          <div class="text-xs font-extrabold truncate">
            <template v-if="hasVat">
              {{ ui.tx('VAT (10%) Included', 'រួមបញ្ចូលពន្ធ VAT (10%)') }}
            </template>
            <template v-else-if="isRequested">
              {{ ui.tx('VAT (10%) Requested — Pending Admin/Staff', 'បានស្នើសុំ VAT (10%) — កំពុងរង់ចាំ Admin/បុគ្គលិក') }}
            </template>
            <template v-else>
              {{ ui.tx('Need Official VAT (10%)?', 'ត្រូវការពន្ធ VAT (10%) ផ្លូវការ?') }}
            </template>
          </div>
          <p class="text-[11px]" :class="ui.darkMode ? 'text-slate-400' : 'text-slate-500'">
            <template v-if="hasVat">
              {{
                ui.tx(
                  `VAT (10%): ${formatUSD(quotation.vatAmount)} · Managed by PLANEC Admin/Staff`,
                  `ពន្ធ VAT (10%)៖ ${formatUSD(quotation.vatAmount)} · គ្រប់គ្រងដោយ Admin/បុគ្គលិក PLANEC`
                )
              }}
            </template>
            <template v-else-if="isRequested">
              {{
                ui.tx(
                  'Your VAT request was sent to our Admin & Staff via Telegram. They will apply VAT 10% and contact you shortly.',
                  'សំណើ VAT របស់អ្នកត្រូវបានផ្ញើទៅ Admin និងបុគ្គលិកតាម Telegram ហើយ។ ពួកគេនឹងបញ្ចូល VAT 10% និងទាក់ទងអ្នកឆាប់ៗ។'
                )
              }}
            </template>
            <template v-else>
              {{
                ui.tx(
                  'VAT (10%) is managed by PLANEC Admin/Staff. Request VAT below to notify our team via Telegram.',
                  'ពន្ធ VAT (10%) គ្រប់គ្រងដោយ Admin/បុគ្គលិក PLANEC។ សូមស្នើសុំខាងក្រោមដើម្បីជូនដំណឹងតាម Telegram។'
                )
              }}
            </template>
          </p>
        </div>
      </div>

      <span
        data-testid="vat-status-pill"
        class="px-2.5 py-1 rounded-full text-[10.5px] font-extrabold border whitespace-nowrap"
        :class="
          hasVat
            ? ui.darkMode
              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            : isRequested
              ? ui.darkMode
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                : 'bg-amber-50 text-amber-800 border-amber-300'
              : ui.darkMode
                ? 'bg-slate-800 text-slate-300 border-slate-700'
                : 'bg-slate-100 text-slate-700 border-slate-200'
        "
      >
        {{
          hasVat
            ? 'VAT 10%'
            : isRequested
              ? ui.tx('VAT Requested', 'បានស្នើសុំ VAT')
              : ui.tx('No VAT (0%)', 'មិនមាន VAT (0%)')
        }}
      </span>
    </div>

    <!-- Submitted TIN / Note Info (when requested) -->
    <div
      v-if="isRequested && (quotation.vatTin || quotation.vatRequestNote)"
      class="px-3 py-2 rounded-lg text-[11px] space-y-0.5 border"
      :class="ui.darkMode ? 'bg-[#091526] border-slate-700/80 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'"
    >
      <div v-if="quotation.vatTin">
        <strong>{{ ui.tx('VAT TIN:', 'លេខអត្តសញ្ញាណកម្មសារពើពន្ធ (TIN)៖') }}</strong>
        <span class="font-mono ml-1">{{ quotation.vatTin }}</span>
      </div>
      <div v-if="quotation.vatRequestNote">
        <strong>{{ ui.tx('Note:', 'កំណត់ចំណាំ៖') }}</strong>
        <span class="ml-1">{{ quotation.vatRequestNote }}</span>
      </div>
    </div>

    <!-- Customer Request Form / Trigger (only when VAT not yet applied and not requested, and non-staff) -->
    <div v-if="!auth.isStaff && !hasVat && !isRequested" class="space-y-2">
      <div v-if="showDetailsForm" class="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <input
          v-model="vatTin"
          type="text"
          data-testid="vat-request-tin-input"
          :aria-label="ui.tx('Company Tax ID / VAT TIN (optional)', 'លេខអត្តសញ្ញាណកម្មសារពើពន្ធ (ស្រេចចិត្ត)')"
          :placeholder="ui.tx('Company VAT TIN (optional)', 'លេខ VAT TIN ក្រុមហ៊ុន (ស្រេចចិត្ត)')"
          class="w-full px-3 py-2 text-xs rounded-lg border focus:outline-none focus:ring-2 focus:ring-sky-500/40"
          :class="
            ui.darkMode
              ? 'bg-[#091526] border-slate-700 text-slate-100 placeholder-slate-500'
              : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
          "
        />
        <input
          v-model="vatNote"
          type="text"
          data-testid="vat-request-note-input"
          :aria-label="ui.tx('VAT invoice note (optional)', 'កំណត់ចំណាំ VAT (ស្រេចចិត្ត)')"
          :placeholder="ui.tx('Note for Admin/Staff (optional)', 'កំណត់ចំណាំជូន Admin/បុគ្គលិក (ស្រេចចិត្ត)')"
          class="w-full px-3 py-2 text-xs rounded-lg border focus:outline-none focus:ring-2 focus:ring-sky-500/40"
          :class="
            ui.darkMode
              ? 'bg-[#091526] border-slate-700 text-slate-100 placeholder-slate-500'
              : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
          "
        />
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          class="text-[11px] font-bold underline cursor-pointer"
          :class="ui.darkMode ? 'text-cyan-300 hover:text-cyan-200' : 'text-sky-700 hover:text-sky-600'"
          @click="showDetailsForm = !showDetailsForm"
        >
          {{
            showDetailsForm
              ? ui.tx('Hide TIN / Note', 'លាក់លេខ TIN / កំណត់ចំណាំ')
              : ui.tx('+ Add Company VAT TIN / Note', '+ បន្ថែមលេខ VAT TIN / កំណត់ចំណាំ')
          }}
        </button>

        <button
          type="button"
          data-testid="request-vat-btn"
          :disabled="submitting"
          class="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-xs transition cursor-pointer disabled:opacity-60"
          @click="submitVatRequest"
        >
          <Send class="w-3.5 h-3.5" />
          <span>
            {{
              submitting
                ? ui.tx('Sending VAT Request...', 'កំពុងផ្ញើសំណើ VAT...')
                : ui.tx('Request VAT (10%) from Admin/Staff', 'ស្នើសុំ VAT (10%) ពី Admin/បុគ្គលិក')
            }}
          </span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { Receipt, Send } from 'lucide-vue-next';
import { useAuthStore } from '../stores/auth.js';
import { useCartStore } from '../stores/cart.js';
import { useUiStore } from '../stores/ui.js';
import { formatUSD } from '../utils/quotation.js';

const props = defineProps({
  quotation: { type: Object, default: null },
  compact: { type: Boolean, default: false },
});

const emit = defineEmits(['updated']);

const auth = useAuthStore();
const cart = useCartStore();
const ui = useUiStore();

const showDetailsForm = ref(false);
const vatTin = ref('');
const vatNote = ref('');
const submitting = ref(false);

const hasVat = computed(() =>
  Boolean(props.quotation?.includeVat ?? Number(props.quotation?.vatAmount || 0) > 0)
);

const isRequested = computed(() => props.quotation?.vatRequestStatus === 'requested');

async function submitVatRequest() {
  if (!props.quotation || submitting.value) return;
  submitting.value = true;
  try {
    const res = await cart.requestQuotationVat(props.quotation, {
      vatTin: vatTin.value.trim(),
      note: vatNote.value.trim(),
    });
    if (res.ok && res.quotation) {
      emit('updated', res.quotation);
      showDetailsForm.value = false;
      ui.showToast(
        ui.tx(
          `VAT (10%) request for ${res.quotation.id} sent to PLANEC Admin & Staff via Telegram!`,
          `សំណើ VAT (10%) សម្រាប់ ${res.quotation.id} ត្រូវបានផ្ញើទៅ Admin និងបុគ្គលិក PLANEC តាម Telegram ហើយ!`
        )
      );
    } else {
      ui.showToast(res.error || 'Could not submit VAT request.', 'error');
    }
  } finally {
    submitting.value = false;
  }
}
</script>
