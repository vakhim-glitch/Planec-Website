<template>
  <a
    v-if="!target.shouldPrompt && target.url"
    :href="target.url"
    target="_blank"
    rel="noopener noreferrer"
    :data-telegram-group="target.groupKey"
    :title="resolvedTitle"
    :aria-label="resolvedAriaLabel"
    v-bind="$attrs"
    @click="emit('action', $event)"
  >
    <slot />
  </a>
  <button
    v-else
    type="button"
    data-telegram-group="choose"
    :title="resolvedTitle"
    :aria-label="resolvedAriaLabel"
    v-bind="$attrs"
    @click="handleGuestClick"
  >
    <slot />
  </button>
</template>

<script setup>
import { computed } from 'vue';
import { useAuthStore } from '../stores/auth.js';
import { useUiStore } from '../stores/ui.js';
import { COMPANY_INFO } from '../data/planecData.js';
import { getTelegramGroupTarget } from '../utils/pricing.js';

defineOptions({
  inheritAttrs: false,
});

const props = defineProps({
  title: {
    type: String,
    default: '',
  },
  ariaLabel: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['action']);

const auth = useAuthStore();
const ui = useUiStore();

const target = computed(() =>
  getTelegramGroupTarget(auth.user, auth.isAuthenticated, {
    resellerUrl: COMPANY_INFO.telegramResellerGroup,
    nUserUrl: COMPANY_INFO.telegramNUserGroup,
  })
);

const resolvedTitle = computed(() => {
  if (props.title) return props.title;
  return ui.tx(target.value.labelEn, target.value.labelKh);
});

const resolvedAriaLabel = computed(() => {
  if (props.ariaLabel) return props.ariaLabel;
  return ui.tx(target.value.labelEn, target.value.labelKh);
});

function handleGuestClick(event) {
  emit('action', event);
  ui.openTelegramModal();
}
</script>
