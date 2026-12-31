<template>
  <div
    data-testid="official-quotation-sheet"
    class="official-quotation-sheet bg-white text-slate-950 font-sans text-[12px] leading-snug select-text"
  >
    <!-- 1. Top Branding + Doc Control Row -->
    <div class="flex items-start justify-between gap-4 pb-3.5">
      <div class="flex items-center">
        <img
          src="/assets/aistudio/planec-logo-transparent.png"
          alt="PLANEC Co., Ltd."
          class="h-12 sm:h-14 w-auto object-contain"
        />
      </div>

      <div class="text-right text-[11px] text-slate-900 leading-snug font-normal">
        <div>Doc. Ref.: PLANEC-S-F-Q1</div>
        <div>Rev 0.3</div>
        <div>Effective Date: 01-NOV-2023</div>
      </div>
    </div>

    <!-- 2. Three-Column Quotation Metadata Header -->
    <div class="grid grid-cols-1 md:grid-cols-12 gap-4 pb-4 items-start">
      <div class="md:col-span-4 space-y-1">
        <h2 class="text-[#2A1F9D] font-bold text-[15px] leading-tight">
          {{ ui.tx('Quotation By:', 'ចេញសម្រង់តម្លៃដោយ៖') }}
        </h2>
        <div class="font-bold text-[14px] text-slate-950 pt-0.5">PLANEC CO., LTD</div>
        <p data-testid="official-company-address" class="text-[11px] text-slate-900 leading-snug">
          <strong class="font-bold">Address:</strong> {{ resolvedCompanyAddress }}
        </p>
      </div>

      <div class="md:col-span-5 space-y-0.5">
        <h2 class="text-[#2A1F9D] font-bold text-[15px] leading-tight">
          {{ ui.tx('Quotation To:', 'ជូនចំពោះអតិថិជន៖') }}
        </h2>
        <div class="text-[11.5px] text-slate-900 pt-0.5 leading-relaxed">
          <div><strong class="font-bold">Customer Name:</strong> <span>{{ displayCustomerName }}</span></div>
          <div>
            <strong class="font-bold">Customer ID:</strong>
            <span data-testid="official-customer-id" class="tabular-nums ml-1">{{ customerId }}</span>
          </div>
          <div>
            <strong class="font-bold">Address:</strong>
            <span data-testid="official-customer-address" class="ml-1">{{ quotation.address || 'Phnom Penh, Cambodia' }}</span>
          </div>
          <div v-if="deliveryPinCoords" class="text-[10.5px] text-slate-700">
            <strong class="font-bold text-slate-900">GPS Pin:</strong>
            <a
              :href="deliveryPinUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="text-blue-700 hover:underline ml-1"
            >
              {{ deliveryPinCoords }}
            </a>
          </div>
          <div v-if="quotation.telegram || quotation.phone">
            <strong class="font-bold">Telegram:</strong> <span>{{ quotation.telegram || quotation.phone }}</span>
          </div>
        </div>
      </div>

      <div class="md:col-span-3 space-y-0.5">
        <h1 class="text-[#2A1F9D] font-bold text-[18px] tracking-tight underline underline-offset-4 leading-tight">
          QUOTATION
        </h1>
        <div class="text-[11.5px] text-slate-900 pt-1 leading-relaxed">
          <div><strong class="font-bold">No.:</strong> <span class="font-medium">{{ quotation.id }}</span></div>
          <div><strong class="font-bold">Date:</strong> <span>{{ quoteDate }}</span></div>
          <div><strong class="font-bold">Validity:</strong> <span>{{ validityDate }}</span></div>
          <div><strong class="font-bold">Sale:</strong> <span>{{ resolvedSaleName }}</span></div>
        </div>
      </div>
    </div>

    <!-- 3. Bordered Itemized Table + Attached Summary Rows -->
    <div class="overflow-x-auto">
      <table class="w-full border-collapse text-[11.5px] text-slate-950" data-testid="official-quotation-table">
        <thead>
          <tr class="bg-[#DCE6F2] text-[#2A1F9D]">
            <th class="border border-slate-900 py-2 px-2 text-center font-bold w-10">Item</th>
            <th class="border border-slate-900 py-2 px-2.5 text-center font-bold">Description</th>
            <th class="border border-slate-900 py-2 px-2 text-center font-bold w-24">Brand</th>
            <th class="border border-slate-900 py-2 px-2 text-center font-bold w-16">UOM</th>
            <th class="border border-slate-900 py-2 px-2 text-center font-bold w-14">Qty</th>
            <th class="border border-slate-900 py-2 px-2 text-center font-bold w-24">Unit Price</th>
            <th class="border border-slate-900 py-2 px-2 text-center font-bold w-24">Amount</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(item, idx) in quotation.items" :key="`${item.partNumber}-${idx}`" class="bg-white align-middle">
            <td class="border border-slate-900 py-2 px-2 text-center font-normal">{{ idx + 1 }}</td>
            <td class="border border-slate-900 py-2 px-2.5 text-left leading-snug">
              {{ item.description?.startsWith('[') ? item.description : `[${item.partNumber}] ${item.description}` }}
            </td>
            <td class="border border-slate-900 py-2 px-2 text-center uppercase tracking-tight">{{ item.brand }}</td>
            <td class="border border-slate-900 py-2 px-2 text-center">
              {{ ui.language === 'KH' ? translateUnit(item.unit, ui.language) : item.unit }}
            </td>
            <td class="border border-slate-900 py-2 px-2 text-center">{{ item.qty }}</td>
            <td class="border border-slate-900 py-2 px-2 text-right whitespace-nowrap">
              <span v-if="isPendingQuoteItem(item)" class="font-semibold text-amber-700">Wait for Update</span>
              <template v-else>{{ formatOfficialUSD(item.unitPrice) }}</template>
            </td>
            <td class="border border-slate-900 py-2 px-2 text-right whitespace-nowrap">
              <span v-if="isPendingQuoteItem(item)" class="font-semibold text-amber-700">Wait for Update</span>
              <template v-else>{{ formatOfficialUSD(item.lineTotal) }}</template>
            </td>
          </tr>

          <tr>
            <td colspan="4" class="border-0 p-0" />
            <td colspan="2" class="border border-slate-900 py-1.5 px-2 text-left font-normal bg-white">Sub Total(USD)</td>
            <td class="border border-slate-900 py-1.5 px-2 text-right whitespace-nowrap bg-white">
              <span v-if="allItemsPending && computedSummary.subtotal <= 0" class="font-semibold text-amber-700">To Be Quoted</span>
              <template v-else>{{ formatOfficialUSD(computedSummary.subtotal) }}</template>
            </td>
          </tr>

          <tr v-if="computedSummary.discount > 0">
            <td colspan="4" class="border-0 p-0" />
            <td colspan="2" class="border border-slate-900 py-1.5 px-2 text-left font-normal bg-white text-emerald-700">Discount</td>
            <td class="border border-slate-900 py-1.5 px-2 text-right whitespace-nowrap bg-white text-emerald-700">
              -{{ formatOfficialUSD(computedSummary.discount) }}
            </td>
          </tr>

          <tr v-if="includeVat">
            <td colspan="4" class="border-0 p-0" />
            <td colspan="2" class="border border-slate-900 py-1.5 px-2 text-left font-normal bg-white">VAT 10%</td>
            <td class="border border-slate-900 py-1.5 px-2 text-right whitespace-nowrap bg-white">
              <span v-if="allItemsPending && computedSummary.vatAmount <= 0" class="font-semibold text-amber-700">To Be Quoted</span>
              <template v-else>{{ formatOfficialUSD(computedSummary.vatAmount) }}</template>
            </td>
          </tr>

          <tr>
            <td colspan="4" class="border-0 p-0" />
            <td colspan="2" class="border border-slate-900 py-2 px-2 text-left font-bold text-[#2A1F9D] bg-white">Total(USD)</td>
            <td
              data-testid="official-quotation-grand-total"
              class="border border-slate-900 py-2 px-2 text-right font-semibold whitespace-nowrap bg-white"
            >
              <span v-if="allItemsPending && computedSummary.grandTotal <= 0" class="font-bold text-amber-700">To Be Quoted</span>
              <template v-else>{{ formatOfficialUSD(computedSummary.grandTotal) }}</template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 4. Terms & Conditions + QR + Note + Signature -->
    <div class="grid grid-cols-1 md:grid-cols-12 gap-5 pt-4 items-start">
      <div class="md:col-span-8 space-y-2.5 text-[11px] text-slate-900 leading-snug">
        <div class="space-y-0.5">
          <h3 class="text-[#15803D] font-bold text-[12px]">Term and Conditions</h3>
          <p>1. Lead-Time: Ex-Stock Prior Sale</p>
          <p>2. Payment Term: Immediate Payment</p>
          <p>3. Quantity falls below/above QTY requirement will be subjected to price revision &amp;. confirmation</p>
          <p>4. Any PO cancellation would be 100% charge.</p>
          <div class="flex items-start justify-between gap-4 pt-0.5">
            <div class="space-y-1">
              <p>5. Material warranty: 12 months from delivery date.</p>
              <p>*** See detail inside General terms and conditions in link below or scan QR code.</p>
            </div>
            <div class="shrink-0 p-1 bg-white border border-slate-200">
              <img
                v-if="qrDataUrl"
                :src="qrDataUrl"
                alt="Scan QR for General Terms and Conditions"
                class="w-16 h-16 object-contain"
              />
              <div v-else class="w-16 h-16 bg-slate-100 flex items-center justify-center text-[9px] text-slate-400">
                QR
              </div>
            </div>
          </div>
          <p class="pt-0.5">
            <a :href="SALETERM_URL" target="_blank" rel="noopener noreferrer" class="text-blue-700 hover:underline break-all">
              {{ SALETERM_URL }}
            </a>
          </p>
        </div>

        <div class="space-y-0.5 pt-0.5">
          <h3 class="text-[#15803D] font-bold text-[12px]">Note</h3>
          <p>1. By Signed approval on this quotation meaning to Purchase Order</p>
          <p>2. It is system print out quotation. Seller signature doesn't require.</p>
        </div>
      </div>

      <div class="md:col-span-4 flex flex-col justify-between h-full min-h-[140px] text-[11.5px] text-slate-950 md:pl-4">
        <div class="font-semibold">Customer Approval:</div>
        <div class="pt-14">
          <div class="border-t border-slate-900 pt-1.5 text-[11px] leading-snug">
            <div>Authorized Signature</div>
            <div>Name, Signature and Stamp</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import QRCode from 'qrcode';
