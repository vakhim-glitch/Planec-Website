<template>
  <div data-testid="solutions-page" class="solutions-page-shell">
    <!-- 1. CLASSIC 4:1 PANORAMIC SOLUTIONS BANNER -->
    <PageBannerCarousel
      :slides="pageCms.getBannerSlides('solutions')"
      aria-label="PLANEC Solutions Banners"
      sr-heading="PLANEC Enterprise IT, Data Center, Building & Factory Solutions"
    />

    <!-- 2. CORE SOLUTIONS OVERVIEW -->
    <section id="solution-categories" class="solutions-overview-section">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div class="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8 sm:mb-10">
          <div class="max-w-2xl space-y-2">
            <p class="text-xs font-extrabold uppercase tracking-wider text-[#0074C8] dark:text-sky-400">
              {{ ui.tx(pageCms.solutionsPageCopy.eyebrowEn, pageCms.solutionsPageCopy.eyebrowKh || pageCms.solutionsPageCopy.eyebrowEn) }}
            </p>
            <h1
              data-testid="solutions-main-heading"
              class="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#0B2A4A] dark:text-white leading-tight"
            >
              {{ ui.tx(pageCms.solutionsPageCopy.titleEn, pageCms.solutionsPageCopy.titleKh || pageCms.solutionsPageCopy.titleEn) }}
            </h1>
            <p class="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {{ ui.tx(pageCms.solutionsPageCopy.subtitleEn, pageCms.solutionsPageCopy.subtitleKh || pageCms.solutionsPageCopy.subtitleEn) }}
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
            <RouterLink
              v-if="auth.isStaff"
              to="/admin?tab=page-cms&page=solutions"
              data-testid="solutions-staff-edit-btn"
              class="h-10 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1C31] hover:bg-slate-50 text-xs font-bold text-[#0B2A4A] dark:text-white inline-flex items-center gap-1.5 transition"
            >
              <Settings2 class="w-3.5 h-3.5 text-sky-600" />
              <span>{{ ui.tx('Edit Solutions Page', 'កែទំព័រដំណោះស្រាយ') }}</span>
            </RouterLink>
            <button
              type="button"
              class="h-10 px-5 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition shadow-[0_6px_18px_rgba(14,165,233,0.35)] cursor-pointer"
              @click="openConsultation('')"
            >
              <FileText class="w-4 h-4" />
              <span>{{ ui.tx('Request Consultation', 'ស្នើសុំការប្រឹក្សាគម្រោង') }}</span>
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <article
            v-for="sol in solutionsStore.publishedSolutions"
            :key="sol.id"
            :data-testid="`solution-card-${sol.slug}`"
            class="group rounded-2xl bg-white dark:bg-[#0B1C31] border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-xs hover:shadow-xl hover:border-sky-300 dark:hover:border-sky-500/40 transition-all duration-300 flex flex-col"
          >
            <!-- Cover Image -->
            <RouterLink :to="`/solutions/${sol.slug}`" class="relative block aspect-[16/10] overflow-hidden bg-slate-900">
              <img
                :src="sol.coverImage || sol.heroImage"
                :alt="ui.tx(sol.title, sol.titleKh || sol.title)"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-[#061529]/85 via-[#061529]/20 to-transparent" />
              <div class="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
                <span class="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#071A30]/85 text-sky-300 border border-sky-400/30 backdrop-blur-xs">
                  {{ sol.categories?.length || 0 }} {{ ui.tx('Sub-Systems', 'ប្រព័ន្ធរង') }}
                </span>
                <span class="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#0284c7] to-[#06b6d4] text-white">
                  {{ sol.documents?.length || 0 }} {{ ui.tx('Docs', 'ឯកសារ') }}
                </span>
              </div>
            </RouterLink>

            <!-- Card Body -->
            <div class="p-5 sm:p-6 flex-1 flex flex-col">
              <div class="space-y-2 mb-4">
                <h2 class="text-lg sm:text-xl font-extrabold text-[#0B2A4A] dark:text-white group-hover:text-[#0074C8] dark:group-hover:text-sky-400 transition">
                  <RouterLink :to="`/solutions/${sol.slug}`">
                    {{ ui.tx(sol.title, sol.titleKh || sol.title) }}
                  </RouterLink>
                </h2>
                <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {{ getSolutionShortDescription(sol) }}
                </p>
              </div>

              <!-- Key Sub-Systems Preview -->
              <div v-if="sol.categories?.length" class="mb-5 pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
                <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {{ ui.tx('Included Systems', 'ប្រព័ន្ធដែលរួមបញ្ចូល') }}
                </p>
                <ul class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5">
                  <li
                    v-for="sub in sol.categories.slice(0, 4)"
                    :key="sub.id"
                    class="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-200"
                  >
                    <CheckCircle2 class="w-3.5 h-3.5 text-[#0074C8] dark:text-sky-400 shrink-0" />
                    <span class="truncate">{{ ui.tx(sub.name, sub.nameKh || sub.name) }}</span>
                  </li>
                </ul>
              </div>

              <!-- Actions -->
              <div class="mt-auto pt-3 flex items-center gap-2.5">
                <RouterLink
                  :to="`/solutions/${sol.slug}`"
                  class="flex-1 h-10 px-4 rounded-xl bg-[#0B2A4A] hover:bg-[#133b66] dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-[#061529] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition"
                >
                  <span>{{ ui.tx('Explore Solution', 'មើលលម្អិតដំណោះស្រាយ') }}</span>
                  <ArrowRight class="w-3.5 h-3.5" />
                </RouterLink>
                <button
                  type="button"
                  class="h-10 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-cyan-400 hover:bg-sky-50 dark:hover:bg-sky-500/15 text-slate-700 dark:text-slate-200 text-xs font-bold transition cursor-pointer"
                  @click="openConsultation(ui.tx(sol.title, sol.titleKh || sol.title))"
                >
                  {{ ui.tx('Inquire', 'សាកសួរ') }}
                </button>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- 3. TECHNICAL PORTFOLIO — CORE TECHNOLOGY CAPABILITIES -->
    <section
      id="technical-portfolio"
      data-testid="solutions-tech-portfolio"
      class="solutions-tech-section scroll-mt-28 py-16 sm:py-20"
    >
      <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="max-w-2xl mb-10 sm:mb-12">
          <div class="mb-4">
            <span class="solutions-eyebrow-pill">
              {{ ui.tx('Technical Portfolio', 'សមត្ថភាពបច្ចេកវិទ្យា') }}
            </span>
          </div>
          <h2 class="solutions-section-heading text-3xl sm:text-4xl font-extrabold leading-tight mb-3.5">
            <span>{{ ui.tx('Core ', 'សមត្ថភាពបច្ចេកវិទ្យាស្នូល ') }}</span>
            <span class="solutions-heading-accent">{{ ui.tx('Technology Capabilities', 'របស់ PLANEC') }}</span>
          </h2>
          <p class="solutions-section-subtitle text-sm sm:text-[15px] leading-relaxed">
            {{
              ui.tx(
                'Standards-compliant networking, structured cabling, physical security, and life-safety systems supplied and supported nationwide.',
                'ប្រព័ន្ធបណ្តាញ ខ្សែកាបរចនាសម្ព័ន្ធ សុវត្ថិភាពអគារ និងប្រព័ន្ធការពារអគ្គិភ័យតាមស្តង់ដារអន្តរជាតិ ដែលផ្គត់ផ្គង់ និងគាំទ្រទូទាំងប្រទេស។'
              )
            }}
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <RouterLink
            v-for="(cap, idx) in TECHNOLOGY_CAPABILITIES"
            :key="cap.id"
            :to="cap.categoryLink || `/solutions/${cap.solutionSlug}`"
            :data-testid="`capability-card-${cap.id}`"
            class="solutions-tech-card group"
          >
            <!-- Top Row: Icon + Title + Top-Right Tabular Index -->
            <div class="flex items-start gap-3.5 mb-4 min-h-[2.85rem]">
              <div class="solutions-tech-icon">
                <component :is="getIcon(cap.icon)" class="w-5 h-5" />
              </div>
              <h3 class="solutions-tech-title flex-1 min-w-0 self-center text-[15px] sm:text-base font-bold leading-snug">
                {{ ui.tx(cap.title, cap.titleKh || cap.title) }}
              </h3>
              <span class="solutions-tech-index text-xs font-mono font-semibold shrink-0 pt-0.5">
                {{ String(idx + 1).padStart(2, '0') }}
              </span>
            </div>

            <!-- Description -->
            <p class="solutions-tech-desc text-[13px] leading-[1.62] flex-1 mb-5">
              {{ getCapabilityDescription(cap) }}
            </p>

            <!-- Action Footer -->
            <span class="solutions-tech-link inline-flex items-center gap-1.5 text-[13px] font-bold">
              <span>{{ ui.tx('View Details', 'មើលព័ត៌មាន') }}</span>
              <ArrowRight class="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </span>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- 4. ENGINEERING APPROACH — HOW PLANEC SUPPORTS YOUR PROJECT (5-STAGE WORKFLOW) -->
    <section
      id="engineering-approach"
      data-testid="solutions-engineering-approach"
      class="solutions-workflow-section scroll-mt-28 py-16 sm:py-20"
    >
      <!-- Ambient Flowing Network Constellation Graphic -->
      <svg
        class="solutions-workflow-wave absolute inset-0 w-full h-full pointer-events-none select-none"
        viewBox="0 0 1440 520"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="solWaveGradA" x1="20%" y1="60%" x2="100%" y2="15%">
            <stop offset="0%" stop-color="currentColor" stop-opacity="0" />
            <stop offset="42%" stop-color="currentColor" stop-opacity="0.35" />
            <stop offset="78%" stop-color="#38bdf8" stop-opacity="0.55" />
            <stop offset="100%" stop-color="#3b82f6" stop-opacity="0.15" />
          </linearGradient>
          <linearGradient id="solWaveGradB" x1="0%" y1="90%" x2="100%" y2="35%">
            <stop offset="0%" stop-color="currentColor" stop-opacity="0.06" />
            <stop offset="55%" stop-color="#22d3ee" stop-opacity="0.38" />
            <stop offset="100%" stop-color="#3b82f6" stop-opacity="0.08" />
          </linearGradient>
          <radialGradient id="solNodeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#67e8f9" stop-opacity="0.95" />
            <stop offset="45%" stop-color="#38bdf8" stop-opacity="0.38" />
            <stop offset="100%" stop-color="#38bdf8" stop-opacity="0" />
          </radialGradient>
        </defs>

        <!-- Sweeping Network Ribbons -->
        <path
          d="M 180 470 C 440 420, 620 260, 880 205 C 1100 158, 1270 198, 1460 115"
          stroke="url(#solWaveGradA)"
          stroke-width="1.35"
        />
        <path
          d="M 120 495 C 400 455, 650 305, 920 245 C 1140 196, 1290 238, 1465 170"
          stroke="url(#solWaveGradB)"
          stroke-width="1"
          stroke-opacity="0.72"
        />
        <path
          d="M 30 445 C 330 495, 590 365, 895 290 C 1140 230, 1300 285, 1460 240"
          stroke="url(#solWaveGradB)"
          stroke-width="0.9"
          stroke-opacity="0.55"
        />
        <path
          d="M 540 485 C 760 350, 960 140, 1235 92 C 1340 74, 1410 100, 1460 135"
          stroke="url(#solWaveGradA)"
          stroke-width="1"
          stroke-opacity="0.5"
        />
        <path
          d="M 670 495 C 880 390, 1070 215, 1315 162 C 1380 148, 1425 162, 1465 190"
          stroke="url(#solWaveGradA)"
          stroke-width="0.85"
          stroke-opacity="0.38"
        />

        <!-- Subtle Geometric Mesh Lines (Upper Right) -->
        <g stroke="currentColor" stroke-opacity="0.16" stroke-width="0.8">
          <line x1="895" y1="196" x2="1055" y2="128" />
          <line x1="1055" y1="128" x2="1235" y2="92" />
          <line x1="1235" y1="92" x2="1325" y2="178" />
          <line x1="1055" y1="128" x2="1182" y2="232" />
          <line x1="1182" y1="232" x2="1325" y2="178" />
          <line x1="895" y1="196" x2="1182" y2="232" />
          <line x1="1182" y1="232" x2="1390" y2="275" />
          <line x1="1235" y1="92" x2="1182" y2="232" />
        </g>

        <!-- Glowing Constellation Nodes -->
        <circle cx="895" cy="196" r="14" fill="url(#solNodeGlow)" />
        <circle cx="895" cy="196" r="2.8" fill="#67e8f9" fill-opacity="0.9" />

        <circle cx="1235" cy="92" r="18" fill="url(#solNodeGlow)" />
        <circle cx="1235" cy="92" r="3.4" fill="#67e8f9" fill-opacity="0.9" />

        <circle cx="1182" cy="232" r="15" fill="url(#solNodeGlow)" />
        <circle cx="1182" cy="232" r="3" fill="#38bdf8" fill-opacity="0.85" />

        <circle cx="1325" cy="178" r="13" fill="url(#solNodeGlow)" />
        <circle cx="1325" cy="178" r="2.6" fill="#7dd3fc" fill-opacity="0.85" />

        <circle cx="1055" cy="128" r="10" fill="url(#solNodeGlow)" />
        <circle cx="1055" cy="128" r="2.2" fill="#38bdf8" fill-opacity="0.75" />
      </svg>

      <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="max-w-2xl mb-10 sm:mb-12">
          <div class="mb-4">
            <span class="solutions-eyebrow-pill">
              {{ ui.tx('Engineering Approach', 'ដំណើរការអនុវត្តវិស្វកម្ម') }}
            </span>
          </div>
          <h2 class="solutions-section-heading text-3xl sm:text-4xl font-extrabold leading-tight mb-3.5">
            <span>{{ ui.tx('How PLANEC ', 'របៀបដែល PLANEC ') }}</span>
            <span class="solutions-heading-accent">{{ ui.tx('Supports Your Project', 'គាំទ្រគម្រោងរបស់អ្នក') }}</span>
          </h2>
          <p class="solutions-section-subtitle text-sm sm:text-[15px] leading-relaxed">
            {{
              ui.tx(
                'A structured five-stage engineering workflow from initial requirement discovery to verified hardware supply and technical guidance.',
                'ដំណើរការវិស្វកម្ម ៥ ដំណាក់កាលយ៉ាងមានរបៀបរៀបរយ ចាប់ពីការស្វែងយល់តម្រូវការ រហូតដល់ការផ្គត់ផ្គង់ឧបករណ៍ពិតប្រាកដ និងការណែនាំបច្ចេកទេស។'
              )
            }}
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 lg:gap-6">
          <div
            v-for="(step, idx) in solutionsStore.processSteps"
            :key="step.id || idx"
            :data-testid="`workflow-step-${idx + 1}`"
            class="relative flex"
          >
            <article class="solutions-workflow-card">
              <!-- Top Row: Square Step Badge + Step Title (uniform baseline across 5 cards) -->
              <div class="flex items-start gap-2.5 mb-3.5 lg:min-h-[3.1rem]">
                <span class="solutions-workflow-badge font-mono font-extrabold text-[13px]">
                  {{ String(step.step || idx + 1).padStart(2, '0') }}
                </span>
                <h3 class="solutions-workflow-title flex-1 min-w-0 text-[13.5px] xl:text-[14px] font-bold leading-snug pt-0.5">
                  {{ ui.tx(step.title, step.titleKh || step.title) }}
                </h3>
              </div>

              <!-- Description -->
              <p class="solutions-workflow-desc text-[13px] leading-[1.64]">
                {{ ui.tx(step.description, step.descriptionKh || step.description) }}
              </p>
            </article>

            <!-- Desktop Horizontal Glowing Connector Between Adjacent Cards -->
            <div
              v-if="idx < solutionsStore.processSteps.length - 1"
              aria-hidden="true"
              class="hidden lg:flex items-center absolute top-1/2 -right-6 w-6 -translate-y-1/2 z-20 pointer-events-none"
            >
              <span class="solutions-workflow-connector-line" />
              <span class="solutions-workflow-connector-dot -ml-1.5 shrink-0" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 5. ENTERPRISE CONSULTATION CTA -->
    <section class="solutions-cta-section">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div class="rounded-3xl planec-cta-card p-7 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div class="max-w-2xl space-y-2.5">
            <p class="text-xs font-extrabold uppercase tracking-wider planec-surface-eyebrow">
              {{ ui.tx('Project Engineering & Quotation Desk', 'ផ្នែកប្រឹក្សាវិស្វកម្ម និងសម្រង់តម្លៃ') }}
            </p>
            <h2 class="text-2xl sm:text-3xl font-extrabold leading-tight planec-surface-title">
              {{ ui.tx(pageCms.solutionsPageCopy.ctaTitleEn, pageCms.solutionsPageCopy.ctaTitleKh || pageCms.solutionsPageCopy.ctaTitleEn) }}
            </h2>
            <p class="text-sm planec-surface-body leading-relaxed">
              {{ ui.tx(pageCms.solutionsPageCopy.ctaDescriptionEn, pageCms.solutionsPageCopy.ctaDescriptionKh || pageCms.solutionsPageCopy.ctaDescriptionEn) }}
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              class="h-11 px-6 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 shadow-[0_6px_22px_rgba(14,165,233,0.4)] transition cursor-pointer"
              @click="openConsultation('')"
            >
              <FileText class="w-4 h-4" />
              <span>{{ ui.tx('Request Consultation', 'ស្នើសុំការប្រឹក្សា') }}</span>
            </button>
            <RouterLink
              to="/contact"
              class="h-11 px-5 rounded-xl planec-secondary-btn text-xs sm:text-sm font-bold inline-flex items-center gap-2"
            >
              <span>{{ ui.tx('Contact Our Team', 'ទាក់ទងក្រុមការងារ') }}</span>
              <ArrowRight class="w-4 h-4" />
            </RouterLink>
          </div>
        </div>
      </div>
    </section>

    <!-- CONSULTATION MODAL -->
    <SolutionConsultationModal
      :is-open="consultationOpen"
      :solution-title="selectedSolutionTitle"
      @close="consultationOpen = false"
    />
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import {
  ArrowRight,
  Cable,
  Camera,
  CheckCircle2,
  Factory,
  FileText,
  Flame,
  Network,
  Server,
  Settings2,
  ShieldCheck,
  Waypoints,
} from 'lucide-vue-next';
import PageBannerCarousel from '../components/PageBannerCarousel.vue';
import SolutionConsultationModal from '../components/solutions/SolutionConsultationModal.vue';
import { TECHNOLOGY_CAPABILITIES } from '../data/solutionsSeed.js';
import { useAuthStore } from '../stores/auth.js';
import { usePageCmsStore } from '../stores/pageCms.js';
import { useSolutionsStore } from '../stores/solutions.js';
import { useUiStore } from '../stores/ui.js';

const auth = useAuthStore();
const pageCms = usePageCmsStore();
const solutionsStore = useSolutionsStore();
const ui = useUiStore();

const consultationOpen = ref(false);
const selectedSolutionTitle = ref('');

const ICON_MAP = {
  Cable,
  Camera,
  Factory,
  Flame,
  Network,
  Server,
  ShieldCheck,
  Waypoints,
};

const SOLUTION_DESC_KH = {
  'data-center':
    'ដំណោះស្រាយហេដ្ឋារចនាសម្ព័ន្ធមជ្ឈមណ្ឌលទិន្នន័យពេញលេញ ដែលរចនាឡើងសម្រាប់បរិយាកាស IT មានស្ថិរភាព សុវត្ថិភាព និងអាចពង្រីកបាន។',
  building:
    'ដំណោះស្រាយបច្ចេកវិទ្យារួមបញ្ចូលគ្នាសម្រាប់អគារពាណិជ្ជកម្មទំនើប ការិយាល័យ សណ្ឋាគារ និងអគារសាធារណៈផ្សេងៗ។',
  factory:
    'ហេដ្ឋារចនាសម្ព័ន្ធបណ្តាញឧស្សាហកម្ម សុវត្ថិភាព ទំនាក់ទំនង និងសន្តិសុខដែលអាចទុកចិត្តបានសម្រាប់រោងចក្រ និងតំបន់ឧស្សាហកម្ម។',
};

const CAPABILITY_DESC_KH = {
  'cap-network': 'ស្វីតស្នូល Layer 3, ស្វីតចែកចាយ PoE+, បណ្តាញ Wi-Fi សហគ្រាស និងប្រព័ន្ធគ្រប់គ្រងបណ្តាញកណ្តាល។',
  'cap-cabling': 'ខ្សែកាបស្ពាន់ស្តង់ដារ Cat6, Cat6A និង Cat7A LSZH, ក្បាល Keystone និងបន្ទះ Patch Panel។',
  'cap-fiber': 'ខ្សែអុបទិក Single-mode OS2 និង Multi-mode OM3/OM4, ទូអុបទិក, ឧបករណ៍បម្លែង និងម៉ូឌុល SFP+។',
  'cap-cctv': 'កាមេរ៉ា IP សហគ្រាស, ម៉ាស៊ីនថត NVR និងប្រព័ន្ធគ្រប់គ្រងវីដេអូ VMS ពហុទីតាំងសម្រាប់ការតាមដាន ២៤/៧។',
  'cap-access': 'ឧបករណ៍បញ្ជាទ្វារ IP, ម៉ាស៊ីនអានកាត RFID និងកម្មវិធីគ្រប់គ្រងសិទ្ធិចេញចូលកណ្តាល។',
  'cap-fire': 'ទូបញ្ជាប្រកាសអាសន្នអគ្គិភ័យ Addressable, សេនស័រចាប់ផ្សែង-កម្ដៅ, ប៊ូតុងចុចអាសន្ន និងកណ្តឹងភ្លើងសញ្ញា។',
  'cap-datacenter': 'ទូ Server និង Network Rack 19-inch, ការរៀបចំខ្សែ, Rack PDU និងឧបករណ៍វាស់ស្តង់ដារខ្សែស្ពាន់-អុបទិក។',
  'cap-industrial': 'ស្វីត PoE ឧស្សាហកម្ម DIN-rail ធន់រឹងមាំ និងខ្សែអុបទិកសម្រាប់រោងចក្រផលិត និងឃ្លាំងស្តុកទំនិញ។',
};

function getIcon(name) {
  return ICON_MAP[name] || Server;
}

function getSolutionShortDescription(sol) {
  if (ui.language === 'KH' && SOLUTION_DESC_KH[sol.slug]) {
    return SOLUTION_DESC_KH[sol.slug];
  }
  return sol.shortDescription || sol.heroDescription || '';
}

function getCapabilityDescription(cap) {
  if (ui.language === 'KH' && CAPABILITY_DESC_KH[cap.id]) {
    return CAPABILITY_DESC_KH[cap.id];
  }
  return cap.description;
}

function openConsultation(title) {
  selectedSolutionTitle.value = title || '';
  consultationOpen.value = true;
}

onMounted(() => {
  solutionsStore.syncFromBackend();
});
</script>
