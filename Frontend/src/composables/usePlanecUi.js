import { computed } from 'vue';
import { useUiStore } from '../stores/ui.js';
import { useAuthStore } from '../stores/auth.js';
import { useCartStore } from '../stores/cart.js';

/**
 * Shared Vue 3 composable exposing theme, bilingual copy helper,
 * authenticated role state, and quotation cart helpers.
 */
export function usePlanecUi() {
  const ui = useUiStore();
  const auth = useAuthStore();
  const cart = useCartStore();

  const isDark = computed(() => ui.theme === 'dark');
  const language = computed(() => ui.language);
  const cartCount = computed(() => cart.itemCount);
  const isStaff = computed(() => auth.isStaff);

  return {
    ui,
    auth,
    cart,
    tx: ui.tx,
    isDark,
    language,
    cartCount,
    isStaff,
  };
}
