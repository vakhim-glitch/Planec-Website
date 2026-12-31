<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
    <!-- Guest Gate + Recent Browser Quotation History -->
    <div v-if="!auth.isAuthenticated" class="space-y-8">
      <div class="max-w-md mx-auto p-8 rounded-2xl bg-white border border-slate-200 text-center space-y-4 shadow-xs">
        <User class="w-12 h-12 mx-auto text-slate-300" />
        <h1 class="text-xl font-black text-[#0B2A4A]">{{ ui.tx('Sign In to View Your Account', 'សូមចូលគណនីដើម្បីមើលព័ត៌មានរបស់អ្នក') }}</h1>
        <p class="text-xs text-slate-600">
          {{ ui.tx('Track your submitted quotations, download official PLANEC-S-F-Q1 PDF quotes, and manage your profile.', 'តាមដានប្រវត្តិសម្រង់តម្លៃ ទាញយក PDF ផ្លូវការ និងគ្រប់គ្រងព័ត៌មានផ្ទាល់ខ្លួនរបស់អ្នក។') }}
        </p>
        <div class="flex justify-center gap-3">
          <RouterLink to="/login" class="px-5 py-2.5 rounded-xl bg-[#0B2A4A] text-white text-xs font-extrabold">
            {{ ui.tx('Sign In', 'ចូលគណនី') }}
          </RouterLink>
          <RouterLink to="/register" class="px-5 py-2.5 rounded-xl border border-slate-200 text-[#0B2A4A] text-xs font-extrabold">
            {{ ui.tx('Register', 'ចុះឈ្មោះ') }}
          </RouterLink>
        </div>
      </div>

      <section v-if="quotations.length > 0" data-testid="guest-quotations-history" class="max-w-4xl mx-auto space-y-4">
        <div>
          <h2 class="text-lg font-black text-[#0B2A4A]">{{ ui.tx('Recent Quotations on This Device', 'សម្រង់តម្លៃថ្មីៗលើឧបករណ៍នេះ') }}</h2>
          <p class="text-xs text-slate-500">{{ ui.tx('Open or download any quotation you submitted in this browser session.', 'បើក ឬទាញយកសម្រង់តម្លៃណាមួយដែលអ្នកបានដាក់ស្នើ។') }}</p>
        </div>
        <div class="space-y-3">
          <article
            v-for="q in quotations"
            :key="q.id"
            class="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-sm font-mono font-black text-[#0B2A4A]">{{ q.id }}</span>
                <span
                  :class="[
                    'px-2.5 py-0.5 rounded-full text-[11px] font-bold border',
                    QUOTATION_STATUS_CONFIG[q.status]?.badgeClass || 'bg-slate-100 text-slate-700 border-slate-200',
                  ]"
                >
                  {{ translateQuotationStatus(q.status, ui.language) }}
                </span>
                <span
                  class="px-2 py-0.5 rounded-full text-[10.5px] font-bold border"
                  :class="
                    hasQuotationVat(q)
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : q.vatRequestStatus === 'requested'
                        ? 'bg-amber-50 text-amber-800 border-amber-300'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                  "
                >
                  {{
                    hasQuotationVat(q)
                      ? 'VAT 10%'
                      : q.vatRequestStatus === 'requested'
                        ? ui.tx('VAT Requested', 'បានស្នើសុំ VAT')
                        : ui.tx('No VAT (0%)', 'មិនមាន VAT (0%)')
                  }}
                </span>
                <span class="text-xs text-slate-500">{{ formatOfficialQuoteDate(q.dateStr, q.createdAt) }}</span>
              </div>
              <p class="text-xs text-slate-600">
                {{ q.items.length }} {{ ui.tx('line item(s)', 'មុខទំនិញ') }} · {{ q.company || q.customerName }}
              </p>
            </div>
            <div class="flex flex-wrap items-center gap-3">
              <div class="text-right">
                <div class="text-[11px] text-slate-500">{{ ui.tx('Grand Total', 'សរុបរួម') }}</div>
                <div class="text-base font-black text-[#0B2A4A]">{{ formatUSD(q.total) }}</div>
              </div>
              <button
                v-if="!hasQuotationVat(q) && q.vatRequestStatus !== 'requested'"
                type="button"
                :data-testid="`account-request-vat-${q.id}`"
                :disabled="requestingVatId === q.id"
                class="px-3 py-2 rounded-xl border border-sky-300 bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-extrabold transition cursor-pointer disabled:opacity-60"
                @click="handleAccountVatRequest(q)"
              >
                {{
                  requestingVatId === q.id
                    ? ui.tx('Sending...', 'កំពុងផ្ញើ...')
                    : ui.tx('Request VAT (10%)', 'ស្នើសុំ VAT (10%)')
                }}
              </button>
              <button
                type="button"
                class="px-4 py-2 rounded-xl bg-[#0B2A4A] hover:bg-[#123c66] text-white text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer"
                @click="ui.openPdfQuotation(q)"
              >
                <Printer class="w-3.5 h-3.5 text-cyan-400" />
                {{ ui.tx('Official PDF', 'PDF ផ្លូវការ') }}
              </button>
              <RouterLink
                :to="`/quotations/${encodeURIComponent(q.dbId || q.id)}`"
                class="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                {{ ui.tx('Details', 'លម្អិត') }}
              </RouterLink>
            </div>
          </article>
        </div>
      </section>
    </div>

    <template v-else>
      <!-- Profile Header Card -->
      <div class="p-6 rounded-2xl planec-cta-card flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div class="flex items-center gap-4">
          <img
            :src="auth.user?.avatar || '/assets/avatar-default.svg'"
            :alt="auth.user?.name"
            class="w-16 h-16 rounded-full object-cover border-2 border-sky-500 dark:border-cyan-400"
          />
          <div>
            <h1 class="text-xl font-black planec-surface-title">{{ auth.user?.name }}</h1>
            <p class="text-xs planec-surface-body">
              {{ auth.user?.email }} · {{ auth.user?.company || 'Individual Account' }}
              <template v-if="auth.user?.telegram_phone || auth.user?.phone">
                · Telegram: {{ auth.user?.telegram_phone || auth.user?.phone }}
              </template>
            </p>
            <div class="flex flex-wrap items-center gap-2 mt-2">
              <span
                data-testid="account-customer-id-badge"
                class="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-extrabold bg-sky-100/90 text-sky-800 border border-sky-300 dark:bg-cyan-400/20 dark:text-cyan-200 dark:border-cyan-400/40"
              >
                Customer ID: {{ formatCustomerIdCode(auth.user?.id) }}
              </span>
              <span
                data-testid="account-reseller-status-badge"
                :class="[
                  'px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border',
                  auth.isPendingReseller
                    ? 'bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-400/20 dark:text-sky-200 dark:border-cyan-400/45'
                    : auth.isReseller
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-200 dark:border-emerald-400/40'
                    : 'bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-500/20 dark:text-sky-200 dark:border-sky-400/40',
                ]"
              >
                {{ getResellerStatusBadge(auth.user, ui.language).fullLabel }}
              </span>
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-200/80 text-slate-700 dark:bg-white/10 dark:text-cyan-300">
                {{ translateRole(auth.user?.role, ui.language) }}
              </span>
              <span
                v-if="auth.user?.position"
                class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/80 text-slate-700 border border-slate-300 dark:bg-white/10 dark:text-slate-100 dark:border-white/15"
              >
                {{ auth.user.position }}
              </span>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-xs font-extrabold shadow-[0_4px_14px_rgba(14,165,233,0.35)] transition cursor-pointer"
            @click="ui.openProfileModal()"
          >
            {{ ui.tx('Edit Profile & Password', 'កែសម្រួលព័ត៌មាន & ពាក្យសម្ងាត់') }}
          </button>
          <RouterLink
            v-if="auth.isStaff"
            to="/admin"
            class="px-4 py-2 rounded-xl planec-secondary-btn text-xs font-extrabold"
          >
            {{ ui.tx('Open Staff Console', 'បើកផ្ទាំងគ្រប់គ្រងបុគ្គលិក') }}
          </RouterLink>
          <button
            type="button"
            class="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 dark:bg-rose-500/20 dark:hover:bg-rose-500/35 dark:text-rose-100 dark:border-rose-400/30 text-xs font-extrabold transition cursor-pointer"
            @click="ui.openLogoutModal()"
          >
            {{ ui.tx('Sign Out', 'ចាកចេញ') }}
          </button>
        </div>
      </div>

      <!-- Reseller Approval Status Banner (Pending / Rejected / Upgrade CTA) -->
      <div
        v-if="auth.isPendingReseller"
        data-testid="account-reseller-pending-banner"
        class="p-5 rounded-2xl bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-cyan-400/35 flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div class="flex items-start gap-3.5">
          <div class="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-500/25 text-sky-700 dark:text-cyan-300 flex items-center justify-center shrink-0">
            <Clock class="w-5 h-5" />
          </div>
          <div class="space-y-1">
            <h2 class="text-sm font-black text-sky-950 dark:text-cyan-100">
              {{ ui.tx('Re-seller Application Pending Admin or Staff Approval', 'សំណើគណនី Re-seller កំពុងរង់ចាំការអនុម័តពី Admin ឬបុគ្គលិក') }}
            </h2>
            <p class="text-xs text-sky-900/90 dark:text-sky-200/90 leading-relaxed">
              {{
                ui.tx(
                  'Thank you for applying to become a PLANEC Re-seller Partner. Our Admin or Sales Staff team is reviewing your account details. Standard List Price applies while you wait, and Reseller Pricing will unlock automatically upon approval.',
                  'សូមអរគុណសម្រាប់ការដាក់ស្នើសុំក្លាយជាដៃគូ Re-seller របស់ PLANEC។ ក្រុមការងារ Admin ឬបុគ្គលិកលក់កំពុងពិនិត្យព័ត៌មានគណនីរបស់អ្នក។ តម្លៃបញ្ជីធម្មតានឹងត្រូវប្រើក្នុងអំឡុងពេលរង់ចាំ ហើយតម្លៃដៃគូនឹងបើកដំណើរការដោយស្វ័យប្រវត្តិក្រោយពេលអនុម័ត។'
                )
              }}
            </p>
          </div>
        </div>
        <button
          type="button"
          data-testid="refresh-reseller-status-btn"
          class="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-xs font-extrabold whitespace-nowrap flex items-center justify-center gap-1.5 cursor-pointer transition shrink-0"
          @click="checkApprovalStatus"
        >
          <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': checkingStatus }" />
          {{ ui.tx('Check Approval Status', 'ពិនិត្យស្ថានភាពអនុម័ត') }}
        </button>
      </div>

      <div
        v-else-if="auth.isRejectedReseller"
        data-testid="account-reseller-rejected-banner"
        class="p-5 rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-400/35 flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div class="flex items-start gap-3.5">
          <div class="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-500/25 text-rose-700 dark:text-rose-300 flex items-center justify-center shrink-0">
            <AlertCircle class="w-5 h-5" />
          </div>
          <div class="space-y-1">
            <h2 class="text-sm font-black text-rose-900 dark:text-rose-100">
              {{ ui.tx('Re-seller Application Not Approved', 'សំណើគណនី Re-seller មិនត្រូវបានអនុម័តទេ') }}
            </h2>
            <p class="text-xs text-rose-800/90 dark:text-rose-200/90">
              {{
                auth.user?.resellerNote ||
                ui.tx(
                  'Your previous Re-seller request was declined by PLANEC staff. Please ensure your company and contact details are complete before re-applying.',
                  'សំណើ Re-seller មុនរបស់អ្នកត្រូវបានបដិសេធដោយបុគ្គលិក PLANEC។ សូមពិនិត្យព័ត៌មានក្រុមហ៊ុន និងលេខទូរស័ព្ទឱ្យបានពេញលេញ មុនពេលដាក់ស្នើសុំម្តងទៀត។'
                )
              }}
            </p>
          </div>
        </div>
        <button
          type="button"
          data-testid="reapply-reseller-btn"
          :disabled="auth.loading"
          class="px-4 py-2 rounded-xl bg-[#0B2A4A] hover:bg-[#123c66] text-white text-xs font-extrabold whitespace-nowrap cursor-pointer transition shrink-0"
          @click="submitResellerUpgrade"
        >
          {{ ui.tx('Re-apply for Re-seller', 'ដាក់ស្នើសុំ Re-seller ម្តងទៀត') }}
        </button>
      </div>

      <div
        v-else-if="!auth.isStaff && !auth.isReseller"
        class="p-4 rounded-2xl bg-slate-50 dark:bg-[#0d223a] border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div class="text-xs text-slate-600 dark:text-slate-300">
          <strong class="text-[#0B2A4A] dark:text-white">{{ ui.tx('System Integrator or IT Dealer?', 'ជាអ្នកដំឡើងប្រព័ន្ធ ឬដៃគូលក់បន្ត IT?') }}</strong>
          {{ ui.tx(' Request a Re-seller account upgrade for Admin or Staff review to unlock Partner Reseller Pricing.', ' ស្នើសុំដំឡើងទៅគណនី Re-seller ដើម្បីទទួលបានការអនុម័ត និងតម្លៃដៃគូពិសេស។') }}
        </div>
        <button
          type="button"
          data-testid="apply-reseller-btn"
          :disabled="auth.loading"
          class="px-4 py-2 rounded-xl border border-[#0B2A4A] dark:border-cyan-400 text-[#0B2A4A] dark:text-cyan-300 hover:bg-[#0B2A4A] hover:text-white dark:hover:bg-sky-500 dark:hover:text-white text-xs font-extrabold whitespace-nowrap cursor-pointer transition shrink-0"
          @click="submitResellerUpgrade"
        >
          {{ ui.tx('Apply for Re-seller', 'ស្នើសុំគណនី Re-seller') }}
        </button>
      </div>

      <!-- My Quotations History -->
      <section class="space-y-4">
        <div class="flex items-center justify-between gap-3">
          <div>
            <h2 class="text-xl font-black text-[#0B2A4A]">{{ ui.tx('My Quotations History', 'ប្រវត្តិសម្រង់តម្លៃរបស់ខ្ញុំ') }}</h2>
            <p class="text-xs text-slate-500">{{ ui.tx('Click any quotation to open and print the official PLANEC-S-F-Q1 PDF.', 'ចុចលើសម្រង់តម្លៃណាមួយដើម្បីមើល និងបោះពុម្ព PDF ផ្លូវការ PLANEC-S-F-Q1។') }}</p>
          </div>
          <button
            type="button"
            class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50"
            @click="loadQuotations"
          >
            {{ loading ? ui.tx('Refreshing...', 'កំពុងផ្ទុក...') : ui.tx('Refresh', 'ផ្ទុកឡើងវិញ') }}
          </button>
        </div>

        <div v-if="quotations.length === 0" class="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
          <FileText class="w-10 h-10 mx-auto text-slate-300" />
          <p class="text-sm font-bold text-slate-700">{{ ui.tx('No quotations submitted yet.', 'មិនទាន់មានសម្រង់តម្លៃនៅឡើយទេ។') }}</p>
          <RouterLink to="/shop" class="inline-flex px-4 py-2 rounded-xl bg-[#0B2A4A] text-white text-xs font-extrabold">
            {{ ui.tx('Browse Hardware Shop', 'ទៅកាន់ហាងទំនិញ') }}
          </RouterLink>
        </div>

        <div v-else class="space-y-3">
          <article
            v-for="q in quotations"
            :key="q.id"
            class="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-sm font-mono font-black text-[#0B2A4A]">{{ q.id }}</span>
                <span
                  :class="[
                    'px-2.5 py-0.5 rounded-full text-[11px] font-bold border',
                    QUOTATION_STATUS_CONFIG[q.status]?.badgeClass || 'bg-slate-100 text-slate-700 border-slate-200',
                  ]"
                >
                  {{ translateQuotationStatus(q.status, ui.language) }}
                </span>
                <span
                  class="px-2 py-0.5 rounded-full text-[10.5px] font-bold border"
                  :class="
                    hasQuotationVat(q)
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : q.vatRequestStatus === 'requested'
                        ? 'bg-amber-50 text-amber-800 border-amber-300'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                  "
                >
                  {{
                    hasQuotationVat(q)
                      ? 'VAT 10%'
                      : q.vatRequestStatus === 'requested'
                        ? ui.tx('VAT Requested', 'បានស្នើសុំ VAT')
                        : ui.tx('No VAT (0%)', 'មិនមាន VAT (0%)')
                  }}
                </span>
                <span class="text-xs text-slate-500">{{ formatOfficialQuoteDate(q.dateStr, q.createdAt) }}</span>
              </div>
              <p class="text-xs text-slate-600">
                {{ q.items.length }} {{ ui.tx('line item(s)', 'មុខទំនិញ') }} · {{ q.company || q.customerName }}
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-3">
              <div class="text-right">
                <div class="text-[11px] text-slate-500">{{ ui.tx('Grand Total', 'សរុបរួម') }}</div>
                <div class="text-base font-black text-[#0B2A4A]">{{ formatUSD(q.total) }}</div>
              </div>
              <button
                v-if="!auth.isStaff && !hasQuotationVat(q) && q.vatRequestStatus !== 'requested'"
                type="button"
                :data-testid="`account-request-vat-${q.id}`"
                :disabled="requestingVatId === q.id"
                class="px-3 py-2 rounded-xl border border-sky-300 bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-extrabold transition cursor-pointer disabled:opacity-60"
                @click="handleAccountVatRequest(q)"
              >
                {{
                  requestingVatId === q.id
                    ? ui.tx('Sending...', 'កំពុងផ្ញើ...')
                    : ui.tx('Request VAT (10%)', 'ស្នើសុំ VAT (10%)')
                }}
              </button>
              <button
                type="button"
                class="px-4 py-2 rounded-xl bg-[#0B2A4A] hover:bg-[#123c66] text-white text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer"
                @click="ui.openPdfQuotation(q)"
              >
                <Printer class="w-3.5 h-3.5 text-cyan-400" />
                {{ ui.tx('Official PDF', 'PDF ផ្លូវការ') }}
              </button>
              <RouterLink
                :to="`/quotations/${encodeURIComponent(q.dbId || q.id)}`"
                class="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                {{ ui.tx('Details', 'លម្អិត') }}
              </RouterLink>
            </div>
          </article>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import { AlertCircle, Clock, FileText, Printer, RefreshCw, User } from 'lucide-vue-next';
