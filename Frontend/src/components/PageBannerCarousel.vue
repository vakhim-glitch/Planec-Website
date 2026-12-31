<template>
  <section
    :aria-label="ariaLabel"
    data-testid="page-hero-banner"
    class="relative overflow-hidden bg-[#041836] text-white select-none"
    @mouseenter="isPaused = true"
    @mouseleave="isPaused = false"
  >
    <h1 class="sr-only">{{ srHeading }}</h1>

    <!-- Mobile & Tablet Responsive Layout (< lg): Exact Side-by-Side Split (Left Copy + CTA | Right 2x2 Slanted Glass Cards) -->
    <div
      v-if="activeSlide"
      data-testid="page-hero-mobile-banner"
      class="lg:hidden relative w-full overflow-hidden bg-gradient-to-br from-[#020d22] via-[#051e43] to-[#03132c]"
    >
      <!-- Atmospheric Cosmic Navy & Sweeping Cyan Backlight Behind Translucent Cards -->
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-0"
        style="
          background:
            radial-gradient(ellipse 58% 48% at 52% 10%, rgba(56, 189, 248, 0.28), transparent 65%),
            radial-gradient(ellipse 68% 42% at 50% 56%, rgba(14, 165, 233, 0.24), transparent 68%),
            linear-gradient(162deg, transparent 36%, rgba(34, 211, 238, 0.18) 51%, transparent 66%);
        "
      />

      <!-- Bottom-Left Geometric Constellation Mesh (Matches Reference & Desktop Banner Motif) -->
      <svg
        aria-hidden="true"
        viewBox="0 0 260 150"
        fill="none"
        class="pointer-events-none absolute left-0 bottom-0 w-36 sm:w-56 h-auto opacity-40"
      >
        <path
          d="M-8 130 L42 96 L96 122 L152 84 L215 118 M42 96 L82 48 L152 84 M96 122 L126 146 M12 58 L42 96"
          stroke="#38bdf8"
          stroke-width="1"
        />
        <circle cx="42" cy="96" r="2.5" fill="#7dd3fc" />
        <circle cx="96" cy="122" r="2" fill="#38bdf8" />
        <circle cx="152" cy="84" r="2.5" fill="#7dd3fc" />
        <circle cx="82" cy="48" r="2" fill="#38bdf8" />
        <circle cx="215" cy="118" r="2" fill="#38bdf8" />
      </svg>

      <!-- Always Side-by-Side 2-Column Split (Mobile 390px -> Tablet 1023px) Matching Reference Proportion -->
      <div
        class="relative z-10 max-w-5xl mx-auto px-2.5 sm:px-6 py-3.5 sm:py-6 grid grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] gap-2 sm:gap-5 items-center"
      >
        <!-- Left Column: Eyebrow + Bold 2-Line Headline + Subtitle + Luminous Cyan Pill CTA -->
        <div class="space-y-1.5 sm:space-y-3 text-left pr-0.5 sm:pr-2">
          <div
            v-if="activeSlide.eyebrow"
            class="inline-flex items-center gap-1.5 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full bg-[#09274d]/80 border border-sky-400/40 text-[7.5px] sm:text-[11px] font-extrabold uppercase tracking-[0.09em] sm:tracking-[0.14em] text-cyan-300 max-w-full"
          >
            <span aria-hidden="true" class="w-1.5 h-1.5 rounded-full bg-cyan-300 shadow-[0_0_6px_rgba(34,211,238,0.9)] shrink-0" />
            <span class="truncate">{{ ui.tx(activeSlide.eyebrow, activeSlide.eyebrowKh || activeSlide.eyebrow) }}</span>
          </div>

          <h2 class="text-[13.5px] min-[400px]:text-[14.5px] sm:text-[26px] md:text-[31px] font-black uppercase tracking-tight leading-[1.06]">
            <span class="block text-white drop-shadow-[0_2px_8px_rgba(2,12,27,0.7)]">
              {{ ui.tx(activeSlide.headlineLine1 || activeSlide.title, activeSlide.headlineLine1Kh || activeSlide.headlineLine1 || activeSlide.title) }}
            </span>
            <span
              v-if="activeSlide.headlineLine2"
              class="block text-[#38bdf8] drop-shadow-[0_0_16px_rgba(34,211,238,0.4)]"
            >
              {{ ui.tx(activeSlide.headlineLine2, activeSlide.headlineLine2Kh || activeSlide.headlineLine2) }}
            </span>
          </h2>

          <p
            v-if="activeSlide.subtitle"
            class="text-[8.5px] min-[400px]:text-[9.5px] sm:text-[13px] text-slate-200/90 leading-[1.35] max-w-[175px] sm:max-w-sm"
          >
            {{ ui.tx(activeSlide.subtitle, activeSlide.subtitleKh || activeSlide.subtitle) }}
          </p>

          <div class="pt-1 sm:pt-1.5">
            <button
              v-if="activeSlide.ctaTo"
              type="button"
              data-testid="banner-mobile-cta-btn"
              class="inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[32px] sm:min-h-[44px] px-3.5 sm:px-6 py-1 sm:py-2 rounded-full border-[1.5px] sm:border-2 border-cyan-300/95 bg-gradient-to-b from-[#22b3f5] via-[#0ea5e9] to-[#0277bd] hover:from-[#38bdf8] hover:via-[#0ea5e9] hover:to-[#0284c7] text-white text-[11px] sm:text-sm font-extrabold tracking-tight shadow-[0_0_18px_rgba(34,211,238,0.68),0_4px_14px_rgba(14,165,233,0.48),inset_0_1px_2px_rgba(224,242,254,0.9)] active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              @click="handleNavigate(activeSlide.ctaTo)"
            >
              <span class="whitespace-nowrap">
                {{
                  ui.tx(
                    activeSlide.mobileCtaLabel || activeSlide.ctaLabel || activeSlide.title,
                    activeSlide.mobileCtaLabelKh || activeSlide.ctaLabelKh || activeSlide.ctaLabel || activeSlide.title
                  )
                }}
              </span>
              <ArrowRight class="w-3 h-3 sm:w-4 sm:h-4 shrink-0 text-cyan-50" />
            </button>
          </div>
        </div>

        <!-- Right Column: 2x2 Gently Slanted Translucent Glass Cards (Matches Desktop & Reference Style) -->
        <div
          v-if="activeSlide.cards && activeSlide.cards.length"
          data-testid="page-hero-mobile-cards"
          class="grid grid-cols-2 gap-1.5 sm:gap-3 px-0.5 sm:px-1.5"
        >
          <button
            v-for="(card, cardIdx) in activeSlide.cards"
            :key="card.title"
            type="button"
            :data-testid="`page-hero-mobile-card-${cardIdx + 1}`"
            :aria-label="`${ui.tx(card.title, card.titleKh || card.title)} — ${ui.tx(card.subtitle, card.subtitleKh || card.subtitle)}`"
            class="group relative flex flex-col justify-between overflow-hidden -skew-x-[4deg] sm:-skew-x-[5deg] rounded-[11px] sm:rounded-2xl border border-sky-200/35 bg-gradient-to-b from-[#163b6b]/70 via-[#0a2347]/80 to-[#041229]/92 backdrop-blur-[2px] text-center shadow-[inset_0_1px_0_rgba(186,230,253,0.38),0_8px_20px_rgba(2,12,27,0.52)] hover:border-cyan-300/75 hover:shadow-[inset_0_1px_0_rgba(186,230,253,0.55),0_0_18px_rgba(34,211,238,0.3)] active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            @click="handleNavigate(card.to)"
          >
            <!-- Top Luminous Glass Edge -->
            <span
              aria-hidden="true"
              class="pointer-events-none absolute inset-x-2 sm:inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-cyan-200/80 to-transparent"
            />

            <!-- Upright Counter-Skewed Icon + Title + Subtitle -->
            <div class="relative z-10 skew-x-[4deg] sm:skew-x-[5deg] px-1.5 sm:px-2.5 pt-1.5 sm:pt-3 pb-0.5 sm:pb-1.5 flex flex-col items-center">
              <component
                :is="getCardIcon(card.icon)"
                class="w-3.5 h-3.5 sm:w-5 sm:h-5 text-sky-100 group-hover:text-cyan-300 transition-colors mb-0.5 sm:mb-1.5 shrink-0"
                :stroke-width="1.9"
              />
              <span class="text-[8.5px] min-[400px]:text-[9px] sm:text-[13px] font-extrabold text-white leading-[1.15] tracking-tight line-clamp-2">
                {{ ui.tx(card.title, card.titleKh || card.title) }}
              </span>
              <span class="mt-0.5 text-[6.8px] min-[400px]:text-[7.2px] sm:text-[10.5px] text-slate-200/85 leading-[1.2] line-clamp-2 min-h-[16px] sm:min-h-[26px]">
                {{ ui.tx(card.subtitle, card.subtitleKh || card.subtitle) }}
              </span>
            </div>

            <!-- Seamless Hardware / Scene Visual Cropped from Desktop Banner -->
            <div class="relative w-[108%] -ml-[4%] h-[46px] min-[400px]:h-[50px] sm:h-[88px] mt-0.5 overflow-hidden bg-[#041229]">
              <img
                v-if="card.image"
                :src="card.image"
                :alt="card.title"
                referrerpolicy="no-referrer"
                class="w-full h-full skew-x-[4deg] sm:skew-x-[5deg] scale-[1.06] object-cover object-center group-hover:scale-[1.12] transition-transform duration-300 select-none pointer-events-none"
              />
              <!-- Smooth Top Gradient Blending Artwork Into Translucent Glass -->
              <span
                aria-hidden="true"
                class="pointer-events-none absolute inset-x-0 top-0 h-3.5 sm:h-6 bg-gradient-to-b from-[#0a2347] to-transparent"
              />
            </div>
          </button>
        </div>
      </div>
    </div>

    <!-- Exact HomePage 4:1 Panoramic Frame for Desktop (lg+, 1584x396 proportion — fits every screen edge-to-edge) -->
    <div class="hidden lg:block relative w-full max-w-[1920px] mx-auto aspect-[4/1] overflow-hidden bg-[#041836]">
      <div
        v-for="(slide, idx) in slides"
        :key="slide.id"
        :aria-hidden="idx !== currentSlide"
        :class="[
          'group absolute inset-0 w-full h-full overflow-hidden transition-opacity duration-700 ease-in-out',
          idx === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none',
        ]"
      >
        <img
          :src="slide.image"
          :alt="slide.alt || slide.title"
          :width="slide.width || 1584"
          :height="slide.height || 396"
          referrerpolicy="no-referrer"
          class="w-full h-full object-cover object-center transition-transform duration-700 ease-out"
        />

        <!-- Custom CMS Text Overlay (Rendered when Admin edits banner text or uploads a custom photo) -->
        <div
          v-if="slide.isCustomTextOverlay"
          class="absolute inset-0 z-10 bg-gradient-to-r from-[#03132b]/92 via-[#041836]/72 to-transparent flex items-center px-10 xl:px-16"
        >
          <div class="max-w-xl space-y-2.5">
            <p
              v-if="slide.eyebrow"
              class="text-xs font-extrabold uppercase tracking-[0.18em] text-cyan-300"
            >
              {{ ui.tx(slide.eyebrow, slide.eyebrowKh || slide.eyebrow) }}
            </p>
            <h2 class="text-2xl xl:text-4xl font-black uppercase tracking-tight leading-[1.08]">
              <span class="block text-white">
                {{ ui.tx(slide.headlineLine1 || slide.title, slide.headlineLine1Kh || slide.headlineLine1 || slide.title) }}
              </span>
              <span v-if="slide.headlineLine2" class="block text-[#38bdf8]">
                {{ ui.tx(slide.headlineLine2, slide.headlineLine2Kh || slide.headlineLine2) }}
              </span>
            </h2>
            <p v-if="slide.subtitle" class="text-sm text-slate-200/95 leading-relaxed max-w-lg">
              {{ ui.tx(slide.subtitle, slide.subtitleKh || slide.subtitle) }}
            </p>
            <div v-if="slide.ctaTo" class="pt-1">
              <button
                type="button"
                class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-cyan-300/90 bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] text-white text-xs xl:text-sm font-extrabold shadow-[0_6px_20px_rgba(14,165,233,0.45)] cursor-pointer"
                @click="handleNavigate(slide.ctaTo)"
              >
                <span>{{ ui.tx(slide.ctaLabel || slide.title, slide.ctaLabelKh || slide.ctaLabel || slide.title) }}</span>
                <ArrowRight class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <!-- Interactive CTA Button: Luminous Cyan Glass Pill Overlay (when configured) OR transparent hotspot -->
        <button
          v-if="!slide.isCustomTextOverlay && slide.ctaTo && slide.ctaOverlay"
          type="button"
          data-testid="banner-cta-btn"
          :tabindex="idx === currentSlide ? 0 : -1"
          :aria-label="ui.tx(slide.ctaLabel || slide.title, slide.ctaLabelKh || slide.ctaLabel || slide.title)"
          :style="{
            left: slide.ctaOverlay.left,
            top: slide.ctaOverlay.top,
            width: slide.ctaOverlay.width,
            height: slide.ctaOverlay.height,
          }"
          class="absolute z-20 rounded-full border-2 border-cyan-300/95 bg-gradient-to-b from-[#1796df] via-[#0ea5e9] to-[#0369a1] hover:from-[#38bdf8] hover:via-[#0ea5e9] hover:to-[#0284c7] text-white font-extrabold shadow-[0_0_26px_rgba(34,211,238,0.75),0_6px_22px_rgba(14,165,233,0.55),inset_0_1px_2px_rgba(224,242,254,0.8)] hover:shadow-[0_0_34px_rgba(56,189,248,0.92),inset_0_1px_2px_rgba(240,249,255,0.9)] flex items-center justify-center gap-1 sm:gap-2 px-2 sm:px-4 transition-all duration-200 hover:scale-[1.02] active:scale-[0.99] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          @click="handleNavigate(slide.ctaTo)"
        >
          <span class="truncate text-[9px] sm:text-[11px] md:text-xs lg:text-sm xl:text-[15px] tracking-tight drop-shadow-[0_1px_3px_rgba(2,12,27,0.7)]">
            {{ ui.tx(slide.ctaLabel || slide.title, slide.ctaLabelKh || slide.ctaLabel || slide.title) }}
          </span>
          <ArrowRight class="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4 shrink-0 text-cyan-50" />
        </button>

        <button
          v-else-if="!slide.isCustomTextOverlay && slide.ctaTo"
          type="button"
          :tabindex="idx === currentSlide ? 0 : -1"
          :aria-label="slide.ctaLabel || slide.title"
          class="absolute left-[2.1%] bottom-[12%] w-[21.5%] h-[19.5%] rounded-full bg-transparent hover:bg-white/10 active:bg-white/15 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          @click="handleNavigate(slide.ctaTo)"
        />

        <!-- Interactive 4-Panel Hotspots aligned over the 4 slanted panels -->
        <div
          v-if="slide.cards && slide.cards.length"
          class="absolute left-[28.6%] right-[1.2%] top-[7.5%] bottom-[2%] grid grid-cols-4 gap-[0.9%]"
        >
          <button
            v-for="card in slide.cards"
            :key="card.title"
            type="button"
            :tabindex="idx === currentSlide ? 0 : -1"
            :aria-label="`${card.title} — ${card.subtitle}`"
            class="h-full w-full -skew-x-[7.5deg] rounded-xl bg-transparent hover:bg-sky-300/10 hover:ring-1 hover:ring-sky-300/60 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            @click="handleNavigate(card.to)"
          />
        </div>
      </div>

      <!-- Bottom-Center Slide Indicators (matches HomePage when multi-slide) -->
      <div
        v-if="slides.length > 1"
        role="tablist"
        :aria-label="`${ariaLabel} slides`"
        class="absolute bottom-2 sm:bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 sm:gap-2 px-2.5 py-1 rounded-full bg-[#041836]/55 backdrop-blur-sm border border-white/10"
      >
        <button
          v-for="(slide, i) in slides"
          :key="slide.id"
          type="button"
          role="tab"
          :aria-selected="i === currentSlide"
          :aria-label="`Go to slide ${i + 1}: ${slide.title}`"
          @click.stop="goToSlide(i)"
          :class="[
            'h-1.5 sm:h-2 rounded-full transition-all cursor-pointer',
            i === currentSlide ? 'w-6 sm:w-8 bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.75)]' : 'w-1.5 sm:w-2 bg-white/45 hover:bg-white/80',
          ]"
        />
      </div>

      <!-- Bottom-Right Compact Stepper (matches HomePage when multi-slide) -->
      <div v-if="slides.length > 1" class="absolute bottom-2 right-2.5 sm:bottom-3.5 sm:right-5 z-20 flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Previous slide"
          @click.stop="prevSlide"
          class="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-[#041836]/70 hover:bg-[#041836]/95 text-white border border-white/20 flex items-center justify-center text-base leading-none transition-colors cursor-pointer backdrop-blur-sm"
        >
          &lsaquo;
        </button>
        <button
          type="button"
          aria-label="Next slide"
          @click.stop="nextSlide"
          class="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-[#041836]/70 hover:bg-[#041836]/95 text-white border border-white/20 flex items-center justify-center text-base leading-none transition-colors cursor-pointer backdrop-blur-sm"
        >
          &rsaquo;
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import {
  ArrowRight,
  Building2,
  Cable,
  Calendar,
  Cpu,
  Flame,
  Gauge,
  Globe,
  GraduationCap,
  Network,
  Server,
  Share2,
  ShieldCheck,
  Users,
} from 'lucide-vue-next';
import { useUiStore } from '../stores/ui.js';

