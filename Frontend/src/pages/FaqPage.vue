<template>
  <div class="bg-[#F8FAFC] dark:bg-[#071525] text-slate-900 dark:text-slate-100 transition-colors min-h-[75vh]">
    <!-- CLASSIC 4:1 BANNER -->
    <PageBannerCarousel
      :slides="PAGE_BANNERS.aboutUs"
      aria-label="PLANEC Knowledge Base Banner"
      sr-heading="Knowledge Base & Client Support"
    />

    <!-- COMPACT HEADER & SEARCH STRIP -->
    <section class="bg-white dark:bg-[#081627] border-b border-slate-200/80 dark:border-slate-800/80">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9 space-y-5">
        <div class="max-w-3xl space-y-2">
          <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#0074C8] dark:text-sky-400">
            <RouterLink to="/about" class="hover:underline">{{ ui.tx('About Us', 'អំពីយើង') }}</RouterLink>
            <span class="text-slate-400">/</span>
            <span>{{ ui.tx('Knowledge Base & FAQ', 'មជ្ឈមណ្ឌលចំណេះដឹង & FAQ') }}</span>
          </div>
          <h1 class="text-2xl sm:text-4xl font-black tracking-tight text-[#0B2A4A] dark:text-white leading-tight">
            {{ ui.tx('Knowledge Base & Client Support', 'មជ្ឈមណ្ឌលចំណេះដឹង & ជំនួយអតិថិជន') }}
          </h1>
          <p class="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            {{
              ui.tx(
                'Find clear answers about PLANEC, our product catalog, quotation workflow, reseller accounts, technology solutions, and technical documentation.',
                'ស្វែងរកចម្លើយច្បាស់លាស់អំពី PLANEC កាតាឡុកផលិតផល ដំណើរការសម្រង់តម្លៃ គណនីលក់បន្ត ដំណោះស្រាយ និងឯកសារបច្ចេកទេស។'
              )
            }}
          </p>
        </div>

        <!-- Search Bar -->
        <div class="max-w-2xl relative">
          <Search class="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            v-model="searchQuery"
            type="search"
            data-testid="faq-page-search-input"
            aria-label="Search frequently asked questions"
            :placeholder="ui.tx('Search questions about quotations, reseller accounts, solutions, datasheets...', 'ស្វែងរកសំណួរអំពីសម្រង់តម្លៃ គណនីលក់បន្ត ដំណោះស្រាយ ឯកសារ...')"
            class="w-full pl-11 pr-10 py-3 rounded-xl bg-slate-50 dark:bg-[#0D2138] text-slate-900 dark:text-white placeholder:text-slate-400 text-sm border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0074C8]"
          />
          <button
            v-if="searchQuery"
            type="button"
            aria-label="Clear search"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white text-xs font-bold px-2 py-1 cursor-pointer"
            @click="searchQuery = ''"
          >
            ✕
          </button>
        </div>
      </div>
    </section>

    <!-- MAIN KNOWLEDGE BASE WORKSPACE -->
    <section class="py-12 sm:py-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <!-- Category Filter Tabs -->
        <div class="flex flex-wrap items-center gap-2" role="tablist" aria-label="FAQ categories">
          <button
            type="button"
            role="tab"
            data-testid="faq-cat-all"
            :aria-selected="selectedCategory === 'all'"
            class="px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer whitespace-nowrap"
            :class="
              selectedCategory === 'all'
                ? 'bg-[#0B2A4A] text-white border-[#0B2A4A] dark:bg-gradient-to-r dark:from-[#0284c7] dark:to-[#06b6d4] dark:text-white dark:border-cyan-400'
                : 'bg-white dark:bg-[#0D2138] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#0074C8]'
            "
            @click="selectedCategory = 'all'"
          >
            {{ ui.tx('All Categories', 'គ្រប់ប្រភេទ') }} ({{ about.publishedFaqs.length }})
          </button>

          <button
            v-for="cat in about.faqCategories"
            :key="cat.slug"
            type="button"
            role="tab"
            :data-testid="`faq-cat-${cat.slug}`"
            :aria-selected="selectedCategory === cat.slug"
            class="px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer whitespace-nowrap"
            :class="
              selectedCategory === cat.slug
                ? 'bg-[#0B2A4A] text-white border-[#0B2A4A] dark:bg-gradient-to-r dark:from-[#0284c7] dark:to-[#06b6d4] dark:text-white dark:border-cyan-400'
                : 'bg-white dark:bg-[#0D2138] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#0074C8]'
            "
            @click="selectedCategory = cat.slug"
          >
            {{ translateFaqCategory(cat, ui.language).name }} ({{ countByCategory(cat.slug) }})
          </button>
        </div>

        <!-- Results Counter -->
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            {{ ui.tx(`Showing ${filteredList.length} of ${about.publishedFaqs.length} articles`, `បង្ហាញ ${filteredList.length} ក្នុងចំណោម ${about.publishedFaqs.length}`) }}
          </span>
          <button
            v-if="searchQuery || selectedCategory !== 'all'"
            type="button"
            class="font-bold text-[#0074C8] dark:text-sky-400 hover:underline cursor-pointer"
            @click="resetFilters"
          >
            {{ ui.tx('Reset filters', 'កំណត់តម្រងឡើងវិញ') }}
          </button>
        </div>

        <!-- Empty State -->
        <div
          v-if="filteredList.length === 0"
          data-testid="faq-empty-state"
          class="rounded-2xl bg-white dark:bg-[#0D2138] border border-slate-200 dark:border-slate-800 p-10 text-center space-y-3"
        >
          <HelpCircle class="w-10 h-10 text-slate-400 mx-auto" />
          <h2 class="text-base font-extrabold text-[#0B2A4A] dark:text-white">
            {{ ui.tx('No matching questions found', 'រកមិនឃើញសំណួរដែលត្រូវគ្នាទេ') }}
          </h2>
          <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {{ ui.tx(`We couldn't find an FAQ matching "${searchQuery}". Try another keyword or submit an inquiry directly to our team.`, `រកមិនឃើញចម្លើយសម្រាប់ "${searchQuery}" ទេ។`) }}
          </p>
          <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              class="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer"
              @click="resetFilters"
            >
              {{ ui.tx('Show All FAQs', 'បង្ហាញសំណួរទាំងអស់') }}
            </button>
            <RouterLink
              to="/contact"
              class="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] to-[#06b6d4] hover:from-[#0369a1] hover:to-[#0891b2] text-white text-xs font-extrabold"
            >
              {{ ui.tx('Submit an Inquiry', 'ផ្ញើសំណួរ') }}
            </RouterLink>
          </div>
        </div>

        <!-- FAQ Accordion List -->
        <div v-else class="space-y-3" data-testid="faq-accordion-list">
          <article
            v-for="faq in filteredList"
            :key="faq.id"
            class="rounded-2xl bg-white dark:bg-[#0D2138] border transition overflow-hidden"
            :class="
              openId === faq.id
                ? 'border-[#0074C8] dark:border-sky-500'
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
            "
          >
            <button
              type="button"
              class="w-full px-5 sm:px-6 py-4 sm:py-5 text-left flex items-start justify-between gap-4 cursor-pointer"
              :aria-expanded="openId === faq.id ? 'true' : 'false'"
              @click="toggleFaq(faq.id)"
            >
              <div class="space-y-1">
                <span class="block text-[11px] font-bold uppercase tracking-wider text-[#0074C8] dark:text-sky-400">
                  {{ faq.categoryName }}
                </span>
                <h2 class="text-sm sm:text-base font-extrabold text-[#0B2A4A] dark:text-white leading-snug">
                  {{ faq.question }}
                </h2>
              </div>
              <span
                class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-200"
                :class="
                  openId === faq.id
                    ? 'rotate-180 bg-[#0B2A4A] text-white dark:bg-sky-500 dark:text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                "
              >
                <ChevronDown class="w-4 h-4" />
              </span>
            </button>

            <div
              v-if="openId === faq.id"
              class="px-5 sm:px-6 pb-5 pt-1 border-t border-slate-100 dark:border-slate-800 space-y-4"
            >
              <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {{ faq.answer }}
              </p>

              <div v-if="faq.relatedLinks?.length" class="flex flex-wrap items-center gap-2 pt-1">
                <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {{ ui.tx('Related Pages:', 'ទំព័រពាក់ព័ន្ធ៖') }}
                </span>
                <RouterLink
                  v-for="link in faq.relatedLinks"
                  :key="link.to + link.label"
                  :to="link.to"
                  class="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-sky-950/60 text-xs font-bold text-[#0074C8] dark:text-sky-400 transition"
                >
                  <span>{{ link.label }}</span>
                  <ArrowRight class="w-3 h-3" />
                </RouterLink>
              </div>
            </div>
          </article>
        </div>

        <!-- CLIENT INQUIRY CTA -->
        <div
          data-testid="faq-inquiry-cta"
          class="rounded-3xl planec-cta-card p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
        >
          <div class="space-y-2 max-w-2xl">
            <h2 class="text-xl sm:text-2xl font-black tracking-tight planec-surface-title">
              {{ ui.tx("Couldn't find the answer you were looking for?", 'រកមិនឃើញចម្លើយដែលអ្នកកំពុងស្វែងរកមែនទេ?') }}
            </h2>
            <p class="text-xs sm:text-sm planec-surface-body leading-relaxed">
              {{
                ui.tx(
                  'Our Phnom Penh sales and technical team can assist with product specifications, custom Bills of Materials, reseller accounts, and project consultations.',
                  'ក្រុមលក់ និងបច្ចេកទេសនៅភ្នំពេញអាចជួយអ្នកបានអំពីព័ត៌មានផលិតផល BOM គណនីលក់បន្ត និងការប្រឹក្សាគម្រោង។'
                )
              }}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-3 shrink-0">
            <RouterLink
              to="/contact"
              class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-xs sm:text-sm font-extrabold shadow-[0_6px_18px_rgba(14,165,233,0.35)] transition whitespace-nowrap"
            >
              <span>{{ ui.tx('Contact Our Team', 'ទាក់ទងក្រុមការងារ') }}</span>
              <ArrowRight class="w-4 h-4" />
            </RouterLink>
            <RouterLink
              :to="{ path: '/contact', query: { type: 'General Inquiry' } }"
              class="inline-flex items-center gap-2 px-5 py-3 rounded-xl planec-secondary-btn text-xs sm:text-sm font-bold whitespace-nowrap"
            >
              <span>{{ ui.tx('Submit an Inquiry', 'ផ្ញើសំណួរ') }}</span>
            </RouterLink>
            <TelegramContactLink
              class="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#229ED9] hover:bg-[#1a8fc6] text-white text-xs sm:text-sm font-bold transition whitespace-nowrap cursor-pointer"
            >
              <Send class="w-4 h-4" />
              <span>Telegram</span>
            </TelegramContactLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { ArrowRight, ChevronDown, HelpCircle, Search, Send } from 'lucide-vue-next';
