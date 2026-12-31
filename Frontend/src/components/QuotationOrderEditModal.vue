<template>
  <div
    v-if="isOpen && quotation"
    class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4"
    role="dialog"
    aria-modal="true"
    aria-labelledby="edit-quotation-title"
    @click.self="$emit('close')"
  >
    <div
      class="w-full max-w-4xl max-h-[92vh] rounded-2xl border shadow-2xl flex flex-col overflow-hidden"
      :class="ui.darkMode ? 'bg-[#0F1E34] border-slate-700/80 text-slate-100' : 'bg-white border-slate-200 text-slate-900'"
    >
      <!-- Header -->
      <div
        class="px-5 py-4 border-b flex items-center justify-between gap-3"
        :class="ui.darkMode ? 'border-slate-700/80 bg-[#0B172A]' : 'border-slate-200 bg-slate-50'"
      >
        <div>
          <h3 id="edit-quotation-title" class="text-base font-extrabold">
            {{ ui.tx('Edit Quotation Order', 'កែសម្រួលសម្រង់តម្លៃ') }} — <span class="font-mono text-sky-500 dark:text-cyan-400">{{ quotation.id }}</span>
          </h3>
          <p class="text-xs" :class="ui.darkMode ? 'text-slate-400' : 'text-slate-500'">
            {{ ui.tx('Adjust unit prices, quantities, discounts, VAT 10%, and 6-stage status with automatic Telegram alert.', 'កែសម្រួលតម្លៃឯកតា ចំនួន ការបញ្ចុះតម្លៃ ពន្ធ VAT 10% និងស្ថានភាព ៦ ដំណាក់កាល ជាមួយការជូនដំណឹង Telegram ស្វ័យប្រវត្តិ។') }}
          </p>
        </div>
        <button
          type="button"
          aria-label="Close edit quotation modal"
          class="w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer"
          :class="ui.darkMode ? 'border-slate-700 hover:bg-slate-800 text-slate-300' : 'border-slate-200 hover:bg-slate-100 text-slate-600'"
          @click="$emit('close')"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Form Body -->
      <form class="flex-1 overflow-y-auto p-5 space-y-5" @submit.prevent="submitEdit">
        <!-- Customer & Stage Row -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label for="eq-customer" class="block text-[11px] font-bold mb-1 opacity-80">{{ ui.tx('Customer Name', 'ឈ្មោះអតិថិជន') }}</label>
            <input
              id="eq-customer"
              v-model="form.customerName"
              required
              class="w-full px-3 py-2 text-xs rounded-lg border focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              :class="inputCls"
            />
          </div>
          <div>
            <label for="eq-company" class="block text-[11px] font-bold mb-1 opacity-80">{{ ui.tx('Company / Account', 'ក្រុមហ៊ុន / គណនី') }}</label>
            <input
              id="eq-company"
              v-model="form.company"
              class="w-full px-3 py-2 text-xs rounded-lg border focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              :class="inputCls"
            />
          </div>
          <div>
            <label for="eq-telegram" class="block text-[11px] font-bold mb-1 opacity-80">{{ ui.tx('Telegram / Phone', 'Telegram / ទូរស័ព្ទ') }}</label>
            <input
              id="eq-telegram"
              v-model="form.telegram"
              class="w-full px-3 py-2 text-xs font-mono rounded-lg border focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              :class="inputCls"
            />
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label for="eq-status" class="block text-[11px] font-bold mb-1 opacity-80">{{ ui.tx('6-Stage Status', 'ស្ថានភាព ៦ ដំណាក់កាល') }}</label>
              <select
                id="eq-status"
                v-model="form.status"
                class="w-full px-2.5 py-2 text-xs font-bold rounded-lg border focus:outline-none"
                :class="inputCls"
              >
                <option v-for="st in ALL_QUOTATION_STATUSES" :key="st" :value="st">{{ translateQuotationStatus(st, ui.language) }}</option>
              </select>
            </div>
            <div>
              <label for="eq-payment" class="block text-[11px] font-bold mb-1 opacity-80">{{ ui.tx('Payment', 'ការទូទាត់') }}</label>
              <select
                id="eq-payment"
                v-model="form.paymentStatus"
                class="w-full px-2.5 py-2 text-xs font-bold rounded-lg border focus:outline-none"
                :class="inputCls"
              >
                <option value="Unpaid">{{ ui.tx('Unpaid', 'មិនទាន់ទូទាត់') }}</option>
                <option value="Paid">{{ ui.tx('Paid', 'បានទូទាត់') }}</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Editable Line Items Table -->
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <h4 class="text-xs font-extrabold uppercase tracking-wide opacity-80">{{ ui.tx('Line Items & Unit Pricing', 'បញ្ជីមុខទំនិញ និងតម្លៃឯកតា') }}</h4>
            <button
              type="button"
              class="px-2.5 py-1 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
              :class="ui.darkMode ? 'border-sky-500/40 text-sky-300 hover:bg-sky-500/15' : 'border-sky-300 text-sky-700 hover:bg-sky-50'"
              @click="addLineItem"
            >
              <Plus class="w-3.5 h-3.5" />
              <span>{{ ui.tx('Add Item', 'បន្ថែមមុខទំនិញ') }}</span>
            </button>
          </div>

          <div class="rounded-xl border overflow-x-auto" :class="ui.darkMode ? 'border-slate-700/80' : 'border-slate-200'">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr
                  class="text-[11px] font-extrabold uppercase border-b"
                  :class="ui.darkMode ? 'bg-[#0B172A] border-slate-700/80 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'"
                >
                  <th class="px-3 py-2.5 w-36">{{ ui.tx('Part #', 'លេខកូដ') }}</th>
                  <th class="px-3 py-2.5">{{ ui.tx('Description', 'ការពិពណ៌នា') }}</th>
                  <th class="px-3 py-2.5 w-20 text-center">{{ ui.tx('Qty', 'ចំនួន') }}</th>
                  <th class="px-3 py-2.5 w-28 text-right">{{ ui.tx('Unit Price ($)', 'តម្លៃឯកតា ($)') }}</th>
                  <th class="px-3 py-2.5 w-28 text-right">{{ ui.tx('Line Total', 'សរុបជួរ') }}</th>
                  <th class="px-2 py-2.5 w-10" />
                </tr>
              </thead>
              <tbody class="divide-y" :class="ui.darkMode ? 'divide-slate-700/70' : 'divide-slate-200'">
                <tr v-for="(item, idx) in form.items" :key="idx">
                  <td class="px-2.5 py-2">
                    <input
                      v-model="item.partNumber"
                      required
                      aria-label="Part Number"
                      class="w-full px-2 py-1.5 font-mono text-xs rounded-md border"
                      :class="inputCls"
                    />
                  </td>
                  <td class="px-2.5 py-2">
                    <input
                      v-model="item.description"
                      required
                      aria-label="Item Description"
                      class="w-full px-2 py-1.5 text-xs rounded-md border"
                      :class="inputCls"
                    />
                  </td>
                  <td class="px-2.5 py-2">
                    <input
                      v-model.number="item.qty"
                      type="number"
                      min="1"
                      step="1"
                      required
                      aria-label="Quantity"
                      class="w-full px-2 py-1.5 text-center font-bold text-xs rounded-md border"
                      :class="inputCls"
                    />
                  </td>
                  <td class="px-2.5 py-2">
                    <input
                      v-model.number="item.unitPrice"
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      aria-label="Unit Price USD"
                      class="w-full px-2 py-1.5 text-right font-mono text-xs rounded-md border"
                      :class="inputCls"
                    />
                  </td>
                  <td class="px-3 py-2 text-right font-mono font-bold whitespace-nowrap">
                    {{ formatUSD((Number(item.qty) || 0) * (Number(item.unitPrice) || 0)) }}
                  </td>
                  <td class="px-2 py-2 text-center">
                    <button
                      v-if="form.items.length > 1"
                      type="button"
                      aria-label="Remove line item"
                      class="p-1 rounded text-rose-500 hover:bg-rose-500/15 cursor-pointer"
                      @click="removeLineItem(idx)"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Discount, VAT & Live Totals Summary -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <div class="space-y-3">
            <div class="grid grid-cols-2 gap-2.5">
              <div>
                <label for="eq-disc-mode" class="block text-[11px] font-bold mb-1 opacity-80">{{ ui.tx('Discount Type', 'ប្រភេទបញ្ចុះតម្លៃ') }}</label>
                <select id="eq-disc-mode" v-model="form.discountMode" class="w-full px-3 py-2 text-xs font-bold rounded-lg border" :class="inputCls">
                  <option value="flat">{{ ui.tx('Flat USD ($)', 'ទឹកប្រាក់ថេរ ($)') }}</option>
                  <option value="percent">{{ ui.tx('Percentage (%)', 'ភាគរយ (%)') }}</option>
                </select>
              </div>
              <div>
                <label for="eq-disc-val" class="block text-[11px] font-bold mb-1 opacity-80">
                  {{ form.discountMode === 'percent' ? ui.tx('Discount (%)', 'បញ្ចុះតម្លៃ (%)') : ui.tx('Discount ($ USD)', 'បញ្ចុះតម្លៃ ($ USD)') }}
                </label>
                <input
                  id="eq-disc-val"
                  v-model.number="form.discountValue"
                  type="number"
                  min="0"
                  :max="form.discountMode === 'percent' ? 100 : undefined"
                  step="0.01"
                  class="w-full px-3 py-2 text-xs font-mono rounded-lg border"
                  :class="inputCls"
                />
              </div>
            </div>

            <div
              v-if="quotation?.vatRequestStatus === 'requested'"
              class="p-3 rounded-xl border text-xs space-y-1.5"
              :class="ui.darkMode ? 'bg-amber-500/15 border-amber-400/50 text-amber-100' : 'bg-amber-50 border-amber-300 text-amber-900'"
            >
              <div class="font-extrabold">
                {{ ui.tx('Customer Requested Official VAT (10%)', 'អតិថិជនបានស្នើសុំពន្ធ VAT (10%) ផ្លូវការ') }}
              </div>
              <div v-if="quotation.vatTin" class="text-[11px] font-mono">
                TIN: {{ quotation.vatTin }}
              </div>
              <div v-if="quotation.vatRequestNote" class="text-[11px] opacity-90">
                {{ quotation.vatRequestNote }}
              </div>
              <button
                v-if="!form.includeVat"
                type="button"
                class="mt-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-extrabold cursor-pointer"
                @click="form.includeVat = true"
              >
                {{ ui.tx('Apply VAT (10%) Now', 'បញ្ចូល VAT (10%) ឥឡូវនេះ') }}
              </button>
            </div>

            <label class="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
              <input v-model="form.includeVat" type="checkbox" class="rounded accent-sky-500" />
              <span>{{ ui.tx('Include Official VAT (10%)', 'បញ្ចូលពន្ធ VAT ផ្លូវការ (10%)') }}</span>
            </label>

            <div>
              <label for="eq-note" class="block text-[11px] font-bold mb-1 opacity-80">{{ ui.tx('Internal / Telegram Update Note', 'កំណត់ចំណាំផ្ទៃក្នុង / Telegram') }}</label>
              <textarea
                id="eq-note"
                v-model="form.notes"
                rows="2"
                :placeholder="ui.tx('Optional note (e.g., Special 5% project discount applied)...', 'កំណត់ចំណាំស្រេចចិត្ត (ឧ. បញ្ចុះតម្លៃគម្រោងពិសេស 5%)...')"
                class="w-full px-3 py-2 text-xs rounded-lg border resize-none"
                :class="inputCls"
              />
            </div>

            <label
              class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-xs font-bold cursor-pointer"
              :class="ui.darkMode ? 'bg-sky-500/10 border-sky-500/35 text-sky-200' : 'bg-sky-50 border-sky-200 text-sky-900'"
            >
              <input v-model="form.notifyTelegram" type="checkbox" class="rounded accent-sky-500" />
              <Send class="w-3.5 h-3.5 text-sky-500 shrink-0" />
              <span>{{ ui.tx('Notify PLANEC Telegram group immediately on save', 'ជូនដំណឹងក្រុម Telegram PLANEC ភ្លាមៗពេលរក្សាទុក') }}</span>
            </label>
          </div>

          <!-- Live Calculation Box -->
          <div
            class="p-4 rounded-xl border space-y-2 text-xs"
            :class="ui.darkMode ? 'bg-[#0B172A] border-slate-700/80' : 'bg-slate-50 border-slate-200'"
          >
            <div class="text-[11px] font-extrabold uppercase tracking-wider opacity-70 mb-2">
              {{ ui.tx('Recalculated Quotation Summary', 'សង្ខេបការគណនាសម្រង់តម្លៃថ្មី') }}
            </div>
            <div class="flex justify-between">
              <span class="opacity-75">{{ ui.tx('Subtotal', 'សរុបរង') }}</span>
              <span class="font-mono font-bold">{{ formatUSD(computedTotals.subtotal) }}</span>
            </div>
            <div class="flex justify-between text-emerald-500">
              <span>{{ ui.tx('Discount', 'បញ្ចុះតម្លៃ') }}</span>
              <span class="font-mono font-bold">-{{ formatUSD(computedTotals.discount) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="opacity-75">{{ ui.tx('VAT (10%)', 'ពន្ធ VAT (10%)') }}</span>
              <span class="font-mono font-bold">{{ formatUSD(computedTotals.vatAmount) }}</span>
            </div>
            <div
              class="pt-2.5 mt-2 border-t flex justify-between items-center text-sm font-black"
              :class="ui.darkMode ? 'border-slate-700 text-cyan-400' : 'border-slate-300 text-[#0B2A4A]'"
            >
              <span>{{ ui.tx('Grand Total USD', 'សរុបរួម (USD)') }}</span>
              <span class="font-mono text-base">{{ formatUSD(computedTotals.total) }}</span>
            </div>
          </div>
        </div>

        <!-- Footer Buttons -->
        <div
          class="pt-4 border-t flex flex-wrap items-center justify-end gap-2.5"
          :class="ui.darkMode ? 'border-slate-700/80' : 'border-slate-200'"
        >
          <button
            type="button"
            class="px-4 py-2 rounded-xl border text-xs font-bold cursor-pointer"
            :class="ui.darkMode ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-300 text-slate-700 hover:bg-slate-50'"
            @click="$emit('close')"
          >
            {{ ui.tx('Cancel', 'បោះបង់') }}
          </button>
          <button
            type="submit"
            :disabled="saving"
            class="px-5 py-2 rounded-xl bg-[#0074C8] hover:bg-[#005fa3] disabled:opacity-60 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Save class="w-3.5 h-3.5" />
            <span>{{ saving ? ui.tx('Saving...', 'កំពុងរក្សាទុក...') : ui.tx('Save Changes & Notify', 'រក្សាទុក និងជូនដំណឹង') }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, watch } from 'vue';
import { Plus, Save, Send, Trash2, X } from 'lucide-vue-next';
import { useUiStore } from '../stores/ui.js';
import { ALL_QUOTATION_STATUSES, formatUSD } from '../utils/quotation.js';
import { translateQuotationStatus } from '../utils/i18n.js';
import { recalculateQuotationOrder } from '../utils/quotationOrders.js';

const props = defineProps({
  isOpen: { type: Boolean, default: false },
  quotation: { type: Object, default: null },
  saving: { type: Boolean, default: false },
});

const emit = defineEmits(['close', 'save']);
const ui = useUiStore();

const form = reactive({
  customerName: '',
  company: '',
  telegram: '',
  status: 'Pending',
  paymentStatus: 'Unpaid',
  discountMode: 'flat',
  discountValue: 0,
  includeVat: true,
  notes: '',
  notifyTelegram: true,
  items: [],
});

watch(
  () => [props.isOpen, props.quotation],
  ([open, q]) => {
    if (!open || !q) return;
    form.customerName = q.customerName || '';
    form.company = q.company || '';
    form.telegram = q.telegram || q.phone || '';
    form.status = q.status || 'Pending';
    form.paymentStatus = q.paymentStatus || 'Unpaid';
    form.discountMode = 'flat';
    form.discountValue = Number(q.discount || 0);
    form.includeVat = Number(q.vatAmount || 0) > 0;
    form.notes = q.notes || '';
    form.notifyTelegram = true;
    form.items =
      Array.isArray(q.items) && q.items.length > 0
        ? q.items.map((it) => ({
            partNumber: it.partNumber || '',
            description: it.description || '',
            brand: it.brand || 'PLANEC',
            unit: it.unit || 'pcs',
            qty: Number(it.qty || 1),
            unitPrice: Number(it.unitPrice || 0),
          }))
        : [{ partNumber: 'CUSTOM-001', description: 'Hardware Item', brand: 'PLANEC', unit: 'pcs', qty: 1, unitPrice: Number(q.total || 0) }];
  },
  { immediate: true }
);

const inputCls = computed(() =>
  ui.darkMode
    ? 'bg-[#091426] border-slate-700 text-slate-100 placeholder-slate-500'
    : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400'
);

const computedTotals = computed(() =>
  recalculateQuotationOrder(form.items, {
    discountMode: form.discountMode,
    discountValue: form.discountValue,
    includeVat: form.includeVat,
  })
);

function addLineItem() {
  form.items.push({
    partNumber: '',
    description: '',
    brand: 'PLANEC',
    unit: 'pcs',
    qty: 1,
    unitPrice: 0,
  });
}

function removeLineItem(index) {
  if (form.items.length > 1) {
    form.items.splice(index, 1);
  }
}

function submitEdit() {
  const totals = computedTotals.value;
  const prevReqStatus = props.quotation?.vatRequestStatus || 'none';
  const nextVatRequestStatus = form.includeVat
    ? 'approved'
    : prevReqStatus === 'requested'
      ? 'declined'
      : 'none';
  emit('save', {
    id: props.quotation.id,
    dbId: props.quotation.dbId,
    customerName: form.customerName.trim(),
    company: form.company.trim(),
    telegram: form.telegram.trim(),
    status: form.status,
    paymentStatus: form.paymentStatus,
    notes: form.notes.trim(),
    includeVat: form.includeVat,
    vatRequestStatus: nextVatRequestStatus,
    notifyTelegram: form.notifyTelegram,
    items: totals.items,
    subtotal: totals.subtotal,
    discount: totals.discount,
    vatAmount: totals.vatAmount,
    total: totals.total,
  });
}
</script>
