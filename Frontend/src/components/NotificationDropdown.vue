<template>
  <div ref="rootRef" class="relative order-1 md:order-3">
    <!-- Notification Bell Trigger Button -->
    <button
      type="button"
      data-testid="header-notifications-btn"
      aria-haspopup="true"
      :aria-expanded="isOpen ? 'true' : 'false'"
      :aria-label="
        unreadBadgeCount > 0
          ? ui.tx(`View notifications (${formattedUnreadBadge} unread)`, `មើលការជូនដំណឹង (${formattedUnreadBadge} មិនទាន់អាន)`)
          : ui.tx('View notifications', 'មើលការជូនដំណឹង')
      "
      :title="ui.tx('Notifications', 'ការជូនដំណឹង')"
      class="planec-utility-circle relative w-8 h-8 md:w-9 md:h-9 lg:w-10 lg:h-10 rounded-full md:border md:border-slate-200/90 md:bg-white hover:bg-slate-100 md:hover:bg-slate-50 text-slate-600 dark:text-slate-200 flex items-center justify-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
      @click.stop="togglePanel"
    >
      <Bell class="w-[17px] h-[17px] md:w-4 md:h-4" />
      <span
        v-if="unreadBadgeCount > 0"
        data-testid="header-notif-count"
        class="planec-notif-bell-badge"
        :class="{ 'planec-notif-bell-badge--pulse': notificationsStore.badgePulse }"
      >
        {{ formattedUnreadBadge }}
      </span>
    </button>

    <!-- Dropdown Panel with Smooth Fade-in & Slide-down Animation -->
    <Transition name="planec-notif-dropdown">
      <section
        v-if="isOpen"
        data-testid="header-notifications-popover"
        role="dialog"
        aria-modal="false"
        :aria-label="ui.tx('Notifications panel', 'ផ្ទាំងការជូនដំណឹង')"
        class="planec-notif-panel"
        @click.stop
      >
        <!-- Header -->
        <header class="planec-notif-header">
          <div class="planec-notif-header-left">
            <h2 class="planec-notif-title">
              {{ ui.tx('Notifications', 'ការជូនដំណឹង') }}
            </h2>
            <span
              data-testid="header-notif-popover-count"
              class="planec-notif-count-badge"
              :class="
                unreadBadgeCount > 0
                  ? 'planec-notif-count-badge--active'
                  : 'planec-notif-count-badge--zero'
              "
            >
              {{ formattedUnreadBadge }}
            </span>
          </div>

          <div class="planec-notif-header-actions">
            <button
              v-if="notificationsStore.unreadCount > 0"
              type="button"
              data-testid="header-notif-mark-read-btn"
              class="planec-notif-header-btn planec-notif-header-btn--mark"
              @click.stop="handleMarkAllRead"
            >
              <CheckCheck class="w-3.5 h-3.5 shrink-0" />
              <span>{{ ui.tx('Mark Read', 'អានទាំងអស់') }}</span>
            </button>

            <button
              v-if="notificationsStore.totalCount > 0"
              type="button"
              data-testid="header-notif-reset-btn"
              class="planec-notif-header-btn planec-notif-header-btn--reset"
              @click.stop="confirmResetOpen = !confirmResetOpen"
            >
              <RotateCcw class="w-3.5 h-3.5 shrink-0" />
              <span>{{ ui.tx('Reset', 'កំណត់ឡើងវិញ') }}</span>
            </button>
          </div>
        </header>

        <!-- Inline Reset Confirmation Dialog (keeps panel open & prevents accidental clearing) -->
        <Transition name="planec-notif-confirm">
          <div
            v-if="confirmResetOpen"
            data-testid="notif-reset-confirm-dialog"
            role="alertdialog"
            aria-labelledby="notif-reset-title"
            class="planec-notif-confirm"
            @click.stop
          >
            <div class="planec-notif-confirm-copy">
              <div id="notif-reset-title" class="planec-notif-confirm-title">
                {{ ui.tx('Clear all notifications?', 'សម្អាតការជូនដំណឹងទាំងអស់មែនទេ?') }}
              </div>
              <p class="planec-notif-confirm-desc">
                {{
                  ui.tx(
                    'This resets your notification list to 00. Existing quotation and inquiry records remain saved.',
                    'វានឹងសម្អាតបញ្ជីការជូនដំណឹងទៅ 00។ ទិន្នន័យសម្រង់តម្លៃ និងសំណួរនៅតែរក្សាទុកដដែល។'
                  )
                }}
              </p>
            </div>
            <div class="planec-notif-confirm-actions">
              <button
                type="button"
                data-testid="notif-reset-cancel-btn"
                class="planec-notif-confirm-btn planec-notif-confirm-btn--cancel"
                @click.stop="confirmResetOpen = false"
              >
                {{ ui.tx('Cancel', 'បោះបង់') }}
              </button>
              <button
                type="button"
                data-testid="notif-reset-confirm-btn"
                class="planec-notif-confirm-btn planec-notif-confirm-btn--danger"
                @click.stop="confirmReset"
              >
                {{ ui.tx('Confirm Reset', 'បញ្ជាក់ការសម្អាត') }}
              </button>
            </div>
          </div>
        </Transition>

        <!-- Scrollable Content Body -->
        <div class="planec-notif-body">
          <!-- Loading State -->
          <div
            v-if="notificationsStore.loading && notificationsStore.items.length === 0"
            data-testid="notif-state-loading"
            class="planec-notif-loading"
            aria-busy="true"
          >
            <div class="planec-notif-loading-row">
              <Loader2 class="w-4 h-4 animate-spin shrink-0" />
              <span>{{ ui.tx('Syncing notifications…', 'កំពុងផ្ទុកការជូនដំណឹង…') }}</span>
            </div>
            <div v-for="n in 2" :key="n" class="planec-notif-skeleton">
              <div class="planec-notif-skeleton-top">
                <div class="planec-notif-skeleton-bar planec-notif-skeleton-bar--title" />
                <div class="planec-notif-skeleton-bar planec-notif-skeleton-bar--ref" />
              </div>
              <div class="planec-notif-skeleton-bar planec-notif-skeleton-bar--sub" />
              <div class="planec-notif-skeleton-btns">
                <div class="planec-notif-skeleton-btn" />
                <div class="planec-notif-skeleton-btn" />
              </div>
            </div>
          </div>

          <!-- Error State with Retry Option -->
          <div
            v-else-if="notificationsStore.error"
            data-testid="notif-state-error"
            role="alert"
            class="planec-notif-error"
          >
            <div class="planec-notif-error-icon">
              <AlertCircle class="w-5 h-5" />
            </div>
            <div class="planec-notif-error-content">
              <div class="planec-notif-error-title">
                {{ ui.tx('Unable to load notifications', 'មិនអាចផ្ទុកការជូនដំណឹងបានទេ') }}
              </div>
              <p class="planec-notif-error-msg">{{ notificationsStore.error }}</p>
            </div>
            <button
              type="button"
              data-testid="notif-retry-btn"
              class="planec-notif-retry-btn"
              @click.stop="retrySync"
            >
              <RefreshCw class="w-3.5 h-3.5 shrink-0" />
              <span>{{ ui.tx('Retry', 'ព្យាយាមម្តងទៀត') }}</span>
            </button>
          </div>

          <!-- Actionable Staff / Account Role Alerts -->
          <button
            v-if="auth.isStaff && auth.pendingResellerCount > 0"
            type="button"
            data-testid="header-notif-pending-resellers"
            class="planec-notif-card planec-notif-card--unread planec-notif-alert-card"
            @click="navigateFromNotification('/admin?tab=users')"
          >
            <div class="planec-notif-card-top">
              <span class="planec-notif-card-title">
                {{
                  ui.tx(
                    `${auth.pendingResellerCount} Pending Re-seller Approval(s)`,
                    `មានសំណើ Re-seller ចំនួន ${auth.pendingResellerCount} កំពុងរង់ចាំការអនុម័ត`
                  )
                }}
              </span>
              <span class="planec-notif-card-ref">ADMIN</span>
            </div>
            <p class="planec-notif-card-details">
              {{
                ui.tx(
                  'Review and approve or decline pending B2B reseller registrations.',
                  'ពិនិត្យ និងអនុម័ត ឬបដិសេធសំណើចុះឈ្មោះ Re-seller B2B។'
                )
              }}
            </p>
          </button>

          <button
            v-if="auth.isPendingReseller"
            type="button"
            data-testid="header-notif-user-pending"
            class="planec-notif-card planec-notif-card--unread planec-notif-alert-card"
            @click="navigateFromNotification('/account')"
          >
            <div class="planec-notif-card-top">
              <span class="planec-notif-card-title">
                {{ ui.tx('Re-seller Application Pending', 'សំណើគណនី Re-seller កំពុងរង់ចាំការអនុម័ត') }}
              </span>
              <span class="planec-notif-card-ref">ACCOUNT</span>
            </div>
            <p class="planec-notif-card-details">
              {{
                ui.tx(
                  'Waiting for PLANEC Admin or Staff approval. Click to view status.',
                  'កំពុងរង់ចាំការអនុម័តពី Admin ឬបុគ្គលិក PLANEC។ ចុចដើម្បីមើលស្ថានភាព។'
                )
              }}
            </p>
          </button>

          <!-- Populated Notification Cards -->
          <template v-if="notificationsStore.items.length > 0">
            <NotificationCard
              v-for="item in notificationsStore.items"
              :key="item.id"
              :item="item"
              @open="handleOpenNotification"
              @mark-read="handleMarkSingleRead"
            />
          </template>

          <!-- Empty State (Bell Icon + 00 + Friendly Copy) -->
          <div
            v-else-if="!notificationsStore.loading && !notificationsStore.error && !hasRoleBanner"
            data-testid="header-notif-empty-state"
            class="planec-notif-empty"
          >
            <div class="planec-notif-empty-icon-wrap">
              <Bell class="w-6 h-6" />
              <span class="planec-notif-empty-zero">00</span>
            </div>
            <div class="planec-notif-empty-title">
              {{ ui.tx('You are all caught up', 'មិនមានការជូនដំណឹងថ្មីទេ') }}
            </div>
            <p class="planec-notif-empty-desc">
              {{
                ui.tx(
                  'New product purchases, quotation requests, and customer inquiries will appear here with direct Gmail and Telegram actions.',
                  'ការបញ្ជាទិញផលិតផល សំណើសម្រង់តម្លៃ និងសំណួរអតិថិជនថ្មីៗនឹងបង្ហាញនៅទីនេះជាមួយប៊ូតុង Gmail និង Telegram។'
                )
              }}
            </p>
          </div>
        </div>

        <!-- Footer: Company Email & Telegram Contact -->
        <footer class="planec-notif-footer">
          <a
            :href="`mailto:${DISPATCH_GMAIL_TO}`"
            class="planec-notif-footer-link"
            @click.stop
          >
            <Mail class="w-3.5 h-3.5 shrink-0" />
            <span>{{ DISPATCH_GMAIL_TO }}</span>
          </a>

          <a
            :href="DISPATCH_TELEGRAM_URL"
            target="_blank"
            rel="noopener noreferrer"
            class="planec-notif-footer-link planec-notif-footer-link--accent"
            @click.stop
          >
            <Send class="w-3.5 h-3.5 shrink-0" />
            <span>t.me/Vaakhimm</span>
          </a>
        </footer>
      </section>
    </Transition>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import {
  AlertCircle,
  Bell,
  CheckCheck,
  Loader2,
  Mail,
  RefreshCw,
  RotateCcw,
  Send,
} from 'lucide-vue-next';
import { useAuthStore } from '../stores/auth.js';
import { useNotificationsStore } from '../stores/notifications.js';
import { useUiStore } from '../stores/ui.js';
import {
  DISPATCH_GMAIL_TO,
  DISPATCH_TELEGRAM_URL,
  formatTwoDigitCount,
} from '../utils/dispatchNotifications.js';
import NotificationCard from './NotificationCard.vue';

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['update:modelValue', 'opened']);

