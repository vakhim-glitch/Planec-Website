<template>
  <!-- 1. Floating Pop-up Alert Banner (visible when user asks/buys even after closing modal) -->
  <Transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="translate-y-2 opacity-0"
    enter-to-class="translate-y-0 opacity-100"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="translate-y-0 opacity-100"
    leave-to-class="translate-y-2 opacity-0"
  >
    <div
      v-if="notifications.floatingAlert && !notifications.activePopup"
      role="status"
      aria-live="polite"
      data-testid="live-floating-notification"
      class="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 w-[min(92vw,370px)] rounded-2xl border shadow-2xl p-3.5 bg-white dark:bg-[#0B1E34] border-sky-200 dark:border-sky-500/40 text-slate-900 dark:text-slate-100"
    >
      <div class="flex items-start gap-3">
        <div
          class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          :class="
            notifications.floatingAlert.kind === 'order'
              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
              : 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
          "
        >
          <ShoppingBag v-if="notifications.floatingAlert.kind === 'order'" class="w-4 h-4" />
          <MessageSquare v-else class="w-4 h-4" />
        </div>
        <div class="min-w-0 flex-1">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-extrabold truncate">
              {{ ui.tx(notifications.floatingAlert.titleEn, notifications.floatingAlert.titleKh) }}
            </span>
            <button
              type="button"
              aria-label="Dismiss notification"
              class="p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              @click="notifications.dismissFloatingAlert()"
            >
              <X class="w-3.5 h-3.5" />
            </button>
          </div>
          <p class="text-[11px] text-slate-600 dark:text-slate-300 truncate mt-0.5">
            {{ notifications.floatingAlert.subtitle }}
          </p>
          <div class="mt-2 flex items-center gap-2">
            <button
              type="button"
              class="text-[11px] font-extrabold text-sky-600 dark:text-cyan-400 hover:underline cursor-pointer"
              @click="notifications.openPopup(notifications.floatingAlert)"
            >
              {{ ui.tx('Open Gmail / Telegram Dispatch', 'បើកផ្ទាំងផ្ញើ Gmail / Telegram') }} →
            </button>
          </div>
        </div>
      </div>
    </div>
  </Transition>

  <!-- 2. Centered Pop-up Notification & Dispatch Modal -->
  <div
    v-if="popup"
    data-testid="submission-dispatch-modal"
    class="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-slate-950/70"
    role="dialog"
    aria-modal="true"
    aria-labelledby="dispatch-modal-title"
    @click="notifications.closePopup()"
  >
    <div
      class="w-full max-w-lg max-h-[92vh] rounded-2xl bg-white dark:bg-[#0B1C31] border border-slate-200 dark:border-sky-500/35 shadow-2xl overflow-hidden flex flex-col"
      @click.stop
    >
      <!-- Top Status Header -->
      <div
        class="px-5 py-4 flex items-center justify-between gap-3 shrink-0"
        :class="
          popup.kind === 'order'
            ? 'bg-gradient-to-r from-[#072B50] via-[#0B3B6B] to-[#0284c7] text-white'
            : 'bg-gradient-to-r from-[#0B2A4A] via-[#0E3A68] to-[#0ea5e9] text-white'
        "
      >
        <div class="flex items-center gap-3 min-w-0">
          <div
            class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border border-white/25"
            :class="popup.kind === 'order' ? 'bg-emerald-500/25 text-emerald-200' : 'bg-cyan-400/20 text-cyan-200'"
          >
            <CheckCircle2 class="w-5 h-5" />
          </div>
          <div class="min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <h2 id="dispatch-modal-title" class="text-sm sm:text-base font-black leading-tight truncate">
                {{ ui.tx(popup.titleEn, popup.titleKh) }}
              </h2>
              <span class="px-2 py-0.5 rounded-md bg-white/15 border border-white/25 font-mono text-[10.5px] font-bold tracking-wide">
                {{ popup.referenceCode }}
              </span>
            </div>
            <p class="text-[11px] text-sky-100/90 mt-0.5 truncate">
              {{
                ui.tx(
                  'Ready to send directly to PLANEC Gmail & Telegram Sales Desk',
                  'រួចរាល់សម្រាប់ផ្ញើផ្ទាល់ទៅកាន់ Gmail និង Telegram ផ្នែកលក់ PLANEC'
                )
              }}
            </p>
          </div>
        </div>

        <button
          type="button"
          data-testid="dispatch-modal-close-btn"
          aria-label="Close notification popup"
          class="p-1.5 rounded-lg text-sky-100 hover:text-white hover:bg-white/15 transition cursor-pointer shrink-0"
          @click="notifications.closePopup()"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Scrollable Body -->
      <div class="p-5 space-y-4 overflow-y-auto text-xs text-slate-800 dark:text-slate-100">
        <!-- Summary Card -->
        <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-[#081525] border border-slate-200 dark:border-slate-700/80 space-y-2">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <div class="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {{ ui.tx('Customer', 'អតិថិជន') }}
              </div>
              <div class="font-extrabold text-slate-900 dark:text-white truncate">
                {{ popup.customerName }}
              </div>
              <div class="text-[11px] text-slate-500 dark:text-slate-400 truncate">{{ popup.company }}</div>
            </div>
            <div>
              <div class="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {{ ui.tx('Contact', 'ទំនាក់ទំនង') }}
              </div>
              <div class="font-bold text-sky-700 dark:text-sky-300 truncate">{{ popup.phone }}</div>
              <div class="text-[11px] text-slate-500 dark:text-slate-400 truncate">{{ popup.email }}</div>
            </div>
          </div>

          <!-- Order Items Preview -->
          <div
            v-if="popup.kind === 'order' && popup.itemsPreview?.length"
            class="pt-2.5 border-t border-slate-200/80 dark:border-slate-700/70 space-y-1.5"
          >
            <div class="flex items-center justify-between text-[11px]">
              <span class="font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {{ ui.tx('Ordered Products', 'ផលិតផលដែលបានបញ្ជាទិញ') }} ({{ popup.itemCount }})
              </span>
              <span class="font-mono font-black text-emerald-700 dark:text-emerald-400 text-xs">
                {{ popup.totalFormatted }}
              </span>
            </div>
            <div
              v-for="item in popup.itemsPreview"
              :key="item.partNumber"
              class="flex items-center justify-between gap-2 text-[11px] py-1 px-2 rounded-lg bg-white dark:bg-[#0D2138] border border-slate-200/70 dark:border-slate-700/60"
            >
              <span class="font-mono font-bold text-slate-900 dark:text-slate-100 truncate">
                {{ item.partNumber }} <span class="font-sans font-normal text-slate-500 dark:text-slate-400">× {{ item.qty }} {{ item.unit }}</span>
              </span>
              <span class="font-mono font-bold text-sky-700 dark:text-sky-300 shrink-0">{{ item.lineTotal }}</span>
            </div>
          </div>

          <!-- Inquiry Subject & Preview -->
          <div
            v-else-if="popup.kind === 'inquiry'"
            class="pt-2.5 border-t border-slate-200/80 dark:border-slate-700/70 space-y-1"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="font-bold text-slate-900 dark:text-white truncate">{{ popup.topicSubject }}</span>
              <span
                v-if="popup.relatedPartNumber"
                class="px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300 font-mono text-[10px] font-bold shrink-0"
              >
                {{ popup.relatedPartNumber }}
              </span>
            </div>
            <p class="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
              {{ popup.messagePreview }}
            </p>
          </div>
        </div>

        <!-- Direct Dispatch Channels: Gmail + Telegram -->
        <div class="space-y-2.5">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {{ ui.tx('Send Immediately To', 'ផ្ញើភ្លាមៗទៅកាន់') }}
            </span>
            <span class="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
              <BellRing class="w-3.5 h-3.5" />
              {{ ui.tx('Logged to Notifications', 'បានកត់ត្រាក្នុងការជូនដំណឹង') }}
            </span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <!-- Gmail Button -->
            <a
              :href="popup.gmailComposeUrl"
              target="_blank"
              rel="noopener noreferrer"
              data-testid="dispatch-gmail-link"
              class="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#EA4335] hover:bg-[#d33426] text-white font-extrabold text-xs shadow-sm transition"
            >
              <Mail class="w-4 h-4 shrink-0" />
              <span class="truncate">{{ ui.tx('Send via Gmail', 'ផ្ញើតាម Gmail') }}</span>
              <ExternalLink class="w-3.5 h-3.5 shrink-0 opacity-85" />
            </a>

            <!-- Telegram Button -->
            <a
              :href="popup.telegramDispatchUrl"
              target="_blank"
              rel="noopener noreferrer"
              data-testid="dispatch-telegram-link"
              class="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#229ED9] hover:bg-[#1a8fc6] text-white font-extrabold text-xs shadow-sm transition"
            >
              <Send class="w-4 h-4 shrink-0" />
              <span class="truncate">{{ ui.tx('Send via Telegram', 'ផ្ញើតាម Telegram') }}</span>
              <ExternalLink class="w-3.5 h-3.5 shrink-0 opacity-85" />
            </a>
          </div>

          <!-- Destination Strip showing exact email & Telegram URL -->
          <div class="px-3 py-2.5 rounded-xl bg-sky-50/80 dark:bg-sky-950/40 border border-sky-200/80 dark:border-sky-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-[11px]">
            <div class="flex items-center gap-1.5 min-w-0">
              <Mail class="w-3.5 h-3.5 text-rose-500 shrink-0" />
              <span class="font-bold text-slate-600 dark:text-slate-300">Gmail:</span>
              <a
                :href="popup.mailtoUrl"
                data-testid="dispatch-mailto-link"
                class="font-mono font-bold text-[#0B2A4A] dark:text-sky-300 hover:underline truncate"
              >
                {{ popup.gmailTo }}
              </a>
            </div>
            <div class="flex items-center gap-1.5 min-w-0">
              <Send class="w-3.5 h-3.5 text-sky-500 shrink-0" />
              <span class="font-bold text-slate-600 dark:text-slate-300">Telegram:</span>
              <a
                :href="popup.telegramUrlBase"
                target="_blank"
                rel="noopener noreferrer"
                class="font-mono font-bold text-[#0B2A4A] dark:text-sky-300 hover:underline truncate"
              >
                {{ popup.telegramUrlBase }}
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer Actions -->
      <div class="px-5 py-3.5 bg-slate-50 dark:bg-[#081525] border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          data-testid="dispatch-copy-summary-btn"
          class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2138] hover:bg-slate-100 dark:hover:bg-[#132E4D] text-slate-700 dark:text-slate-200 text-xs font-bold transition cursor-pointer"
          @click="copySummary"
        >
          <Check v-if="copied" class="w-3.5 h-3.5 text-emerald-500" />
          <Copy v-else class="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
          <span>{{ copied ? ui.tx('Copied!', 'បានចម្លង!') : ui.tx('Copy Details', 'ចម្លងព័ត៌មាន') }}</span>
        </button>

        <div class="flex items-center gap-2">
          <button
            v-if="popup.kind === 'order' && popup.quotation"
            type="button"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-sky-300 dark:border-sky-500/50 bg-sky-50 dark:bg-sky-500/15 hover:bg-sky-100 dark:hover:bg-sky-500/25 text-sky-800 dark:text-sky-300 text-xs font-extrabold transition cursor-pointer"
            @click="openOrderPdf"
          >
            <FileText class="w-3.5 h-3.5" />
            <span>{{ ui.tx('View PDF', 'មើល PDF') }}</span>
          </button>
          <button
            type="button"
            class="px-4 py-2 rounded-xl bg-[#0B2A4A] hover:bg-[#133b66] text-white text-xs font-extrabold transition cursor-pointer"
            @click="notifications.closePopup()"
          >
            {{ ui.tx('Done', 'រួចរាល់') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import {
  BellRing,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  Mail,
  MessageSquare,
  Send,
  ShoppingBag,
  X,
} from 'lucide-vue-next';
import { useNotificationsStore } from '../stores/notifications.js';
import { useUiStore } from '../stores/ui.js';

const notifications = useNotificationsStore();
const ui = useUiStore();

const popup = computed(() => notifications.activePopup);
const copied = ref(false);

watch(popup, () => {
  copied.value = false;
});

async function copySummary() {
  if (!popup.value?.summaryText) return;
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(popup.value.summaryText);
      copied.value = true;
      setTimeout(() => {
        copied.value = false;
      }, 2200);
    }
  } catch {
    // Ignore clipboard permission errors in restricted frames
  }
}

function openOrderPdf() {
  if (popup.value?.quotation) {
    const q = popup.value.quotation;
    notifications.closePopup();
    ui.openPdfQuotation(q);
  }
}
</script>
