<template>
  <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
    <!-- Top Compact Search & Quick Filter Toolbar -->
    <div
      class="rounded-2xl border p-3 sm:p-3.5 flex flex-wrap lg:flex-nowrap items-center justify-between gap-3"
      :class="
        ui.darkMode
          ? 'bg-[#09182C] border-slate-700/75 text-slate-100'
          : 'bg-white border-slate-200 text-slate-900 shadow-xs'
      "
    >
      <!-- Part Number / Keyword Search -->
      <div class="relative flex-1 min-w-[200px] lg:max-w-md w-full sm:w-auto">
        <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          v-model="query"
          type="search"
          aria-label="Search hardware catalog"
          :placeholder="
            ui.tx(
              'Search by Part Number (e.g. N100.614, WM6406) or keyword...',
              'ស្វែងរកតាមលេខកូដ (ឧ. N100.614) ឬពាក្យគន្លឹះ...'
            )
          "
          class="w-full pl-10 pr-3.5 py-2.5 text-xs rounded-xl border focus:outline-none focus:ring-2 focus:ring-sky-500/40"
          :class="
            ui.darkMode
              ? 'bg-[#0C2038] border-slate-700/80 text-slate-100 placeholder-slate-400'
              : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400'
          "
        />
      </div>

      <!-- Right Controls: Filters Toggle (Mobile/Tablet) | In-Stock Only | Sort Select -->
      <div class="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full lg:w-auto">
        <button
          type="button"
          data-testid="shop-mobile-filter-toggle"
          :aria-expanded="mobileFiltersOpen"
          class="lg:hidden px-3 py-2 rounded-xl border text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          :class="
            mobileFiltersOpen || activeFilterCount > 0
              ? ui.darkMode
                ? 'bg-sky-500/15 border-cyan-400/70 text-cyan-300'
                : 'bg-sky-50 border-sky-400 text-sky-900'
              : ui.darkMode
                ? 'bg-[#0D213A] border-slate-700/80 text-slate-200 hover:border-sky-400/60 hover:text-white'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
          "
          @click="mobileFiltersOpen = !mobileFiltersOpen"
        >
          <SlidersHorizontal class="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span>{{ ui.tx('Filters', 'ច្រោះ') }}</span>
          <span
            v-if="activeFilterCount > 0"
            class="min-w-[18px] h-[18px] px-1 rounded-full bg-cyan-400 text-[#041628] text-[10px] font-black inline-flex items-center justify-center"
          >
            {{ activeFilterCount }}
          </span>
        </button>

        <button
          type="button"
          :aria-pressed="inStockOnly"
          class="px-3 sm:px-3.5 py-2 rounded-xl border text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          :class="
            inStockOnly
              ? ui.darkMode
                ? 'bg-emerald-500/15 border-emerald-400/70 text-emerald-300'
                : 'bg-emerald-50 border-emerald-400 text-emerald-900'
              : ui.darkMode
                ? 'bg-[#0D213A] border-slate-700/80 text-slate-200 hover:border-emerald-400/60 hover:text-white'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
          "
          @click="toggleInStockOnly"
        >
          <Check class="w-3.5 h-3.5" :class="inStockOnly ? 'text-emerald-400' : 'text-slate-400'" />
          <span>{{ ui.tx('In-Stock Only', 'មានក្នុងស្តុកប៉ុណ្ណោះ') }}</span>
        </button>

        <button
          v-if="pendingPriceCount > 0"
          type="button"
          data-testid="shop-wait-update-filter"
          :aria-pressed="waitForUpdateOnly"
          class="px-3 sm:px-3.5 py-2 rounded-xl border text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
          :class="
            waitForUpdateOnly
              ? ui.darkMode
                ? 'bg-amber-500/20 border-amber-400/70 text-amber-300'
                : 'bg-amber-50 border-amber-400 text-amber-900'
              : ui.darkMode
                ? 'bg-[#0D213A] border-slate-700/80 text-slate-200 hover:border-amber-400/60 hover:text-white'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
          "
          @click="toggleWaitForUpdateOnly"
        >
          <Clock class="w-3.5 h-3.5" :class="waitForUpdateOnly ? 'text-amber-500' : 'text-slate-400'" />
          <span>{{ ui.tx('Wait for Update', 'រង់ចាំតម្លៃ') }} ({{ pendingPriceCount }})</span>
        </button>

        <div class="relative inline-flex items-center ml-auto sm:ml-0">
          <ArrowUpDown class="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
          <select
            v-model="sortBy"
            aria-label="Sort products"
            class="pl-8 pr-7 py-2 text-xs font-extrabold rounded-xl border cursor-pointer focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            :class="
              ui.darkMode
                ? 'bg-[#0D213A] border-slate-700/80 text-white'
                : 'bg-slate-50 border-slate-200 text-slate-800'
            "
          >
            <option value="featured">{{ ui.tx('Most Popular', 'ពេញនិយមបំផុត') }}</option>
            <option value="price-asc">{{ ui.tx('Price: Low → High', 'តម្លៃ៖ ទាប → ខ្ពស់') }}</option>
            <option value="price-desc">{{ ui.tx('Price: High → Low', 'តម្លៃ៖ ខ្ពស់ → ទាប') }}</option>
            <option value="sku">{{ ui.tx('Part Number A–Z', 'លេខកូដ A–Z') }}</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Main 2-Column Layout: Left Filter Sidebar (collapsible on < lg) + Right Catalog Grid -->
    <div class="flex flex-col lg:flex-row items-start gap-6">
      <!-- Left Sticky Filter Catalog Sidebar -->
      <aside
        :class="[
          mobileFiltersOpen ? 'block' : 'hidden lg:block',
          'w-full lg:w-[272px] shrink-0 lg:sticky lg:top-28 rounded-2xl border p-5 space-y-6',
          ui.darkMode
            ? 'bg-[#09182C] border-slate-700/75 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900 shadow-xs',
        ]"
      >
        <!-- Sidebar Title + Reset All -->
        <div class="flex items-center justify-between gap-2 pb-3 border-b" :class="ui.darkMode ? 'border-slate-700/60' : 'border-slate-100'">
          <div class="flex items-center gap-2">
            <SlidersHorizontal class="w-4 h-4 text-cyan-400" />
            <h1 class="text-sm font-black tracking-tight">
              {{ ui.tx('Filter Catalog', 'ច្រោះផលិតផល') }}
            </h1>
          </div>
          <div class="flex items-center gap-3">
            <button
              type="button"
              class="text-xs font-extrabold transition cursor-pointer"
              :class="
                ui.darkMode
                  ? 'text-cyan-400 hover:text-cyan-300'
                  : 'text-sky-600 hover:text-sky-700'
              "
              @click="resetAll"
            >
              {{ ui.tx('Reset All', 'កំណត់ឡើងវិញ') }}
            </button>
            <button
              type="button"
              class="lg:hidden px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#0284c7] to-[#06b6d4] text-white text-[11px] font-extrabold cursor-pointer"
              @click="mobileFiltersOpen = false"
            >
              {{ ui.tx('Done', 'រួចរាល់') }}
            </button>
          </div>
        </div>

        <!-- BRAND List -->
        <div class="space-y-1.5">
          <h2 class="text-[11px] font-extrabold uppercase tracking-wider px-2" :class="ui.darkMode ? 'text-slate-400' : 'text-slate-500'">
            {{ ui.tx('Brand', 'ម៉ាកផលិតផល') }}
          </h2>
          <div class="space-y-1">
            <button
              type="button"
              class="w-full px-3 py-2 rounded-lg text-xs flex items-center justify-between transition cursor-pointer"
              :class="
                brandFilter === 'All'
                  ? ui.darkMode
                    ? 'bg-[#102A49] text-white font-extrabold border border-sky-400/35'
                    : 'bg-[#0B2A4A] text-white font-extrabold'
                  : ui.darkMode
                    ? 'text-slate-300 hover:bg-[#10243E] hover:text-white'
                    : 'text-slate-700 hover:bg-slate-100'
              "
              @click="brandFilter = 'All'"
            >
              <span>{{ ui.tx('All Brands', 'ម៉ាកទាំងអស់') }}</span>
              <span class="font-mono tabular-nums text-[11px] opacity-80">({{ catalog.shopProducts.length }})</span>
            </button>

            <button
              v-for="b in brandCounts"
              :key="b.name"
              type="button"
              class="w-full px-3 py-2 rounded-lg text-xs flex items-center justify-between transition cursor-pointer"
              :class="
                brandFilter === b.name
                  ? ui.darkMode
                    ? 'bg-[#102A49] text-white font-extrabold border border-sky-400/35'
                    : 'bg-[#0B2A4A] text-white font-extrabold'
                  : ui.darkMode
                    ? 'text-slate-300 hover:bg-[#10243E] hover:text-white'
                    : 'text-slate-700 hover:bg-slate-100'
              "
              @click="brandFilter = b.name"
            >
              <span class="truncate pr-2">{{ b.name }}</span>
              <span class="font-mono tabular-nums text-[11px] opacity-80 shrink-0">({{ b.count }})</span>
            </button>
          </div>
        </div>

        <!-- CATEGORY List -->
        <div class="space-y-1.5 pt-2 border-t" :class="ui.darkMode ? 'border-slate-700/60' : 'border-slate-100'">
          <h2 class="text-[11px] font-extrabold uppercase tracking-wider px-2" :class="ui.darkMode ? 'text-slate-400' : 'text-slate-500'">
            {{ ui.tx('Category', 'ប្រភេទផលិតផល') }}
          </h2>
          <div class="space-y-1">
            <button
              type="button"
              class="w-full px-3 py-2 rounded-lg text-xs flex items-center justify-between transition cursor-pointer"
              :class="
                categoryFilter === 'All'
                  ? ui.darkMode
                    ? 'bg-[#102A49] text-white font-extrabold border border-sky-400/35'
                    : 'bg-[#0B2A4A] text-white font-extrabold'
                  : ui.darkMode
                    ? 'text-slate-300 hover:bg-[#10243E] hover:text-white'
                    : 'text-slate-700 hover:bg-slate-100'
              "
              @click="categoryFilter = 'All'"
            >
              <span>{{ ui.tx('All Categories', 'ប្រភេទទាំងអស់') }}</span>
              <span class="font-mono tabular-nums text-[11px] opacity-80">({{ catalog.shopProducts.length }})</span>
            </button>

            <button
              v-for="cat in catalog.shopCategories"
              :key="cat.name"
              type="button"
              class="w-full px-3 py-2 rounded-lg text-xs flex items-center justify-between text-left transition cursor-pointer"
              :class="
                categoryFilter === cat.name
                  ? ui.darkMode
                    ? 'bg-[#102A49] text-white font-extrabold border border-sky-400/35'
                    : 'bg-[#0B2A4A] text-white font-extrabold'
                  : ui.darkMode
                    ? 'text-slate-300 hover:bg-[#10243E] hover:text-white'
                    : 'text-slate-700 hover:bg-slate-100'
              "
              @click="categoryFilter = cat.name"
            >
              <span class="truncate pr-2">{{ translateCategory(cat.name, ui.language) }}</span>
              <span class="font-mono tabular-nums text-[11px] opacity-80 shrink-0">({{ cat.count }})</span>
            </button>
          </div>
        </div>

        <!-- MAX PRICE Slider -->
        <div class="space-y-2.5 pt-3 border-t" :class="ui.darkMode ? 'border-slate-700/60' : 'border-slate-100'">
          <div class="flex items-center justify-between gap-2 text-xs">
            <label for="shop-max-price" class="font-bold" :class="ui.darkMode ? 'text-slate-200' : 'text-slate-700'">
              {{ ui.tx('Max Price:', 'តម្លៃអតិបរមា៖') }}
            </label>
            <span
              class="font-mono tabular-nums font-black"
              :class="ui.darkMode ? 'text-cyan-400' : 'text-sky-600'"
            >
              {{ formatUSD(maxPrice) }}
            </span>
          </div>

          <input
            id="shop-max-price"
            v-model.number="maxPrice"
            type="range"
            :min="MIN_PRICE"
            :max="MAX_PRICE_LIMIT"
            step="10"
            class="shop-price-slider w-full"
            :style="{ '--slider-pct': `${sliderFillPercent}%` }"
          />

          <div class="flex items-center justify-between text-[11px] font-mono tabular-nums" :class="ui.darkMode ? 'text-slate-400' : 'text-slate-500'">
            <span>${{ MIN_PRICE }}</span>
            <span>${{ MAX_PRICE_LIMIT.toLocaleString('en-US') }}</span>
          </div>
        </div>
      </aside>

      <!-- Right Main Content: Count Header + 3-Column Grid + Pagination -->
      <section class="flex-1 min-w-0 w-full space-y-4">
        <!-- Results Count + Page Counter -->
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs px-0.5">
          <div class="flex items-center gap-2.5 flex-wrap">
            <span class="font-semibold" :class="ui.darkMode ? 'text-slate-300' : 'text-slate-600'">
              {{
                ui.tx(
                  `Showing ${filteredProducts.length} SKUs matching criteria`,
                  `បង្ហាញ ${filteredProducts.length} ម៉ូដែលត្រូវនឹងលក្ខខណ្ឌ`
                )
              }}
            </span>
            <span
              v-if="auth.isReseller"
              class="text-[11px] font-extrabold"
              :class="ui.darkMode ? 'text-emerald-400' : 'text-emerald-700'"
            >
              · {{ ui.tx('Reseller Pricing Active', 'តម្លៃ Re-seller សកម្ម') }}
            </span>
          </div>

          <span class="font-mono tabular-nums font-semibold" :class="ui.darkMode ? 'text-slate-400' : 'text-slate-500'">
            {{ ui.tx(`Page ${page} of ${totalPages}`, `ទំព័រ ${page} នៃ ${totalPages}`) }}
          </span>
        </div>

        <!-- 3-Column Hardware Grid -->
        <div v-if="pagedProducts.length > 0" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          <ProductCard v-for="prod in pagedProducts" :key="prod.partNumber" :product="prod" />
        </div>

        <!-- Empty State -->
        <div
          v-else
          class="py-16 px-6 text-center rounded-2xl border space-y-3"
          :class="ui.darkMode ? 'bg-[#09182C] border-slate-700/75 text-slate-200' : 'bg-white border-slate-200 text-slate-700'"
        >
          <p class="text-sm font-bold">
            {{ ui.tx('No hardware SKUs match your current filters.', 'មិនមានផលិតផលត្រូវនឹងលក្ខខណ្ឌច្រោះបច្ចុប្បន្នទេ។') }}
          </p>
          <button
            type="button"
            class="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:to-[#0891b2] text-white text-xs font-extrabold cursor-pointer transition shadow-sm"
            @click="resetAll"
          >
            {{ ui.tx('Reset All Filters', 'សម្អាតការច្រោះទាំងអស់') }}
          </button>
        </div>

        <!-- Pagination Bar -->
        <div v-if="totalPages > 1" class="flex flex-wrap items-center justify-center gap-2 pt-4">
          <button
            type="button"
            :disabled="page <= 1"
            class="px-3.5 py-2 rounded-xl border text-xs font-extrabold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            :class="
              ui.darkMode
                ? 'bg-[#09182C] border-slate-700 text-slate-200 hover:bg-[#102A49]'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            "
            @click="goToPage(page - 1)"
          >
            {{ ui.tx('Previous', 'មុន') }}
          </button>

          <button
            v-for="p in visiblePageNumbers"
            :key="p"
            type="button"
            class="min-w-[36px] h-9 px-2.5 rounded-xl border text-xs font-extrabold font-mono tabular-nums transition cursor-pointer"
            :class="
              p === page
                ? 'bg-gradient-to-r from-[#0284c7] to-[#06b6d4] border-cyan-400/80 text-white shadow-[0_0_12px_rgba(34,211,238,0.45)]'
                : ui.darkMode
                  ? 'bg-[#09182C] border-slate-700 text-slate-300 hover:bg-[#102A49] hover:text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            "
            @click="goToPage(p)"
          >
            {{ p }}
          </button>

          <button
            type="button"
            :disabled="page >= totalPages"
            class="px-3.5 py-2 rounded-xl border text-xs font-extrabold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            :class="
              ui.darkMode
                ? 'bg-[#09182C] border-slate-700 text-slate-200 hover:bg-[#102A49]'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            "
            @click="goToPage(page + 1)"
          >
            {{ ui.tx('Next', 'បន្ទាប់') }}
          </button>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { ArrowUpDown, Check, Clock, Search, SlidersHorizontal } from 'lucide-vue-next';