import PageBannerCarousel from '../components/PageBannerCarousel.vue';
import TelegramContactLink from '../components/TelegramContactLink.vue';
import { PAGE_BANNERS } from '../data/pageBanners.js';
import { useAboutStore } from '../stores/about.js';
import { useUiStore } from '../stores/ui.js';
import { filterFaqs } from '../utils/about.js';
import { translateFaqCategory, translateFaqItem } from '../utils/i18n.js';

const about = useAboutStore();
const ui = useUiStore();

const searchQuery = ref('');
const selectedCategory = ref('all');
const openId = ref('faq-1');

const localizedFaqs = computed(() =>
  (about.publishedFaqs || []).map((faq) => translateFaqItem(faq, ui.language))
);

const filteredList = computed(() =>
  filterFaqs(localizedFaqs.value, {
    category: selectedCategory.value,
    search: searchQuery.value,
    includeUnpublished: false,
  })
);

function countByCategory(slug) {
  return about.publishedFaqs.filter((f) => f.categorySlug === slug).length;
}

function toggleFaq(id) {
  openId.value = openId.value === id ? null : id;
}

function resetFilters() {
  searchQuery.value = '';
  selectedCategory.value = 'all';
}

onMounted(() => {
  about.loadPublicAbout();
  document.title = 'Knowledge Base & FAQ | PLANEC Co., Ltd';
  if (about.publishedFaqs.length > 0 && !openId.value) {
    openId.value = about.publishedFaqs[0].id;
  }
});
</script>
