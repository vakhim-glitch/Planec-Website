<template>
  <nav
    aria-label="Mobile navigation"
    data-testid="mobile-bottom-bar"
    class="planec-mobile-bottom-bar md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#071526]/95 backdrop-blur-md border-t border-slate-200/90 dark:border-[#1c3554] px-1.5 pt-1 pb-[max(0.4rem,env(safe-area-inset-bottom))] shadow-[0_-8px_28px_rgba(2,11,31,0.28)]"
  >
    <div class="grid grid-cols-5 items-center max-w-md mx-auto">
      <!-- 1. Home -->
      <RouterLink
        to="/"
        data-testid="mobile-tab-home"
        class="relative flex flex-col items-center justify-center gap-1 min-h-[48px] px-1 rounded-xl text-[10px] font-bold transition-colors"
        :class="
          isHomeActive
            ? 'text-sky-600 dark:text-cyan-400'
            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
        "
      >
        <Home class="w-[19px] h-[19px]" :stroke-width="isHomeActive ? 2.25 : 1.8" />
        <span class="leading-none">{{ ui.tx('Home', 'ដើម') }}</span>
      </RouterLink>

      <!-- 2. Products -->
      <RouterLink
        to="/products"
        data-testid="mobile-tab-products"
        class="relative flex flex-col items-center justify-center gap-1 min-h-[48px] px-1 rounded-xl text-[10px] font-bold transition-colors"
        :class="
          isProductsActive
            ? 'text-sky-600 dark:text-cyan-400'
            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
        "
      >
        <Box class="w-[19px] h-[19px]" :stroke-width="isProductsActive ? 2.25 : 1.8" />
        <span class="leading-none">{{ ui.tx('Products', 'ផលិតផល') }}</span>
      </RouterLink>

      <!-- 3. Solutions -->
      <RouterLink
        to="/solutions"
        data-testid="mobile-tab-solutions"
        class="relative flex flex-col items-center justify-center gap-1 min-h-[48px] px-1 rounded-xl text-[10px] font-bold transition-colors"
        :class="
          isSolutionsActive
            ? 'text-sky-600 dark:text-cyan-400'
            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
        "
      >
        <Lightbulb class="w-[19px] h-[19px]" :stroke-width="isSolutionsActive ? 2.25 : 1.8" />
        <span class="leading-none">{{ ui.tx('Solutions', 'ដំណោះស្រាយ') }}</span>
      </RouterLink>

      <!-- 4. Contact -->
      <RouterLink
        to="/contact"
        data-testid="mobile-tab-contact"
        class="relative flex flex-col items-center justify-center gap-1 min-h-[48px] px-1 rounded-xl text-[10px] font-bold transition-colors"
        :class="
          isContactActive
            ? 'text-sky-600 dark:text-cyan-400'
            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
        "
      >
        <Phone class="w-[19px] h-[19px]" :stroke-width="isContactActive ? 2.25 : 1.8" />
        <span class="leading-none">{{ ui.tx('Contact', 'ទំនាក់ទំនង') }}</span>
      </RouterLink>

      <!-- 5. Cart -->
      <button
        type="button"
        data-testid="mobile-tab-cart"
        :aria-label="ui.tx('Open quotation cart', 'បើកកន្ត្រកសម្រង់តម្លៃ')"
        class="relative flex flex-col items-center justify-center gap-1 min-h-[48px] px-1 rounded-xl text-[10px] font-bold transition-colors cursor-pointer"
        :class="
          isCartActive
            ? 'text-sky-600 dark:text-cyan-400'
            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
        "
        @click="ui.openCartDrawer()"
      >
        <span
          data-testid="mobile-tab-cart-icon"
          class="relative inline-flex items-center justify-center rounded-full p-0.5"
        >
          <ShoppingCart class="w-[19px] h-[19px]" :stroke-width="isCartActive ? 2.25 : 1.8" />
          <span
            v-if="cart.itemCount > 0"
            data-testid="mobile-bottom-cart-count"
            class="planec-cart-badge absolute -top-1.5 -right-2.5 min-w-4 h-4 px-1 rounded-full bg-cyan-400 text-[#041628] text-[9px] font-black tabular-nums flex items-center justify-center shadow-[0_0_8px_rgba(34,211,238,0.65)]"
          >
            {{ cart.itemCount }}
          </span>
        </span>
        <span class="leading-none">{{ ui.tx('Cart', 'កន្ត្រក') }}</span>
      </button>
    </div>
  </nav>
</template>

<script setup>
import { computed } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { Box, Home, Lightbulb, Phone, ShoppingCart } from 'lucide-vue-next';
import { useCartStore } from '../stores/cart.js';
import { useUiStore } from '../stores/ui.js';

const route = useRoute();
const ui = useUiStore();
const cart = useCartStore();

const isHomeActive = computed(() => route.path === '/');
const isProductsActive = computed(
  () => route.path.startsWith('/products') || route.path.startsWith('/shop')
);
const isSolutionsActive = computed(() => route.path.startsWith('/solutions'));
const isContactActive = computed(
  () => route.path.startsWith('/contact') || route.path.startsWith('/about')
);
const isCartActive = computed(
  () => Boolean(ui.cartDrawerOpen || route.path.startsWith('/cart'))
);
</script>