import ProductCard from '../components/ProductCard.vue';
import { useUiStore } from '../stores/ui.js';
import { useAuthStore } from '../stores/auth.js';
import { useCatalogStore } from '../stores/catalog.js';
import { filterProducts, formatUSD } from '../utils/quotation.js';
import { getEffectiveUnitPrice, isPricePending } from '../utils/pricing.js';
import { translateCategory } from '../utils/i18n.js';

const MIN_PRICE = 10;
const MAX_PRICE_LIMIT = 25000;
const PREFERRED_BRAND_ORDER = ['Nexans', 'Siemon', 'LINK', 'PLANET', 'Finen', 'TYCO', 'HID', 'Softing', 'Softing / LinkXpert', 'Softing (LinkXpert)', 'Simplex', 'NITTAN'];

const route = useRoute();
const ui = useUiStore();
const auth = useAuthStore();
const catalog = useCatalogStore();

const query = ref(String(route.query.q || ''));
const brandFilter = ref(String(route.query.brand || 'All'));
const categoryFilter = ref(String(route.query.category || 'All'));
const inStockOnly = ref(false);
const waitForUpdateOnly = ref(false);
const maxPrice = ref(MAX_PRICE_LIMIT);
const sortBy = ref('featured');
const page = ref(1);
const pageSize = 12;
const mobileFiltersOpen = ref(false);

