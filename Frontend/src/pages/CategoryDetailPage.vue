<template>
  <div class="min-h-[75vh] bg-[#F8FAFC] dark:bg-[#071729] text-slate-900 dark:text-slate-100 transition-colors">
    <!-- Category Header (Theme-Aware Light & Dark Mode) -->
    <section
      data-testid="category-detail-header"
      class="category-detail-header py-10 sm:py-12 px-4 sm:px-6 lg:px-8"
    >
      <div class="max-w-7xl mx-auto space-y-4">
        <nav class="category-detail-breadcrumb text-xs font-semibold flex items-center gap-2">
          <RouterLink to="/" class="category-detail-breadcrumb-link">{{ ui.tx('Home', 'ទំព័រដើម') }}</RouterLink>
          <span class="category-detail-breadcrumb-sep">/</span>
          <RouterLink to="/products" class="category-detail-breadcrumb-link">{{ ui.tx('Products', 'ផលិតផល') }}</RouterLink>
          <span class="category-detail-breadcrumb-sep">/</span>
          <span class="category-detail-breadcrumb-current font-bold">{{ category ? translateCategory(category.name, ui.language) : slug }}</span>
        </nav>

        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div class="space-y-2 max-w-2xl">
            <h1 class="category-detail-title text-2xl sm:text-3xl font-black tracking-tight">
              {{ category ? translateCategory(category.name, ui.language) : ui.tx('Category Not Found', 'រកមិនឃើញប្រភេទផលិតផល') }}
            </h1>
            <p v-if="category" class="category-detail-desc text-sm leading-relaxed">
              {{ translateCategoryDesc(category.name, category.shortDesc, ui.language) }}
            </p>
            <p v-else class="category-detail-desc text-sm leading-relaxed">
              {{ ui.tx('The requested product category does not exist or has been moved.', 'ប្រភេទផលិតផលដែលអ្នកស្នើសុំមិនមាន ឬត្រូវបានផ្លាស់ប្តូរ។') }}
            </p>
          </div>
          <span
            v-if="category"
            data-testid="category-detail-sku-badge"
            class="category-detail-sku-badge px-3.5 py-1.5 rounded-full text-xs font-extrabold self-start md:self-center whitespace-nowrap"
          >
            {{ filteredProducts.length }} {{ ui.tx('SKUs', 'ម៉ូដែល') }}
          </span>
        </div>
      </div>
    </section>

    <!-- Not Found State for Unknown Category Slug -->
    <section v-if="!category" class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
      <div class="p-10 rounded-2xl bg-white dark:bg-[#0B1C31] border border-slate-200 dark:border-slate-800 space-y-4">
        <p class="text-sm font-bold text-slate-700 dark:text-slate-200">
          {{ ui.tx('Browse all 9 PLANEC infrastructure categories in our product catalog.', 'ស្វែងរកប្រភេទផលិតផលហេដ្ឋារចនាសម្ព័ន្ធទាំង ៩ របស់ PLANEC ក្នុងកាតាឡុក។') }}
        </p>
        <RouterLink
          to="/products"
          class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B2A4A] dark:bg-sky-500 hover:bg-[#143d6b] dark:hover:bg-sky-400 text-white text-xs font-extrabold transition"
        >
          {{ ui.tx('Browse All Product Categories', 'មើលប្រភេទផលិតផលទាំងអស់') }}
        </RouterLink>
      </div>
    </section>

    <!-- Filters & Products -->
    <section v-else class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div
        data-testid="category-filter-bar"
        class="p-2.5 sm:p-3 rounded-2xl bg-white dark:bg-[#0B1C31] border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center gap-2.5 justify-between"
      >
        <div
          v-if="showBrandFilter"
          data-testid="category-brand-filters"
          class="flex items-center gap-1.5 overflow-x-auto flex-nowrap min-w-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <button
            type="button"
            :aria-pressed="selectedBrand === 'All'"
            class="px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0"
            :class="
              selectedBrand === 'All'
                ? 'bg-[#0B2A4A] dark:bg-sky-500 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
            "
            @click="selectedBrand = 'All'"
          >
            {{ ui.tx('All Brands', 'ម៉ាកទាំងអស់') }}
          </button>
          <button
            v-for="b in availableBrands"
            :key="b"
            type="button"
            :aria-pressed="selectedBrand === b"
            class="px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0"
            :class="
              selectedBrand === b
                ? 'bg-[#0B2A4A] dark:bg-sky-500 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
            "
            @click="selectedBrand = b"
          >
            {{ b }}
          </button>
        </div>

        <div
          v-else-if="showSubcategoryFilter"
          data-testid="category-subcategory-filters"
          class="flex items-center gap-1.5 overflow-x-auto flex-nowrap min-w-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <button
            type="button"
            :aria-pressed="selectedSubcategory === 'All'"
            class="px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0"
            :class="
              selectedSubcategory === 'All'
                ? 'bg-[#0B2A4A] dark:bg-sky-500 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
            "
            @click="selectedSubcategory = 'All'"
          >
            {{ ui.tx('All', 'ទាំងអស់') }}
          </button>
          <button
            v-for="sub in availableSubcategories"
            :key="sub"
            type="button"
            :title="translateSubcategory(sub, ui.language)"
            :aria-pressed="selectedSubcategory === sub"
            class="px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0"
            :class="
              selectedSubcategory === sub
                ? 'bg-[#0B2A4A] dark:bg-sky-500 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
            "
            @click="selectedSubcategory = sub"
          >
            {{ formatShortSubcategory(sub) }}
          </button>
        </div>

        <input
          v-model="searchQuery"
          type="search"
          :aria-label="ui.tx('Filter products', 'ស្វែងរកផលិតផល')"
          :placeholder="ui.tx('Filter by part number or keyword...', 'ស្វែងរកតាមលេខកូដ ឬពាក្យគន្លឹះ...')"
          class="px-3 py-1.5 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 w-full lg:w-56 xl:w-60 shrink-0"
        />
      </div>

      <!-- Secondary Subcategory Strip for Multi-Brand Categories -->
      <div
        v-if="showSecondarySubcategoryFilter"
        data-testid="category-multi-subcategory-filters"
        class="flex items-center gap-1.5 overflow-x-auto flex-nowrap pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <button
          type="button"
          :aria-pressed="selectedSubcategory === 'All'"
          class="px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 border"
          :class="
            selectedSubcategory === 'All'
              ? 'bg-sky-600 border-sky-600 text-white shadow-xs'
              : 'bg-white dark:bg-[#0B1C31] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-400'
          "
          @click="selectedSubcategory = 'All'"
        >
          {{ ui.tx('All Subcategories', 'ប្រភេទរងទាំងអស់') }} ({{ brandScopedProducts.length }})
        </button>
        <button
          v-for="sub in availableSubcategories"
          :key="sub"
          type="button"
          :title="translateSubcategory(sub, ui.language)"
          :aria-pressed="selectedSubcategory === sub"
          class="px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 border"
          :class="
            selectedSubcategory === sub
              ? 'bg-sky-600 border-sky-600 text-white shadow-xs'
              : 'bg-white dark:bg-[#0B1C31] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-400'
          "
          @click="selectedSubcategory = sub"
        >
          {{ formatShortSubcategory(sub) }} ({{ subcategoryCounts[sub] || 0 }})
        </button>
      </div>

      <div v-if="filteredProducts.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <ProductCard v-for="prod in filteredProducts" :key="prod.partNumber" :product="prod" mode="catalog" />
      </div>

      <div
        v-else
        class="py-16 text-center bg-white dark:bg-[#0B1C31] rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3"
      >
        <p class="text-sm font-bold text-slate-700 dark:text-slate-200">
          {{ ui.tx('No products found matching your filter.', 'មិនមានផលិតផលត្រូវនឹងការស្វែងរកទេ។') }}
        </p>
        <button
          type="button"
          class="px-4 py-2 rounded-xl bg-[#0B2A4A] dark:bg-sky-500 hover:bg-[#143d6b] dark:hover:bg-sky-400 text-white text-xs font-bold transition cursor-pointer"
          @click="resetFilters"
        >
          {{ ui.tx('Reset Filters', 'កំណត់ការច្រោះឡើងវិញ') }}
        </button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import ProductCard from '../components/ProductCard.vue';
import { useUiStore } from '../stores/ui.js';
import { useCatalogStore } from '../stores/catalog.js';
import { resolveCategoryBySlug } from '../utils/categoryFit.js';
import { translateCategory, translateCategoryDesc, translateSubcategory } from '../utils/i18n.js';

const route = useRoute();
const ui = useUiStore();
const catalog = useCatalogStore();

const selectedBrand = ref('All');
const selectedSubcategory = ref(String(route.query.sub || 'All'));
const searchQuery = ref('');

const slug = computed(() => String(route.params.slug || ''));
const category = computed(() => resolveCategoryBySlug(catalog.categories, slug.value));

const categoryProducts = computed(() => {
  if (!category.value) return [];
  return catalog.catalogProducts.filter((p) => p.category === category.value.name);
});

const availableBrands = computed(() =>
  Array.from(
    new Set(categoryProducts.value.map((p) => String(p.brand || '').trim()).filter(Boolean))
  ).sort()
);

const brandScopedProducts = computed(() => {
  if (availableBrands.value.length <= 1 || selectedBrand.value === 'All') {
    return categoryProducts.value;
  }
  return categoryProducts.value.filter((p) => p.brand === selectedBrand.value);
});

const availableSubcategories = computed(() => {
  const seen = new Set();
  const list = [];
  for (const p of brandScopedProducts.value) {
    const sub = String(p.subCategory || '').trim();
    if (sub && !seen.has(sub)) {
      seen.add(sub);
      list.push(sub);
    }
  }
  return list;
});

const subcategoryCounts = computed(() => {
  const map = {};
  for (const p of brandScopedProducts.value) {
    const sub = String(p.subCategory || '').trim();
    if (sub) map[sub] = (map[sub] || 0) + 1;
  }
  return map;
});

const showBrandFilter = computed(() => availableBrands.value.length > 1);
const showSubcategoryFilter = computed(
  () => availableBrands.value.length <= 1 && availableSubcategories.value.length > 0
);
const showSecondarySubcategoryFilter = computed(
  () => showBrandFilter.value && availableSubcategories.value.length > 1
);

function formatShortSubcategory(sub) {
  const localized = translateSubcategory(sub, ui.language);
  if (ui.language === 'KH') return localized;
  const catName = String(category.value?.name || '');
  if (catName === 'Network Switches') {
    return localized.replace(/\s+Switches$/i, '');
  }
  if (catName === 'Industrial Switches') {
    return localized.replace(/^Industrial\s+/i, '');
  }
  if (catName === 'Rack Cabinet') {
    return localized.replace(/\s+Racks$/i, '').replace(/^Rack\s+/i, '');
  }
  return localized;
}

const filteredProducts = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  const subcategoryActive = showSubcategoryFilter.value || showSecondarySubcategoryFilter.value;
  return categoryProducts.value.filter((p) => {
    if (showBrandFilter.value && selectedBrand.value !== 'All' && p.brand !== selectedBrand.value) {
      return false;
    }
    if (
      subcategoryActive &&
      selectedSubcategory.value !== 'All' &&
      String(p.subCategory || '').trim() !== selectedSubcategory.value
    ) {
      return false;
    }
    if (q) {
      return (
        p.partNumber.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        String(p.subCategory || '').toLowerCase().includes(q)
      );
    }
    return true;
  });
});

watch(selectedBrand, () => {
  if (
    selectedSubcategory.value !== 'All' &&
    !availableSubcategories.value.includes(selectedSubcategory.value)
  ) {
    selectedSubcategory.value = 'All';
  }
});

watch(
  () => [route.params.slug, route.query.sub],
  ([, subQuery]) => {
    selectedBrand.value = 'All';
    const nextSub = String(subQuery || '').trim();
    selectedSubcategory.value =
      nextSub && availableSubcategories.value.includes(nextSub) ? nextSub : 'All';
    searchQuery.value = '';
  }
);

function resetFilters() {
  selectedBrand.value = 'All';
  selectedSubcategory.value = 'All';
  searchQuery.value = '';
}
</script>