const ui = useUiStore();
const auth = useAuthStore();
const notificationsStore = useNotificationsStore();
const router = useRouter();

const rootRef = ref(null);
const confirmResetOpen = ref(false);

const isOpen = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
});

const hasRoleBanner = computed(() =>
  Boolean((auth.isStaff && auth.pendingResellerCount > 0) || auth.isPendingReseller)
);

const unreadBadgeCount = computed(() => notificationsStore.unreadCount);
const formattedUnreadBadge = computed(() => formatTwoDigitCount(unreadBadgeCount.value));

watch(isOpen, (open) => {
  if (!open) {
    confirmResetOpen.value = false;
  } else {
    emit('opened');
    notificationsStore.syncFromBackend({ isStaff: auth.isStaff });
  }
});

function togglePanel() {
  isOpen.value = !isOpen.value;
}

function handleMarkAllRead() {
  notificationsStore.markAllRead();
}

function handleMarkSingleRead(id) {
  notificationsStore.markRead(id);
}

function confirmReset() {
  confirmResetOpen.value = false;
  notificationsStore.clearNotificationsOnly();
  ui.showToast(ui.tx('Notifications cleared to 00.', 'បានសម្អាតការជូនដំណឹងទៅ 00។'));
}

function retrySync() {
  notificationsStore.syncFromBackend({ isStaff: auth.isStaff, force: true });
}

function handleOpenNotification(item) {
  notificationsStore.markRead(item.id);
  isOpen.value = false;
  notificationsStore.openPopup(item);
}

function navigateFromNotification(path) {
  isOpen.value = false;
  router.push(path);
}

function handleOutsideClick(event) {
  if (!isOpen.value) return;
  if (rootRef.value && !rootRef.value.contains(event.target)) {
    isOpen.value = false;
  }
}

function handleKeydown(event) {
  if (event.key === 'Escape' && isOpen.value) {
    if (confirmResetOpen.value) {
      confirmResetOpen.value = false;
    } else {
      isOpen.value = false;
    }
  }
}

onMounted(() => {
  document.addEventListener('mousedown', handleOutsideClick);
  document.addEventListener('keydown', handleKeydown);
});

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', handleOutsideClick);
  document.removeEventListener('keydown', handleKeydown);
});
</script>
