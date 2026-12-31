<template>
  <div class="min-h-screen flex flex-col bg-slate-50 text-slate-900">
    <!-- Google Maps Platform Auto-Provisioned Demo Key Quota Banner (Case A) -->
    <div
      v-if="gmpQuotaExceeded"
      role="alert"
      data-testid="gmp-quota-banner"
      class="sticky top-0 z-50 w-full bg-sky-50 border-b border-sky-300 text-sky-950 px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 shadow-xs print:hidden"
    >
      <div class="flex items-center gap-2 min-w-0">
        <AlertCircle class="w-4 h-4 text-sky-600 shrink-0" />
        <span>
          Google Maps Platform demo quota has been exceeded.
          <a
            href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
            target="_blank"
            rel="noopener noreferrer"
            class="font-extrabold underline underline-offset-2 text-[#0B2A4A] hover:text-sky-700 ml-1"
          >
            How to upgrade or resolve quota errors
          </a>
        </span>
      </div>
      <button
        type="button"
        aria-label="Dismiss Google Maps quota notice"
        class="px-2 py-0.5 rounded-md bg-sky-200/80 hover:bg-sky-300 text-sky-950 font-bold text-[11px] transition cursor-pointer shrink-0"
        @click="gmpQuotaExceeded = false"
      >
        Dismiss
      </button>
    </div>

    <AppHeader v-if="!isAdminRoute" />

    <main class="flex-1">
      <slot />
    </main>

    <AppFooter v-if="!isAdminRoute" />
    <MobileBottomBar v-if="!isAdminRoute" />

    <!-- Global Modals & Drawers -->
    <CartDrawer />
    <AuthModal />
    <EditProfileModal />
    <QuotationPdfModal />
    <PdfPreviewModal />
    <LogoutConfirmModal />
    <TelegramGroupModal />
    <SubmissionDispatchModal />

    <!-- Global Toast Notification -->
    <div
      v-if="ui.toast"
      role="status"
      aria-live="polite"
      class="fixed z-50 max-w-sm px-4 py-3 rounded-xl shadow-xl border text-xs font-bold flex items-center gap-2.5 transition-all"
      :class="[
        ui.activePdfQuotation
          ? 'top-4 right-4 sm:right-6'
          : ui.cartDrawerOpen
          ? 'bottom-6 left-4 sm:left-6'
          : 'bottom-20 md:bottom-6 right-4 sm:right-6',
        ui.toast.type === 'error'
          ? 'bg-rose-600 text-white border-rose-500'
          : ui.toast.type === 'info'
          ? 'bg-[#0B2A4A] text-white border-slate-700'
          : 'bg-emerald-600 text-white border-emerald-500',
      ]"
    >
      <CheckCircle2 v-if="ui.toast.type !== 'error'" class="w-4 h-4 shrink-0" />
      <AlertCircle v-else class="w-4 h-4 shrink-0" />
      <span>{{ ui.toast.message }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { AlertCircle, CheckCircle2 } from 'lucide-vue-next';
import AppHeader from '../components/AppHeader.vue';
import AppFooter from '../components/AppFooter.vue';
import MobileBottomBar from '../components/MobileBottomBar.vue';
import CartDrawer from '../components/CartDrawer.vue';
import AuthModal from '../components/AuthModal.vue';
import EditProfileModal from '../components/EditProfileModal.vue';
import QuotationPdfModal from '../components/QuotationPdfModal.vue';
import PdfPreviewModal from '../components/PdfPreviewModal.vue';
import LogoutConfirmModal from '../components/LogoutConfirmModal.vue';
import TelegramGroupModal from '../components/TelegramGroupModal.vue';
import SubmissionDispatchModal from '../components/SubmissionDispatchModal.vue';
import { useUiStore } from '../stores/ui.js';
import { useAuthStore } from '../stores/auth.js';
import { useCatalogStore } from '../stores/catalog.js';

const route = useRoute();
const ui = useUiStore();
const auth = useAuthStore();
const catalog = useCatalogStore();

const isAdminRoute = computed(() => route.path.startsWith('/admin'));
const gmpQuotaExceeded = ref(false);

function handleGmpQuotaExceeded() {
  gmpQuotaExceeded.value = true;
}

onMounted(() => {
  auth.initSession();
  catalog.initializeCatalog();
  if (typeof window !== 'undefined') {
    window.addEventListener('gmp-quota-exceeded', handleGmpQuotaExceeded);
  }
});

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('gmp-quota-exceeded', handleGmpQuotaExceeded);
  }
});
</script>
