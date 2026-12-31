<template>
  <div class="space-y-6 sm:space-y-8 lg:space-y-12 pb-24 md:pb-10">
    <!-- 5-Banner Corporate Hero Slider (Responsive Mobile & Tablet + Unchanged 4:1 Desktop) -->
    <section
      aria-label="Featured PLANEC Solutions"
      data-testid="home-hero-slider"
      class="relative overflow-hidden bg-[#041529] text-white select-none"
      @mouseenter="isPaused = true"
      @mouseleave="isPaused = false"
      @touchstart.passive="onTouchStart"
      @touchend.passive="onTouchEnd"
    >
      <h1 class="sr-only">PLANEC — Enterprise IT Infrastructure, Fire Alarm, Security, Networking &amp; Structured Cabling Solutions</h1>

      <!-- =====================================================================
           1. TABLET & COMPUTER (>= 768px): Unchanged Full-Bleed 4:1 Corporate Artwork
           ===================================================================== -->
      <div
        data-testid="desktop-tablet-hero-stage"
        class="hidden md:block relative w-full max-w-[1920px] mx-auto aspect-[4/1] overflow-hidden bg-[#021224]"
      >
        <div
          v-for="(slide, idx) in heroSlides"
          :key="`desktop-${slide.id}`"
          :aria-hidden="idx !== currentSlide"
          :class="[
            'group absolute inset-0 block w-full h-full overflow-hidden transition-opacity duration-700 ease-in-out',
            idx === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none',
          ]"
        >
          <RouterLink
            :to="slide.ctaPath"
            :aria-label="`${slide.title} — ${slide.subtitle}. ${slide.ctaLabel}`"
            :tabindex="idx === currentSlide ? 0 : -1"
            class="block w-full h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <img
              :src="slide.image"
              :alt="slide.alt"
              width="1280"
              height="320"
              referrerpolicy="no-referrer"
              class="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.01]"
            />
          </RouterLink>

          <!-- Custom CMS Desktop Overlay (Shown on newly added / custom-edited hero slides) -->
          <div
            v-if="slide.isCustomTextOverlay"
            class="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#021224]/92 via-[#041836]/68 to-transparent flex items-center px-[5%]"
          >
            <div class="max-w-xl space-y-1.5 lg:space-y-2.5 pb-8">
              <div class="flex items-center gap-2 text-xs lg:text-sm font-extrabold tracking-wide">
                <span class="text-sky-300">{{ slide.brandPrimary }}</span>
                <span v-if="slide.brandSecondary" class="text-white/40">|</span>
                <span v-if="slide.brandSecondary" class="text-white">{{ slide.brandSecondary }}</span>
              </div>
              <h2 class="text-xl lg:text-3xl xl:text-4xl font-black uppercase tracking-tight text-white leading-tight">
                {{ ui.tx(slide.title, slide.titleKh) }}
              </h2>
              <p v-if="slide.subtitle" class="text-xs lg:text-sm xl:text-base text-slate-200 max-w-md">
                {{ ui.tx(slide.subtitle, slide.subtitleKh) }}
              </p>
            </div>
          </div>

          <!-- Interactive Glowing Pop-Up CTA Button Overlay (Exact Match & Live Elevation) -->
          <RouterLink
            v-if="idx === currentSlide"
            :key="`popup-cta-${slide.id}-${currentSlide}`"
            :to="slide.ctaPath"
            data-testid="hero-popup-cta"
            :aria-label="`${slide.ctaLabel} — ${slide.title}`"
            :style="{
              left: slide.ctaBox.left,
              top: slide.ctaBox.top,
              width: slide.ctaBox.width,
              height: slide.ctaBox.height,
            }"
            class="hero-popup-cta absolute z-20 inline-flex items-center justify-center gap-[0.45em] rounded-full px-2 font-bold whitespace-nowrap select-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 text-[clamp(9.5px,1.15vw,17px)]"
          >
            <span class="hero-popup-cta-sheen" aria-hidden="true" />
            <span class="relative z-10 leading-none">{{ ui.tx(slide.ctaLabel, slide.ctaLabelKh) }}</span>
            <ArrowRight class="hero-cta-arrow relative z-10 w-[1.05em] h-[1.05em] shrink-0 transition-transform duration-200" />
          </RouterLink>
        </div>

        <!-- Bottom-Center Slide Indicators -->
        <div
          role="tablist"
          aria-label="Hero banner slides"
          class="absolute bottom-[4.6%] left-[49.7%] -translate-x-1/2 z-20 flex items-center justify-center gap-1.5 lg:gap-2.5 min-w-[12.6%] h-[8.8%] px-3 lg:px-4 rounded-full bg-[#061A33] shadow-[0_6px_18px_rgba(2,12,27,0.65)] border border-white/15"
        >
          <button
            v-for="(slide, i) in heroSlides"
            :key="`desktop-dot-${slide.id}`"
            type="button"
            role="tab"
            :aria-selected="i === currentSlide"
            :aria-label="`Go to slide ${i + 1}: ${slide.title}`"
            @click.stop="goToSlide(i)"
            :class="[
              'h-1.5 lg:h-2 rounded-full transition-all cursor-pointer',
              i === currentSlide
                ? 'w-6 lg:w-9 bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.85)]'
                : 'w-1.5 lg:w-2 bg-white/45 hover:bg-white/80',
            ]"
          />
        </div>

        <!-- Bottom-Right Stepper Arrows -->
        <div class="flex absolute bottom-[4.8%] right-[0.9%] z-20 items-center gap-1.5 lg:gap-2.5">
          <button
            type="button"
            data-testid="hero-prev-btn"
            aria-label="Previous slide"
            @click.stop="prevSlide"
            class="w-[3.35vw] h-[3.35vw] min-w-[26px] min-h-[26px] max-w-[48px] max-h-[48px] rounded-xl bg-[#081C36] hover:bg-[#0D2A52] text-white border border-white/20 shadow-[0_6px_18px_rgba(2,12,27,0.65)] flex items-center justify-center text-base lg:text-xl leading-none transition-colors cursor-pointer"
          >
            &lsaquo;
          </button>
          <button
            type="button"
            data-testid="hero-next-btn"
            aria-label="Next slide"
            @click.stop="nextSlide"
            class="w-[3.35vw] h-[3.35vw] min-w-[26px] min-h-[26px] max-w-[48px] max-h-[48px] rounded-xl bg-[#081C36] hover:bg-[#0D2A52] text-white border border-white/20 shadow-[0_6px_18px_rgba(2,12,27,0.65)] flex items-center justify-center text-base lg:text-xl leading-none transition-colors cursor-pointer"
          >
            &rsaquo;
          </button>
        </div>
      </div>

      <!-- =====================================================================
           3. MOBILE (< 768px): Vertically Stacked Hero with Centered CTA & Visual
           ===================================================================== -->
      <div
        data-testid="mobile-hero-stage"
        class="block md:hidden relative w-full overflow-hidden bg-gradient-to-b from-[#06182c] via-[#041426] to-[#031020]"
      >
        <!-- Subtle Top Cyan Ambient Glow -->
        <div
          class="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-36 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <!-- Stacked Slide Content (Uses activeSlide for smooth zero-jump layout height) -->
        <div class="relative z-10 px-4 pt-4 pb-3 text-center flex flex-col items-center gap-1">
          <!-- Brand Lockup -->
          <div class="flex items-center justify-center gap-2 text-[13px] font-extrabold tracking-wide">
            <span class="text-sky-300">{{ activeSlide.brandPrimary }}</span>
            <span class="text-white/35 font-normal">|</span>
            <span class="text-white">{{ activeSlide.brandSecondary }}</span>
          </div>

          <!-- Bold Uppercase Title -->
          <h2 class="hero-mt-title text-[21px] sm:text-[24px] font-black uppercase tracking-tight leading-[1.1] text-balance max-w-[330px]">
            {{ ui.tx(activeSlide.title, activeSlide.titleKh) }}
          </h2>

          <!-- Clean Subtitle -->
          <p class="hero-mt-subtitle text-[13px] font-medium leading-snug max-w-[300px]">
            {{ ui.tx(activeSlide.subtitle, activeSlide.subtitleKh) }}
          </p>

          <!-- Centered Glowing Cyan Pill CTA -->
          <RouterLink
            :key="`mobile-cta-${activeSlide.id}-${currentSlide}`"
            :to="activeSlide.ctaPath"
            data-testid="mobile-hero-popup-cta"
            class="hero-mt-cta inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-xs font-bold mt-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            <span class="hero-popup-cta-sheen" aria-hidden="true" />
            <span class="relative z-10">{{ ui.tx(activeSlide.ctaLabel, activeSlide.ctaLabelKh) }}</span>
            <ArrowRight class="hero-cta-arrow relative z-10 w-3.5 h-3.5 transition-transform duration-200" />
          </RouterLink>
        </div>

        <!-- Full-Width Edge-to-Edge Product Hardware Showcase (Shows Complete Hardware Lineup) -->
        <div
          data-testid="mobile-hero-product-stage"
          class="relative w-full aspect-[16/7.8] overflow-hidden bg-[#031020]"
        >
          <RouterLink
            v-for="(slide, idx) in heroSlides"
            :key="`mobile-${slide.id}`"
            :to="slide.ctaPath"
            :aria-hidden="idx !== currentSlide"
            :aria-label="`${slide.title} — ${slide.ctaLabel}`"
            :tabindex="idx === currentSlide ? 0 : -1"
            :class="[
              'absolute inset-0 block w-full h-full overflow-hidden transition-opacity duration-500 ease-in-out',
              idx === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none',
            ]"
          >
            <img
              :src="slide.image"
              :alt="slide.alt"
              referrerpolicy="no-referrer"
              :style="getMobileHeroImageStyle(slide.mobileFraming)"
              class="w-full h-full object-cover"
            />
          </RouterLink>

          <!-- Delicate Top Blend & Bottom Dot Contrast Vignettes (Zero Left/Right Dark Bars) -->
          <div
            class="absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-[#041426]/85 to-transparent z-10 pointer-events-none"
            aria-hidden="true"
          />
          <div
            class="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#031020]/75 via-[#031020]/20 to-transparent z-10 pointer-events-none"
            aria-hidden="true"
          />

          <!-- Mobile Bottom-Center Carousel Dots -->
          <div
            role="tablist"
            aria-label="Mobile hero banner slides"
            class="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#041836]/75 backdrop-blur-sm border border-white/15"
          >
            <button
              v-for="(slide, i) in heroSlides"
              :key="`mobile-dot-${slide.id}`"
              type="button"
              role="tab"
              :aria-selected="i === currentSlide"
              :aria-label="`Go to slide ${i + 1}: ${slide.title}`"
              @click.stop="goToSlide(i)"
              :class="[
                'h-1.5 rounded-full transition-all cursor-pointer',
                i === currentSlide
                  ? 'w-5 bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]'
                  : 'w-1.5 bg-white/45 hover:bg-white/80',
              ]"
            />
          </div>
        </div>
      </div>
    </section>

    <div class="space-y-7 sm:space-y-9 lg:space-y-12 px-3.5 sm:px-5 lg:px-6 max-w-7xl mx-auto">
      <!-- Authorized Distributors Strip -->
      <AuthorizedDistributorStrip variant="homepage" />

      <!-- Our Products: 12 Core Infrastructure Categories -->
      <section class="space-y-4 sm:space-y-6 lg:space-y-7 pt-0.5" data-testid="home-categories-section">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-2.5 md:gap-4">
          <div class="flex flex-col items-start space-y-2 max-w-2xl w-full">
            <!-- Centered on Mobile, Left-Aligned on Tablet & Desktop -->
            <RouterLink
              to="/products"
              data-testid="home-full-portfolio-btn"
              class="home-category-badge self-center md:self-start inline-flex items-center gap-1.5 px-3.5 py-1.5 md:px-3 md:py-1 rounded-lg border border-sky-500/55 bg-sky-500/12 hover:bg-sky-500/20 text-sky-700 dark:text-cyan-300 text-[11px] font-extrabold uppercase tracking-wider transition-colors"
            >
              <Layers class="w-3.5 h-3.5 shrink-0" />
              <span>{{ ui.tx(pageCms.homeCopy.badgeEn, pageCms.homeCopy.badgeKh || pageCms.homeCopy.badgeEn) }}</span>
            </RouterLink>

            <h2
              data-testid="home-our-product-heading"
              class="text-[20px] sm:text-2xl md:text-[26px] lg:text-[34px] font-black tracking-tight text-[#0B2A4A] leading-tight text-balance"
            >
              {{ ui.tx(pageCms.homeCopy.titleEn, pageCms.homeCopy.titleKh || pageCms.homeCopy.titleEn) }}
            </h2>
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {{ ui.tx(pageCms.homeCopy.subtitleEn, pageCms.homeCopy.subtitleKh || pageCms.homeCopy.subtitleEn) }}
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-3 self-start md:self-end shrink-0">
            <RouterLink
              v-if="auth.isStaff"
              to="/admin?tab=page-cms&page=home"
              data-testid="home-staff-edit-btn"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-bold text-[#0B2A4A] transition"
            >
              <Settings2 class="w-3.5 h-3.5 text-sky-600" />
              <span>{{ ui.tx('Edit Home Page', 'កែទំព័រដើម') }}</span>
            </RouterLink>
            <RouterLink
              to="/products"
              class="home-explore-hub-link inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#0B2A4A] hover:text-sky-600 transition-colors shrink-0"
            >
              <span>{{ ui.tx(pageCms.homeCopy.exploreLabelEn, pageCms.homeCopy.exploreLabelKh || pageCms.homeCopy.exploreLabelEn) }}</span>
              <ArrowRight class="w-4 h-4" />
            </RouterLink>
          </div>
        </div>

        <!-- Mobile: Horizontal Compact Cards | Tablet & Desktop: 3-Col Vertical Cards -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3.5 md:gap-4 lg:gap-6">
          <article
            v-for="cat in categories"
            :key="cat.slug"
            :data-testid="`home-category-card-${cat.slug}`"
            class="home-category-card group rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-[0_6px_22px_rgba(15,23,42,0.06)] hover:shadow-[0_14px_34px_rgba(11,42,74,0.14)] md:hover:-translate-y-1 transition-all duration-300 flex flex-row md:flex-col items-stretch"
          >
            <!-- Studio Hardware Image Frame: Left Thumbnail on Mobile, Top Stage on Tablet/Desktop -->
            <RouterLink
              :to="`/products/${cat.slug}`"
              :aria-label="`View ${cat.name} specifications`"
              class="category-card-stage block relative w-[116px] sm:w-[144px] md:w-full shrink-0 md:aspect-[16/10] overflow-hidden bg-[#E5E9EE] focus:outline-none"
            >
              <img
                :src="cat.image"
                :alt="cat.name"
                loading="lazy"
                class="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
            </RouterLink>

            <!-- Card Body -->
            <div class="p-3.5 sm:p-4 md:p-4 lg:p-6 flex-1 min-w-0 flex flex-col justify-between gap-2.5 md:gap-3.5 lg:gap-5">
              <div class="min-w-0">
                <RouterLink :to="`/products/${cat.slug}`" class="block focus:outline-none">
                  <h3 class="text-[15px] sm:text-base md:text-[16px] lg:text-xl font-black tracking-tight text-[#0B2A4A] group-hover:text-sky-700 transition-colors leading-snug line-clamp-2">
                    {{ ui.language === 'KH' && cat.nameKh ? cat.nameKh : translateCategory(cat.name, ui.language) }}
                  </h3>
                </RouterLink>
                <p class="mt-1 md:mt-1.5 text-xs lg:text-[13.5px] text-slate-600 leading-snug lg:leading-relaxed line-clamp-2 lg:line-clamp-3">
                  {{ ui.language === 'KH' && cat.shortDescKh ? cat.shortDescKh : translateCategoryDesc(cat.name, cat.shortDesc, ui.language) }}
                </p>
              </div>

              <!-- Footer Divider & Actions -->
              <div class="home-category-divider pt-1.5 md:pt-3 lg:pt-4 md:border-t md:border-slate-200/80 flex items-center justify-between gap-2">
                <RouterLink
                  :to="`/products/${cat.slug}`"
                  class="home-view-cat-link inline-flex items-center gap-1 text-xs lg:text-sm font-extrabold text-sky-600 hover:text-sky-500 transition-colors whitespace-nowrap"
                >
                  <span>{{ ui.tx('View Category', 'មើលប្រភេទ') }}</span>
                  <ArrowRight class="w-3.5 h-3.5 lg:w-4 lg:h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </RouterLink>
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import { ArrowRight, Layers, Settings2 } from 'lucide-vue-next';
import AuthorizedDistributorStrip from '../components/AuthorizedDistributorStrip.vue';
import { useAuthStore } from '../stores/auth.js';
import { useCatalogStore } from '../stores/catalog.js';
import { usePageCmsStore } from '../stores/pageCms.js';
import { useUiStore } from '../stores/ui.js';
import { translateCategory, translateCategoryDesc } from '../utils/i18n.js';
import { getMobileHeroImageStyle } from '../utils/heroSlides.js';

const ui = useUiStore();
const auth = useAuthStore();
const catalog = useCatalogStore();
const pageCms = usePageCmsStore();

const categories = computed(() => catalog.categories);
const heroSlides = computed(() => pageCms.homeSlides);

const currentSlide = ref(0);
const isPaused = ref(false);
let timer = null;
let touchStartX = 0;

const activeSlide = computed(() => heroSlides.value[currentSlide.value] || heroSlides.value[0]);

watch(
  () => heroSlides.value.length,
  (len) => {
    if (len > 0 && currentSlide.value >= len) {
      currentSlide.value = 0;
    }
  }
);

function goToSlide(index) {
  if (!heroSlides.value.length) return;
  currentSlide.value = ((index % heroSlides.value.length) + heroSlides.value.length) % heroSlides.value.length;
}

function prevSlide() {
  if (!heroSlides.value.length) return;
  currentSlide.value = (currentSlide.value - 1 + heroSlides.value.length) % heroSlides.value.length;
}

function nextSlide() {
  if (!heroSlides.value.length) return;
  currentSlide.value = (currentSlide.value + 1) % heroSlides.value.length;
}

function onTouchStart(event) {
  touchStartX = event.changedTouches?.[0]?.clientX ?? 0;
}

function onTouchEnd(event) {
  const endX = event.changedTouches?.[0]?.clientX ?? 0;
  const delta = endX - touchStartX;
  if (Math.abs(delta) > 42) {
    if (delta < 0) nextSlide();
    else prevSlide();
  }
}

onMounted(() => {
  timer = setInterval(() => {
    if (!isPaused.value) nextSlide();
  }, 6500);
});

onUnmounted(() => {
  if (timer) clearInterval(timer);
});
</script>
