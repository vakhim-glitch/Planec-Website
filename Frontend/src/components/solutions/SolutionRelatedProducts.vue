<template>
  <div data-testid="solution-related-products" class="space-y-6">
    <!-- Filter Bar -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-xs font-medium text-slate-500 dark:text-slate-400">
          {{ ui.tx('Showing', 'បង្ហាញ') }}
          <strong class="font-mono tabular-nums text-[#0B2A4A] dark:text-white">{{ products.length }}</strong>
          {{ ui.tx('catalog products', 'ផលិតផលក្នុងកាតាឡុក') }}
        </span>
        <span v-if="activeSubcategoryName" class="text-xs text-slate-400" aria-hidden="true">·</span>
        <span v-if="activeSubcategoryName" class="text-xs font-semibold text-sky-700 dark:text-sky-400">
          {{ activeSubcategoryName }}
        </span>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <select
          v-if="availableBrands.length > 1"
          :value="selectedBrand"
          :aria-label="ui.tx('Filter related products by brand', 'ច្រោះផលិតផលតាមម៉ាក')"
          class="px-3 py-2 rounded-lg text-xs font-semibold bg-white dark:bg-[#0B1C31] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
          @change="$emit('update:selectedBrand', $event.target.value)"
        >
          <option value="All">{{ ui.tx('All Brands', 'គ្រប់ម៉ាក') }}</option>
          <option v-for="b in availableBrands" :key="b" :value="b">{{ b }}</option>
        </select>

        <RouterLink
          to="/shop"
          class="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1C31] hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-[#0B2A4A] dark:text-slate-200 inline-flex items-center gap-1.5 transition whitespace-nowrap"
        >
          <span>{{ ui.tx('Browse Full Shop', 'មើលហាងទំនិញទាំងអស់') }}</span>
          <ArrowRight class="w-3.5 h-3.5" />
        </RouterLink>
      </div>
    </div>

    <!-- Product Grid (Reuses Real Existing Catalog Records — Zero Duplicates) -->
    <div
      v-if="products.length > 0"
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
    >
      <article
        v-for="prod in products"
        :key="prod.partNumber"
        class="group rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#0B1C31] overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-400/70"
      >
        <!-- Product Image -->
        <RouterLink
          :to="`/shop/${encodeURIComponent(prod.partNumber)}`"
          class="relative h-44 p-4 bg-slate-50 dark:bg-[#081728] flex items-center justify-center overflow-hidden"
        >
          <div class="product-studio-stage w-full h-full rounded-xl bg-white flex items-center justify-center p-2.5 border border-slate-200/70 dark:border-slate-700/40">
            <img
              v-if="!brokenImages[prod.partNumber] && prod.image"
              :src="prod.image"
              :alt="prod.description"
              loading="lazy"
              referrerpolicy="no-referrer"
              class="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-300"
              @error="brokenImages[prod.partNumber] = true"
            />
            <div v-else class="flex flex-col items-center justify-center gap-1 text-slate-400">
              <Package class="w-7 h-7 text-slate-300" />
              <span class="font-mono text-[10px] font-semibold">{{ prod.partNumber }}</span>
            </div>
          </div>
        </RouterLink>

        <!-- Product Info & Pricing -->
        <div class="p-4 flex-1 flex flex-col justify-between gap-4 border-t border-slate-100 dark:border-slate-800">
          <div class="space-y-1.5">
            <div class="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <span class="font-semibold text-[#0B2A4A] dark:text-sky-300">{{ prod.brand }}</span>
              <span aria-hidden="true">·</span>
              <span class="font-mono truncate">{{ prod.partNumber }}</span>
            </div>

            <RouterLink :to="`/shop/${encodeURIComponent(prod.partNumber)}`" class="block">
              <h4 class="text-sm font-bold text-slate-900 dark:text-white leading-snug line-clamp-2 min-h-[2.5rem] group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-colors">
                {{ prod.description }}
              </h4>
            </RouterLink>

            <div class="text-[11px] text-slate-500 dark:text-slate-400">
              {{ translateAvailability(prod.availability, ui.language) }}
              <template v-if="prod.moq > 1"> · MOQ {{ prod.moq }}</template>
            </div>
          </div>

          <!-- Respects Existing List Price / Reseller Price Rules -->
          <div class="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div class="flex items-baseline justify-between gap-2">
              <div>
                <div
                  class="text-[11px] font-semibold"
                  :class="
                    priceFor(prod).isResellerPrice
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-500 dark:text-slate-400'
                  "
                >
                  {{ ui.language === 'KH' ? priceFor(prod).labelKh : priceFor(prod).labelEn }}
                </div>
                <div class="flex items-baseline gap-2 mt-0.5">
                  <span class="text-lg font-black font-mono tabular-nums text-[#0B2A4A] dark:text-white">
                    {{ formatUSD(priceFor(prod).activePrice) }}
                  </span>
                  <span
                    v-if="priceFor(prod).isResellerPrice && priceFor(prod).listPrice > priceFor(prod).activePrice"
                    class="text-xs font-mono tabular-nums line-through text-slate-400"
                  >
                    {{ formatUSD(priceFor(prod).listPrice) }}
                  </span>
                </div>
              </div>
              <span class="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                / {{ translateUnit(prod.unit, ui.language).toLowerCase() }}
              </span>
            </div>

            <!-- View Product & Request Quotation Actions -->
            <div class="grid grid-cols-2 gap-2">
              <RouterLink
                :to="`/shop/${encodeURIComponent(prod.partNumber)}`"
                class="h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-[#0B2A4A] dark:text-slate-200 text-xs font-semibold inline-flex items-center justify-center transition whitespace-nowrap"
              >
                {{ ui.tx('View Product', 'មើលផលិតផល') }}
              </RouterLink>
              <button
                type="button"
                class="h-9 px-2.5 rounded-lg bg-[#0B2A4A] hover:bg-[#143d66] dark:bg-gradient-to-r dark:from-[#0284c7] dark:to-[#06b6d4] dark:hover:from-[#0369a1] dark:hover:to-[#0891b2] text-white text-xs font-bold inline-flex items-center justify-center gap-1 transition cursor-pointer whitespace-nowrap"
                @click="requestQuotation(prod, $event)"
              >
                <FileText class="w-3.5 h-3.5 shrink-0" />
                <span>{{ ui.tx('Request Quote', 'ស្នើតម្លៃ') }}</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>

    <!-- Empty State -->
    <div
      v-else
      class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1C31] p-10 text-center space-y-3"
    >
      <p class="text-sm font-semibold text-[#0B2A4A] dark:text-white">
        {{ ui.tx('No catalog products match this filter yet.', 'មិនទាន់មានផលិតផលត្រូវតាមការច្រោះនេះទេ។') }}
      </p>
      <div class="flex items-center justify-center gap-3">
        <button
          v-if="selectedBrand !== 'All'"
          type="button"
          class="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
          @click="$emit('update:selectedBrand', 'All')"
        >
          {{ ui.tx('Reset Brand Filter', 'កំណត់ការច្រោះឡើងវិញ') }}
        </button>
        <RouterLink
          to="/shop"
          class="px-4 py-2 rounded-lg bg-[#0B2A4A] text-white text-xs font-semibold"
        >
          {{ ui.tx('Explore All Products', 'មើលផលិតផលទាំងអស់') }}
        </RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive } from 'vue';