const pendingPriceCount = computed(
  () => catalog.shopProducts.filter((p) => isPricePending(p)).length
);

function toggleInStockOnly() {
  inStockOnly.value = !inStockOnly.value;
  if (inStockOnly.value) waitForUpdateOnly.value = false;
}

function toggleWaitForUpdateOnly() {
  waitForUpdateOnly.value = !waitForUpdateOnly.value;
  if (waitForUpdateOnly.value) inStockOnly.value = false;
}

const activeFilterCount = computed(() => {
  let count = 0;
  if (brandFilter.value !== 'All') count += 1;
  if (categoryFilter.value !== 'All') count += 1;
  if (maxPrice.value < MAX_PRICE_LIMIT) count += 1;
  if (waitForUpdateOnly.value) count += 1;
  return count;
});

watch(
  () => route.query,
  (q) => {
    if (q.q !== undefined) query.value = String(q.q || '');
    if (q.brand !== undefined) brandFilter.value = String(q.brand || 'All');
    if (q.category !== undefined) categoryFilter.value = String(q.category || 'All');
    page.value = 1;
  }
);

watch([query, brandFilter, categoryFilter, inStockOnly, waitForUpdateOnly, maxPrice, sortBy], () => {
  page.value = 1;
});

const sliderFillPercent = computed(() => {
  const pct = ((maxPrice.value - MIN_PRICE) / (MAX_PRICE_LIMIT - MIN_PRICE)) * 100;
  return Math.max(0, Math.min(100, pct));
});