const CARD_ICON_MAP = {
  cable: Cable,
  server: Server,
  network: Network,
  gauge: Gauge,
  globe: Globe,
  share: Share2,
  shield: ShieldCheck,
  users: Users,
  building: Building2,
  flame: Flame,
  calendar: Calendar,
  graduation: GraduationCap,
  cpu: Cpu,
};

const props = defineProps({
  slides: {
    type: Array,
    required: true,
  },
  ariaLabel: {
    type: String,
    default: 'Featured PLANEC Banner',
  },
  srHeading: {
    type: String,
    default: 'PLANEC Corporate Solutions',
  },
  intervalMs: {
    type: Number,
    default: 6500,
  },
});

const router = useRouter();
const ui = useUiStore();
const currentSlide = ref(0);
const isPaused = ref(false);
let timer = null;

const activeSlide = computed(() => props.slides[currentSlide.value] || props.slides[0] || null);

function getCardIcon(iconName) {
  return CARD_ICON_MAP[iconName] || ShieldCheck;
}

function startAutoPlay() {
  if (timer) clearInterval(timer);
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || props.slides.length <= 1) return;
  timer = setInterval(() => {
    if (!isPaused.value) {
      currentSlide.value = (currentSlide.value + 1) % props.slides.length;
    }
  }, props.intervalMs);
}