import { useUiStore } from '../stores/ui.js';
import { useAuthStore } from '../stores/auth.js';
import { translateUnit } from '../utils/i18n.js';
import {
  computeOfficialQuotationSummary,
  formatCustomerIdCode,
  formatOfficialQuoteDate,
  formatOfficialUSD,
  formatOfficialValidityDate,
} from '../utils/quotation.js';
import { companyQuotationAddress } from '../utils/companySettings.js';
import { buildGoogleMapsUrl } from '../utils/deliveryMap.js';

const props = defineProps({
  quotation: { type: Object, required: true },
  includeVat: { type: Boolean, default: true },
  saleRepName: { type: String, default: '' },
  companyAddress: { type: String, default: '' },
});

const SALETERM_URL = 'https://planec.com.kh/saleterm1.pdf';
const ui = useUiStore();
const auth = useAuthStore();
const qrDataUrl = ref('');

onMounted(async () => {
  try {
    qrDataUrl.value = await QRCode.toDataURL(SALETERM_URL, {
      width: 112,
      margin: 1,
      color: { dark: '#0f172a', light: '#ffffff' },
    });
  } catch {
    // Fallback box shown
  }
});

const resolvedCompanyAddress = computed(
  () => String(props.companyAddress || companyQuotationAddress.value || '').trim()
);