import { useUiStore } from '../stores/ui.js';
import { useAuthStore } from '../stores/auth.js';
import { useCartStore } from '../stores/cart.js';
import { useCatalogStore } from '../stores/catalog.js';
import { isBackendOfflineError, quotationApi } from '../services/api.js';
import { normalizeQuotation } from '../utils/normalizers.js';
import {
  formatCustomerIdCode,
  formatOfficialQuoteDate,
  formatUSD,
  QUOTATION_STATUS_CONFIG,
} from '../utils/quotation.js';
import { filterQuotationsForUser, loadStoredQuotations } from '../utils/quotationOrders.js';
import { translateQuotationStatus, translateRole } from '../utils/i18n.js';
import { getResellerStatusBadge } from '../utils/resellerApproval.js';

const ui = useUiStore();
const auth = useAuthStore();
const cart = useCartStore();
const catalog = useCatalogStore();

const quotations = ref([]);
const loading = ref(false);
const checkingStatus = ref(false);
const requestingVatId = ref('');

function hasQuotationVat(q) {
  return Boolean(q?.includeVat ?? Number(q?.vatAmount || 0) > 0);
}

async function handleAccountVatRequest(q) {
  if (!q || requestingVatId.value) return;
  requestingVatId.value = q.id;
  try {
    const res = await cart.requestQuotationVat(q);
    if (res.ok && res.quotation) {
      quotations.value = quotations.value.map((row) =>
        String(row.id) === String(q.id) ? res.quotation : row
      );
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
    requestingVatId.value = '';
  }
}

async function checkApprovalStatus() {
  checkingStatus.value = true;
  try {
    await auth.refreshCurrentUser();
    if (auth.isReseller) {
      ui.showToast(
        ui.tx(
          'Your Re-seller account has been approved! Partner pricing is now active.',
          'គណនី Re-seller របស់អ្នកត្រូវបានអនុម័តហើយ! តម្លៃដៃគូកំពុងដំណើរការ។'
        )
      );
    } else if (auth.isRejectedReseller) {
      ui.showToast(
        ui.tx('Your Re-seller request was declined by staff.', 'សំណើ Re-seller របស់អ្នកមិនត្រូវបានអនុម័តទេ។')
      );
    } else {
      ui.showToast(
        ui.tx('Still pending review by PLANEC Admin or Staff.', 'នៅតែកំពុងរង់ចាំការពិនិត្យពី Admin ឬបុគ្គលិក PLANEC។')
      );
    }
  } finally {
    checkingStatus.value = false;
  }
}

async function submitResellerUpgrade() {
  const res = await auth.requestResellerUpgrade();
  if (!res.ok) {
    ui.showToast(res.error);
    return;
  }
  ui.showToast(
    ui.tx(
      'Re-seller upgrade request submitted! Waiting for Admin or Staff approval.',
      'បានដាក់ស្នើសុំដំឡើងគណនី Re-seller! សូមរង់ចាំការអនុម័តពី Admin ឬបុគ្គលិក។'
    )
  );
}

async function loadQuotations() {
  if (!auth.isAuthenticated) {
    const stored = loadStoredQuotations();
    const guestOnly = stored.filter((q) => String(q.userId || 'guest') === 'guest');
    if (
      cart.lastQuotation &&
      String(cart.lastQuotation.userId || 'guest') === 'guest' &&
      !guestOnly.some((q) => String(q.id) === String(cart.lastQuotation.id))
    ) {
      guestOnly.unshift(cart.lastQuotation);
    }
    quotations.value = guestOnly;
    return;
  }
  loading.value = true;
  try {
    const isOnline = catalog.backendOnline === null ? await catalog.ensureBackendChecked() : catalog.backendOnline;
    if (isOnline) {
      try {
        const res = await quotationApi.list();
        const rows = Array.isArray(res) ? res : res?.quotations || res?.data || [];
        quotations.value = rows.map(normalizeQuotation).filter(Boolean);
        return;
      } catch (err) {
        if (isBackendOfflineError(err)) catalog.backendOnline = false;
      }
    }
    const stored = loadStoredQuotations();
    quotations.value = filterQuotationsForUser(stored, auth.user, cart.lastQuotation);
  } finally {
    loading.value = false;
  }
}

watch(
  () => [auth.isAuthenticated, auth.user?.id],
  () => {
    loadQuotations();
  }
);

onMounted(async () => {
  if (auth.isAuthenticated) {
    await auth.refreshCurrentUser();
  }
  await loadQuotations();
});
</script>