function goToSlide(index) {
  if (!props.slides.length) return;
  currentSlide.value = ((index % props.slides.length) + props.slides.length) % props.slides.length;
  startAutoPlay();
}

function prevSlide() {
  goToSlide(currentSlide.value - 1);
}

function nextSlide() {
  goToSlide(currentSlide.value + 1);
}

function handleNavigate(target) {
  if (!target) return;
  if (typeof target === 'string' && target.startsWith('#')) {
    const el = document.querySelector(target);
    if (el) {
      const headerEl = document.querySelector('header.planec-header');
      const stickyNavEl = document.querySelector('nav[aria-label="About Us sections"]');
      const offset =
        (headerEl ? headerEl.getBoundingClientRect().height : 0) +
        (stickyNavEl ? stickyNavEl.getBoundingClientRect().height : 0) +
        12;
      const top = Math.max(0, window.scrollY + el.getBoundingClientRect().top - offset);
      window.scrollTo({ top, behavior: 'smooth' });
      if (window.history?.replaceState) {
        window.history.replaceState(null, '', `${window.location.pathname}${target}`);
      }
    }
    return;
  }
  router.push(target);
}

watch(
  () => props.slides,
  () => {
    currentSlide.value = 0;
    startAutoPlay();
  }
);

onMounted(() => {
  startAutoPlay();
});

onUnmounted(() => {
  if (timer) clearInterval(timer);
});
</script>