const quoteDate = computed(() => formatOfficialQuoteDate(props.quotation.dateStr, props.quotation.createdAt));
const validityDate = computed(() => formatOfficialValidityDate(props.quotation.dateStr, props.quotation.createdAt, 14));
const customerId = computed(() => formatCustomerIdCode(props.quotation.userId, props.quotation.id));

const deliveryPinCoords = computed(() => {
  const lat = Number(props.quotation?.deliveryLat);
  const lng = Number(props.quotation?.deliveryLng);
  if (
    props.quotation?.deliveryLat !== null &&
    props.quotation?.deliveryLat !== undefined &&
    props.quotation?.deliveryLng !== null &&
    props.quotation?.deliveryLng !== undefined &&
    Number.isFinite(lat) &&
    Number.isFinite(lng)
  ) {
    return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  }
  return '';
});

const deliveryPinUrl = computed(() => {
  if (props.quotation?.deliveryMapUrl) return props.quotation.deliveryMapUrl;
  return buildGoogleMapsUrl(props.quotation?.deliveryLat, props.quotation?.deliveryLng, props.quotation?.address);
});

const resolvedSaleName = computed(() => {
  if (props.saleRepName) return props.saleRepName;
  if (auth.user && auth.isStaff) return String(auth.user.name || 'Sona').split('.')[0];
  return 'Sona';
});

function isPendingQuoteItem(item) {
  return Boolean(item?.pricePending) || !(Number(item?.unitPrice) > 0);
}

const allItemsPending = computed(() => {
  const items = Array.isArray(props.quotation?.items) ? props.quotation.items : [];
  return items.length > 0 && items.every((item) => isPendingQuoteItem(item));
});

const computedSummary = computed(() =>
  computeOfficialQuotationSummary(props.quotation.subtotal, props.quotation.discount || 0, props.includeVat)
);

const displayCustomerName = computed(() => {
  const q = props.quotation;
  if (q.company && q.company.toLowerCase() !== String(q.customerName || '').toLowerCase()) {
    return `${q.company} (${q.customerName})`;
  }
  return q.customerName || 'Walk In Customers';
});
</script>