const brandCounts = computed(() => {
  const counts = new Map();
  for (const p of catalog.shopProducts) {
    if (!p?.brand) continue;
    counts.set(p.brand, (counts.get(p.brand) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => {
      const idxA = PREFERRED_BRAND_ORDER.indexOf(a.name);
      const idxB = PREFERRED_BRAND_ORDER.indexOf(b.name);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.name.localeCompare(b.name);
    });
});

const filteredProducts = computed(() => {
  const effectiveMax = maxPrice.value < MAX_PRICE_LIMIT ? maxPrice.value : undefined;
  const list = filterProducts(
    catalog.shopProducts,
    query.value,
    brandFilter.value,
    categoryFilter.value,
    inStockOnly.value,
    false,
    effectiveMax,
    auth.isReseller
  );
  let copy = [...list];
  if (waitForUpdateOnly.value) {
    copy = copy.filter((p) => isPricePending(p));
  }
  if (sortBy.value === 'price-asc') {
    copy.sort((a, b) => {
      const aPend = isPricePending(a);
      const bPend = isPricePending(b);
      if (aPend !== bPend) return aPend ? 1 : -1;
      return (
        getEffectiveUnitPrice(a, auth.user, auth.isAuthenticated) -
        getEffectiveUnitPrice(b, auth.user, auth.isAuthenticated)
      );
    });
  } else if (sortBy.value === 'price-desc') {
    copy.sort((a, b) => {
      const aPend = isPricePending(a);
      const bPend = isPricePending(b);
      if (aPend !== bPend) return aPend ? 1 : -1;
      return (
        getEffectiveUnitPrice(b, auth.user, auth.isAuthenticated) -
        getEffectiveUnitPrice(a, auth.user, auth.isAuthenticated)
      );
    });
  } else if (sortBy.value === 'sku') {
    copy.sort((a, b) => a.partNumber.localeCompare(b.partNumber));
  }
  return copy;
});

const totalPages = computed(() => Math.max(1, Math.ceil(filteredProducts.value.length / pageSize)));
const pagedProducts = computed(() => {
  const start = (page.value - 1) * pageSize;
  return filteredProducts.value.slice(start, start + pageSize);
});

const visiblePageNumbers = computed(() => {
  const total = totalPages.value;
  const cur = page.value;
  const maxBtns = 5;
  let start = Math.max(1, cur - Math.floor(maxBtns / 2));
  let end = Math.min(total, start + maxBtns - 1);
  if (end - start + 1 < maxBtns) {
    start = Math.max(1, end - maxBtns + 1);
  }
  const nums = [];
  for (let i = start; i <= end; i++) nums.push(i);
  return nums;
});

function goToPage(nextPage) {
  const clamped = Math.max(1, Math.min(totalPages.value, nextPage));
  page.value = clamped;
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function resetAll() {
  query.value = '';
  brandFilter.value = 'All';
  categoryFilter.value = 'All';
  inStockOnly.value = false;
  waitForUpdateOnly.value = false;
  maxPrice.value = MAX_PRICE_LIMIT;
  sortBy.value = 'featured';
  page.value = 1;
}
</script>
