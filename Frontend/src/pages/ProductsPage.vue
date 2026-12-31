<template>
  <div>
    <!-- 4-Banner Corporate Hero Slider -->
    <PageBannerCarousel
      :slides="pageCms.getBannerSlides('products')"
      aria-label="PLANEC Products Banners"
      sr-heading="PLANEC IT Network, Cabling & Security Product Categories"
    />

    <!-- Categories Hub Grid (Synced with Home Page "Our Product") -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16">
      <div v-if="auth.isStaff" class="flex justify-end mb-4">
        <RouterLink
          to="/admin?tab=page-cms&page=products"
          data-testid="products-staff-edit-btn"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-[#0B2A4A] transition"
        >
          <Settings2 class="w-3.5 h-3.5 text-sky-600" />
          <span>{{ ui.tx('Edit Categories Hub', 'កែ Categories Hub') }}</span>
        </RouterLink>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="cat in catalog.categories"
          :key="cat.slug"
          :data-testid="`products-category-card-${cat.slug}`"
          class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition flex flex-col"
        >
          <div class="h-44 bg-slate-100 relative overflow-hidden">
            <img :src="cat.image" :alt="cat.name" class="w-full h-full object-cover" />
            <div class="absolute inset-0 bg-gradient-to-t from-[#0B2A4A]/80 via-transparent to-transparent flex items-end justify-between p-4">
              <h2 class="text-base font-extrabold text-white">
                {{ ui.language === 'KH' && cat.nameKh ? cat.nameKh : translateCategory(cat.name, ui.language) }}
              </h2>
              <span class="px-2.5 py-1 rounded-full bg-gradient-to-r from-[#0284c7] to-[#06b6d4] text-white text-[11px] font-black shrink-0 shadow-[0_2px_10px_rgba(14,165,233,0.45)]">
                {{ cat.count }} {{ ui.tx('SKUs', 'ម៉ូដែល') }}
              </span>
            </div>
          </div>

          <div class="p-5 flex-1 flex flex-col justify-between space-y-4">
            <div class="space-y-3">
              <p class="text-xs text-slate-600 leading-relaxed">
                {{ ui.language === 'KH' && cat.shortDescKh ? cat.shortDescKh : translateCategoryDesc(cat.name, cat.shortDesc, ui.language) }}
              </p>
              <div class="flex flex-wrap gap-1.5">
                <RouterLink
                  v-for="sub in cat.subcategories.slice(0, 5)"
                  :key="sub"
                  :to="{ path: `/products/${cat.slug}`, query: { sub } }"
                  class="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-sky-100 text-[10px] font-semibold text-slate-600 hover:text-sky-800 transition"
                >
                  {{ translateSubcategory(sub, ui.language) }}
                </RouterLink>
                <RouterLink
                  v-if="cat.subcategories.length > 5"
                  :to="`/products/${cat.slug}`"
                  class="px-2 py-0.5 rounded-md bg-sky-50 text-[10px] font-bold text-sky-700 hover:bg-sky-100 transition"
                >
                  +{{ cat.subcategories.length - 5 }} {{ ui.tx('more', 'ទៀត') }}
                </RouterLink>
              </div>
            </div>

            <div class="pt-3 border-t border-slate-100 flex items-center justify-between">
              <RouterLink
                :to="`/products/${cat.slug}`"
                class="text-xs font-extrabold text-[#0B2A4A] hover:text-sky-600 dark:hover:text-cyan-300 flex items-center gap-1"
              >
                {{ ui.tx('Open Category', 'បើកប្រភេទនេះ') }}
                <ArrowRight class="w-3.5 h-3.5" />
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { RouterLink } from 'vue-router';
import { ArrowRight, Settings2 } from 'lucide-vue-next';
import PageBannerCarousel from '../components/PageBannerCarousel.vue';
import { useAuthStore } from '../stores/auth.js';
import { useCatalogStore } from '../stores/catalog.js';
import { usePageCmsStore } from '../stores/pageCms.js';
import { useUiStore } from '../stores/ui.js';
import { translateCategory, translateCategoryDesc, translateSubcategory } from '../utils/i18n.js';

const ui = useUiStore();
const auth = useAuthStore();
const catalog = useCatalogStore();
const pageCms = usePageCmsStore();
</script>
