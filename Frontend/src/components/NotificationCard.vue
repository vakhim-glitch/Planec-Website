<template>
  <article
    data-testid="header-live-notif-item"
    :data-read="item.read ? 'true' : 'false'"
    class="planec-notif-card"
    :class="item.read ? 'planec-notif-card--read' : 'planec-notif-card--unread'"
    @click="emit('open', item)"
  >
    <!-- Clickable notification header + details (opens full detail modal & marks as read) -->
    <button
      type="button"
      class="planec-notif-card-trigger"
      :aria-label="`${ui.tx(item.titleEn, item.titleKh)} ${item.referenceCode}`"
      @click.stop="emit('open', item)"
    >
      <div class="planec-notif-card-top">
        <span class="planec-notif-card-title">
          {{ ui.tx(item.titleEn, item.titleKh) }}
        </span>
        <span class="planec-notif-card-ref">
          {{ item.referenceCode }}
        </span>
      </div>

      <p class="planec-notif-card-details">
        {{ item.subtitle }}
      </p>
    </button>

    <!-- Action Bar (individual controls stop propagation so actions never accidentally open modal or close dropdown) -->
    <div class="planec-notif-card-actions">
      <div class="planec-notif-card-channels">
        <a
          :href="item.gmailComposeUrl"
          target="_blank"
          rel="noopener noreferrer"
          data-testid="notif-card-gmail-btn"
          class="planec-notif-action-btn planec-notif-action-btn--gmail"
          @click.stop
        >
          <Mail class="w-3.5 h-3.5 shrink-0" />
          <span>Gmail</span>
        </a>

        <a
          :href="item.telegramDispatchUrl"
          target="_blank"
          rel="noopener noreferrer"
          data-testid="notif-card-telegram-btn"
          class="planec-notif-action-btn planec-notif-action-btn--telegram"
          @click.stop
        >
          <Send class="w-3.5 h-3.5 shrink-0" />
          <span>Telegram</span>
        </a>
      </div>

      <div class="planec-notif-card-meta">
        <span v-if="relativeTime" class="planec-notif-card-time">
          {{ relativeTime }}
        </span>

        <button
          v-if="!item.read"
          type="button"
          data-testid="notif-card-mark-read-btn"
          class="planec-notif-card-read-btn"
          @click.stop="emit('mark-read', item.id)"
        >
          <Check class="w-3.5 h-3.5 shrink-0" />
          <span>{{ ui.tx('Mark Read', 'អានរួច') }}</span>
        </button>

        <span v-else class="planec-notif-card-read-label">
          <CheckCheck class="w-3.5 h-3.5 shrink-0" />
          <span>{{ ui.tx('Read', 'បានអាន') }}</span>
        </span>
      </div>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue';
import { Check, CheckCheck, Mail, Send } from 'lucide-vue-next';
import { useUiStore } from '../stores/ui.js';

const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['open', 'mark-read']);
const ui = useUiStore();

const relativeTime = computed(() => {
  const raw = props.item?.createdAt;
  if (!raw) return '';
  const ts = new Date(raw).getTime();
  if (!Number.isFinite(ts) || ts <= 0) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return ui.tx('Just now', 'ឥឡូវនេះ');
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d`;
});
</script>