import { RouterLink } from 'vue-router';
import { ArrowRight, FileText, Package } from 'lucide-vue-next';
import { useAuthStore } from '../../stores/auth.js';
import { useCartStore } from '../../stores/cart.js';
import { useUiStore } from '../../stores/ui.js';
import { getDisplayPriceInfo } from '../../utils/pricing.js';
import { formatUSD } from '../../utils/quotation.js';
import { translateAvailability, translateUnit } from '../../utils/i18n.js';
import { flyProductToBasket } from '../../utils/flyToCart.js';

defineProps({
  products: { type: Array, default: () => [] },
  availableBrands: { type: Array, default: () => [] },
  selectedBrand: { type: String, default: 'All' },
  activeSubcategoryName: { type: String, default: '' },
});

defineEmits(['update:selectedBrand']);

const ui = useUiStore();
const auth = useAuthStore();
const cart = useCartStore();
const brokenImages = reactive({});

function priceFor(product) {
  return getDisplayPriceInfo(product, auth.user, auth.isAuthenticated);
}

function requestQuotation(product, event) {
  const minQty = Math.max(1, Number(product?.moq) || 1);
  flyProductToBasket({
    sourceEl: event?.currentTarget || null,
    imageUrl: product?.image || '',
    label: product?.partNumber || '',
  });
  cart.addItem(product, minQty);
  ui.openCartDrawer();
  ui.showToast(
    ui.tx(
      `Added ${product.partNumber} to your quotation request.`,
      `បានបន្ថែម ${product.partNumber} ទៅក្នុងសម្រង់តម្លៃរបស់អ្នក។`
    )
  );
}
</script>
