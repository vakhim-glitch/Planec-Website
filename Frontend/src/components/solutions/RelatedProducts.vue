<template>
  <section id="project-products" class="scroll-mt-24 space-y-4">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-black text-[#03142F] dark:text-white tracking-tight">
          {{ ui.tx('Products & Components Used', 'ផលិតផល និងគ្រឿងបន្លាស់ដែលប្រើប្រាស់') }}
        </h2>
        <p class="text-xs text-slate-500 dark:text-slate-300 mt-0.5">
          {{
            ui.tx(
              "Linked directly to PLANEC's verified product catalog with live stock and pricing.",
              'តភ្ជាប់ផ្ទាល់ទៅកាតាឡុកផលិតផលផ្លូវការរបស់ PLANEC ជាមួយស្តុក និងតម្លៃបច្ចុប្បន្ន។'
            )
          }}
        </p>
      </div>
      <RouterLink
        to="/shop"
        class="text-xs font-extrabold text-sky-700 dark:text-[#16D9F5] hover:underline"
      >
        {{ ui.tx('Browse Full Catalog →', 'មើលកាតាឡុកទាំងអស់ →') }}
      </RouterLink>
    </div>

    <div
      v-if="resolvedProducts.length === 0"
      class="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-sm text-slate-500 dark:text-slate-300"
    >
      {{
        ui.tx(
          'Contact PLANEC engineering for the recommended Bill of Materials (BOM) for this solution.',
          'សូមទាក់ទងវិស្វករ PLANEC ដើម្បីទទួលបានបញ្ជីឧបករណ៍ (BOM) ដែលណែនាំសម្រាប់ដំណោះស្រាយនេះ។'
        )
      }}
    </div>

    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <article
        v-for="item in resolvedProducts"
        :key="item.partNumber"
        class="rounded-2xl bg-white dark:bg-[#061C3D] border border-slate-200 dark:border-[#16D9F5]/20 hover:border-[#16D9F5] p-4 flex flex-col justify-between gap-4 transition"
      >
        <div class="flex items-start gap-3.5">
          <RouterLink
            :to="`/shop/${encodeURIComponent(item.partNumber)}`"
            class="w-20 h-20 rounded-xl product-studio-stage border border-slate-200 p-2 flex items-center justify-center shrink-0 overflow-hidden"
          >
            <img
              :src="item.image || '/logo.png'"
              :alt="item.name || item.partNumber"
              loading="lazy"
              class="max-w-full max-h-full object-contain"
            />
          </RouterLink>

          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2 text-[11px] font-bold">
              <span class="font-mono text-[#03142F] dark:text-[#16D9F5]">{{ item.partNumber }}</span>
              <span class="text-slate-400">·</span>
              <span class="text-slate-500 dark:text-slate-300 truncate">{{ item.brand }}</span>
            </div>

            <RouterLink :to="`/shop/${encodeURIComponent(item.partNumber)}`">
              <h3
                class="mt-1 text-xs sm:text-sm font-extrabold text-[#03142F] dark:text-white line-clamp-2 hover:text-sky-600 dark:hover:text-[#16D9F5] transition-colors"
              >
                {{ item.name || item.description }}
              </h3>
            </RouterLink>

            <div class="mt-2 flex items-baseline gap-2">
              <span class="text-sm font-black text-[#03142F] dark:text-cyan-300 tabular-nums">
                {{ formatUSD(getPrice(item)) }}
              </span>
              <span class="text-[10px] font-semibold text-slate-500 dark:text-slate-300">
                {{ priceLabel(item) }}
              </span>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-white/10">
          <RouterLink
            :to="`/shop/${encodeURIComponent(item.partNumber)}`"
            class="flex-1 text-center px-3 py-2 rounded-lg border border-slate-200 dark:border-[#16D9F5]/35 text-xs font-bold text-[#03142F] dark:text-sky-100 hover:border-[#16D9F5] transition"
          >
            {{ ui.tx('Product Details', 'ព័ត៌មានលម្អិត') }}
          </RouterLink>
          <button
            type="button"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:to-[#0891b2] text-white text-xs font-extrabold transition cursor-pointer"
            @click="addToCart(item, $event)"
          >
            <ShoppingCart class="w-3.5 h-3.5" />
            <span>{{ ui.tx('Add', 'បន្ថែម') }}</span>
          </button>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue';
import { ShoppingCart } from 'lucide-vue-next';
import { useCatalogStore } from '../../stores/catalog.js';
import { useAuthStore } from '../../stores/auth.js';
import { useCartStore } from '../../stores/cart.js';
import { useUiStore } from '../../stores/ui.js';
import { getDisplayPriceInfo } from '../../utils/pricing.js';
import { formatUSD } from '../../utils/quotation.js';
import { flyProductToBasket } from '../../utils/flyToCart.js';

const props = defineProps({
  partNumbers: { type: Array, default: () => [] },
  apiProducts: { type: Array, default: () => [] },
});

const catalog = useCatalogStore();
const auth = useAuthStore();
const cart = useCartStore();
const ui = useUiStore();

const resolvedProducts = computed(() => {
  const bySku = new Map();
  for (const p of catalog.products || []) {
    if (p?.partNumber) bySku.set(String(p.partNumber).toLowerCase(), p);
  }

  const results = [];
  const seen = new Set();

  for (const sku of props.partNumbers || []) {
    const match = bySku.get(String(sku || '').toLowerCase());
    if (match && !seen.has(match.partNumber)) {
      seen.add(match.partNumber);
      results.push(match);
    }
  }

  for (const ap of props.apiProducts || []) {
    const key = String(ap?.partNumber || '').toLowerCase();
    const match = bySku.get(key) || ap;
    if (match?.partNumber && !seen.has(match.partNumber)) {
      seen.add(match.partNumber);
      results.push(match);
    }
  }

  return results;
});

function getPrice(item) {
  return getDisplayPriceInfo(item, auth.user, auth.isAuthenticated).activePrice;
}

function priceLabel(item) {
  return getDisplayPriceInfo(item, auth.user, auth.isAuthenticated).isResellerPricing
    ? ui.tx('Reseller', 'តម្លៃដៃគូលក់បន្ត')
    : ui.tx('List Price', 'តម្លៃស្តង់ដារ');
}

function addToCart(item, event) {
  flyProductToBasket({
    sourceEl: event?.currentTarget || null,
    imageUrl: item?.image || '',
    label: item?.partNumber || '',
  });
  cart.addItem(item, 1);
  ui.showToast(
    ui.tx(
      `Added ${item.partNumber} to quotation cart`,
      `បានបន្ថែម ${item.partNumber} ទៅក្នុងកន្ត្រកសម្រង់តម្លៃ`
    ),
    'success'
  );
}
</script>
