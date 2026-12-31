<template>
  <div class="bg-[#F8FAFC] dark:bg-[#071525] text-slate-900 dark:text-slate-100 transition-colors">
    <!-- SECTION 1: CORPORATE BOM HERO & DIRECT CONNECTION TO CONFIGURED BOM WEBSITE -->
    <section
      data-testid="bom-hero"
      class="planec-hero-surface"
    >
      <div
        class="absolute inset-0 opacity-20 dark:opacity-20 pointer-events-none"
        style="
          background-image: linear-gradient(to right, rgba(2, 132, 199, 0.16) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(2, 132, 199, 0.16) 1px, transparent 1px);
          background-size: 40px 40px;
        "
      />
      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <!-- Left Proposition Column -->
          <div class="lg:col-span-7 flex flex-col justify-center space-y-6">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="flex flex-wrap items-center gap-2 text-xs font-semibold planec-surface-eyebrow">
                <span>PLANEC Engineering Portal</span>
                <span aria-hidden="true">·</span>
                <span class="font-mono font-bold" data-testid="bom-portal-label">{{ bom.portalLabel }}</span>
                <span aria-hidden="true">·</span>
                <span>{{ ui.tx('Official DSRP Pricing', 'តម្លៃផ្លូវការ DSRP') }}</span>
              </div>

              <RouterLink
                v-if="canManageBom"
                to="/admin?tab=bom-cms"
                data-testid="bom-edit-dashboard-shortcut"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-sky-700 dark:text-cyan-200 text-xs font-bold transition-colors whitespace-nowrap shrink-0"
              >
                <SlidersHorizontal class="w-3.5 h-3.5 shrink-0" />
                <span>{{ ui.tx('Edit BOM Page', 'កែសម្រួលទំព័រ BOM') }}</span>
              </RouterLink>
            </div>

            <h1
              class="text-3xl sm:text-4xl lg:text-[46px] font-black tracking-tight leading-[1.1] planec-surface-title max-w-2xl"
              style="text-wrap: balance"
            >
              {{ ui.tx(bom.config.heroTitleEn, bom.config.heroTitleKh) }}
            </h1>

            <p class="text-sm sm:text-base planec-surface-body leading-relaxed max-w-xl">
              {{ ui.tx(bom.config.heroSubtitleEn, bom.config.heroSubtitleKh) }}
            </p>

            <!-- Primary Action Row -->
            <div class="flex flex-wrap items-center gap-3 pt-1">
              <a
                :href="bom.portalUrl"
                :target="linkTarget"
                :rel="linkRel"
                data-testid="bom-open-portal-primary"
                class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#078DE0] hover:bg-[#0678c2] text-white text-sm font-extrabold tracking-tight transition-colors whitespace-nowrap shrink-0 shadow-sm"
              >
                <span>{{ ui.tx(bom.config.ctaLabelEn, bom.config.ctaLabelKh) }}</span>
                <ExternalLink class="w-4 h-4 shrink-0" />
              </a>

              <button
                type="button"
                data-testid="bom-toggle-embed-btn"
                class="planec-secondary-btn inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
                @click="toggleEmbeddedPortal"
              >
                <Globe class="w-4 h-4 text-sky-600 dark:text-cyan-300 shrink-0" />
                <span>
                  {{
                    showEmbed
                      ? ui.tx('Hide Portal Preview', 'លាក់ផ្ទាំងមើលជាមុន')
                      : ui.tx('Preview Portal Here', 'មើលគេហទំព័រនៅទីនេះ')
                  }}
                </span>
              </button>

              <button
                type="button"
                data-testid="bom-copy-url-btn"
                class="planec-secondary-btn inline-flex items-center gap-1.5 px-3.5 py-3 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                @click="copyPortalUrl"
              >
                <Check v-if="copied" class="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400 shrink-0" />
                <Copy v-else class="w-3.5 h-3.5 text-slate-500 dark:text-slate-300 shrink-0" />
                <span>{{ copied ? ui.tx('Copied URL', 'បានចម្លងតំណ') : ui.tx('Copy Link', 'ចម្លងតំណ') }}</span>
              </button>
            </div>
          </div>

          <!-- Right Visual Focal Card -->
          <div class="lg:col-span-5 flex flex-col">
            <div class="flex-1 rounded-2xl overflow-hidden planec-surface-card flex flex-col">
              <div class="relative h-56 sm:h-64 lg:flex-1 overflow-hidden">
                <img
                  :src="bom.heroImage"
                  alt="PLANEC BOM engineering design workspace and ICT infrastructure"
                  data-testid="bom-hero-image"
                  referrerpolicy="no-referrer"
                  class="w-full h-full object-cover"
                />
                <div class="absolute inset-0 bg-gradient-to-t from-[#0B1D32]/90 via-[#0B1D32]/35 to-transparent" />
                <div class="absolute bottom-4 left-5 right-5">
                  <div class="text-xs font-semibold text-cyan-300">
                    {{ ui.tx('Dedicated Engineering Domain', 'គេហទំព័រវិស្វកម្មផ្លូវការ') }}
                  </div>
                  <div
                    data-testid="bom-hero-url-display"
                    class="font-mono text-lg sm:text-xl font-bold text-white tracking-tight mt-0.5 truncate"
                  >
                    {{ bom.portalUrl }}
                  </div>
                </div>
              </div>

              <div class="p-5 grid grid-cols-3 gap-4 border-t planec-surface-divider text-center">
                <div>
                  <div class="font-mono text-xl font-extrabold planec-surface-title tabular-nums">{{ bom.solutions.length }}</div>
                  <div class="text-[11px] planec-surface-muted mt-0.5">{{ ui.tx('Core Systems', 'ប្រព័ន្ធស្នូល') }}</div>
                </div>
                <div class="border-x planec-surface-divider">
                  <div class="font-mono text-xl font-extrabold planec-surface-eyebrow tabular-nums">{{ catalog.authorizedBrands.length }}</div>
                  <div class="text-[11px] planec-surface-muted mt-0.5">{{ ui.tx('Authorized Brands', 'ម៉ាកផ្លូវការ') }}</div>
                </div>
                <div>
                  <div class="font-mono text-xl font-extrabold planec-surface-title tabular-nums">DSRP</div>
                  <div class="text-[11px] planec-surface-muted mt-0.5">{{ ui.tx('Live Quotations', 'តម្លៃបច្ចុប្បន្ន') }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Optional Live Embedded Window to Configured BOM Portal URL -->
        <div
          v-if="showEmbed"
          data-testid="bom-embedded-portal"
          class="mt-8 rounded-2xl overflow-hidden border border-[#244c77] bg-[#081626]"
        >
          <div class="px-4 py-3 bg-[#102B49] border-b border-[#1f446d] flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2 text-xs font-mono text-cyan-300 truncate">
              <Globe class="w-4 h-4 shrink-0" />
              <span class="truncate">{{ activePortalUrl }}</span>
            </div>
            <div class="flex items-center gap-2">
              <a
                :href="activePortalUrl"
                :target="linkTarget"
                :rel="linkRel"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#078DE0] hover:bg-[#0678c2] text-white text-xs font-bold transition-colors whitespace-nowrap"
              >
                <span>{{ ui.tx('Open Full Website', 'បើកគេហទំព័រពេញ') }}</span>
                <ExternalLink class="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                aria-label="Close portal preview"
                class="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-slate-200 cursor-pointer"
                @click="showEmbed = false"
              >
                {{ ui.tx('Close', 'បិទ') }}
              </button>
            </div>
          </div>
          <div class="relative bg-white">
            <iframe
              :src="activePortalUrl"
              :title="`${bom.portalLabel} Engineering Platform`"
              class="w-full h-[540px] border-0"
              loading="lazy"
            />
          </div>
          <div class="px-4 py-2.5 bg-[#0B1D32] border-t border-[#1c3d62] text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
            <span>
              {{
                ui.tx(
                  `If your browser blocks embedded cross-domain viewing, use "Open Full Website" to access ${bom.portalLabel} directly.`,
                  `ប្រសិនបើកម្មវិធីរុករកមិនអនុញ្ញាតឱ្យបង្ហាញផ្ទាំងខាងក្នុង សូមចុច "បើកគេហទំព័រពេញ" ដើម្បីចូលទៅកាន់ ${bom.portalLabel} ដោយផ្ទាល់។`
                )
              }}
            </span>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 2: FOUR CORE BOM ENGINEERING SYSTEMS -->
    <section data-testid="bom-systems-grid" class="py-14 sm:py-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div class="space-y-2 max-w-2xl">
            <p class="text-xs font-bold tracking-[0.14em] uppercase text-[#0074C8] dark:text-sky-400">
              {{ ui.tx('Engineering Modules', 'ម៉ូឌុលរចនាវិស្វកម្ម') }}
            </p>
            <h2 class="text-2xl sm:text-3xl font-black tracking-tight text-[#0B2A4A] dark:text-white">
              {{
                ui.tx(
                  `What You Can Configure on ${bom.portalLabel}`,
                  `អ្វីដែលអ្នកអាចរចនា និងគណនាលើ ${bom.portalLabel}`
                )
              }}
            </h2>
          </div>
          <a
            :href="bom.portalUrl"
            :target="linkTarget"
            :rel="linkRel"
            class="inline-flex items-center gap-1.5 text-sm font-bold text-[#0074C8] dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
          >
            <span>{{ ui.tx('Launch full BOM workspace', 'បើកវេទិកា BOM ពេញលេញ') }}</span>
            <ArrowRight class="w-4 h-4" />
          </a>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          <article
            v-for="sol in bom.solutions"
            :key="sol.id"
            class="group rounded-2xl overflow-hidden bg-white dark:bg-[#0D2138] border border-slate-200/90 dark:border-slate-800 flex flex-col transition-colors hover:border-[#078DE0]/60"
          >
            <div class="relative aspect-[16/9] overflow-hidden bg-[#0B1D32]">
              <img
                :src="sol.image"
                :alt="ui.tx(sol.titleEn, sol.titleKh)"
                :data-testid="`bom-card-image-${sol.id}`"
                referrerpolicy="no-referrer"
                class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-[#0B1D32]/85 via-[#0B1D32]/25 to-transparent" />
              <div class="absolute bottom-4 left-5 right-5">
                <h3 class="text-lg sm:text-xl font-extrabold text-white leading-snug">
                  {{ sol.index }}. {{ ui.tx(sol.titleEn, sol.titleKh) }}
                </h3>
              </div>
            </div>

            <div class="p-6 flex-1 flex flex-col justify-between space-y-5">
              <div class="space-y-4">
                <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {{ ui.tx(sol.summaryEn, sol.summaryKh) }}
                </p>
                <ul class="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                  <li
                    v-for="(item, idx) in ui.language === 'kh' ? sol.highlightsKh : sol.highlightsEn"
                    :key="idx"
                    class="flex items-center gap-2"
                  >
                    <Check class="w-3.5 h-3.5 text-[#078DE0] dark:text-cyan-400 shrink-0" />
                    <span>{{ item }}</span>
                  </li>
                </ul>
              </div>

              <div class="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <a
                  :href="resolveSolutionPortalUrl(sol, bom.portalUrl)"
                  :target="linkTarget"
                  :rel="linkRel"
                  :data-testid="`bom-launch-${sol.id}`"
                  class="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B2A4A] hover:bg-[#078DE0] dark:bg-[#078DE0] dark:hover:bg-[#0678c2] text-white text-xs font-bold transition-colors whitespace-nowrap"
                >
                  <span>{{ ui.tx('Configure on BOM', 'រចនាលើ BOM') }}</span>
                  <ExternalLink class="w-3.5 h-3.5" />
                </a>
                <RouterLink
                  :to="{ path: '/shop', query: { category: sol.shopCategory } }"
                  class="inline-flex items-center gap-1 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-[#0074C8] dark:hover:text-cyan-400 transition-colors whitespace-nowrap"
                >
                  <span>{{ ui.tx('Browse Hardware', 'មើលផលិតផល') }}</span>
                  <ArrowRight class="w-3.5 h-3.5" />
                </RouterLink>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- SECTION 3: INTERACTIVE QUICK BOM SCOPE PLANNER & HANDOFF -->
    <section
      data-testid="bom-quick-planner"
      class="py-14 sm:py-20 bg-white dark:bg-[#0A1A2D] border-t border-slate-200/80 dark:border-slate-800"
    >
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <!-- Inputs Column -->
          <div class="lg:col-span-6 space-y-6">
            <div class="space-y-2">
              <p class="text-xs font-bold tracking-[0.14em] uppercase text-[#0074C8] dark:text-sky-400">
                {{ ui.tx('Quick Scope Pre-Sizing', 'ការគណនាទំហំគម្រោងរហ័ស') }}
              </p>
              <h2 class="text-2xl sm:text-3xl font-black tracking-tight text-[#0B2A4A] dark:text-white">
                {{
                  ui.tx(
                    `Estimate Your Project Before Launching ${bom.portalLabel}`,
                    `ប៉ាន់ស្មានគម្រោងរបស់អ្នក មុនពេលបើក ${bom.portalLabel}`
                  )
                }}
              </h2>
              <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {{
                  ui.tx(
                    `Adjust your approximate quantities below to preview core infrastructure requirements, then pass your scope straight to ${bom.portalLabel}.`,
                    `កំណត់បរិមាណប៉ាន់ស្មានខាងក្រោមដើម្បីមើលតម្រូវការសម្ភារៈស្នូល បន្ទាប់មកបន្តទៅ ${bom.portalLabel} ដោយផ្ទាល់។`
                  )
                }}
              </p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label class="block p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#0D2138] border border-slate-200 dark:border-slate-800 space-y-2">
                <span class="block text-xs font-bold text-[#0B2A4A] dark:text-slate-200">
                  {{ ui.tx('CCTV IP Cameras', 'កាមេរ៉ា IP CCTV') }}
                </span>
                <input
                  v-model.number="scope.cameras"
                  type="number"
                  min="0"
                  max="256"
                  data-testid="bom-input-cameras"
                  class="w-full h-10 px-3 rounded-lg bg-white dark:bg-[#071525] border border-slate-300 dark:border-slate-700 font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums focus:outline-none focus:border-[#078DE0]"
                />
              </label>

              <label class="block p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#0D2138] border border-slate-200 dark:border-slate-800 space-y-2">
                <span class="block text-xs font-bold text-[#0B2A4A] dark:text-slate-200">
                  {{ ui.tx('Data Network Points', 'ចំណុចបណ្តាញទិន្នន័យ') }}
                </span>
                <input
                  v-model.number="scope.networkPoints"
                  type="number"
                  min="0"
                  max="500"
                  data-testid="bom-input-network"
                  class="w-full h-10 px-3 rounded-lg bg-white dark:bg-[#071525] border border-slate-300 dark:border-slate-700 font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums focus:outline-none focus:border-[#078DE0]"
                />
              </label>

              <label class="block p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#0D2138] border border-slate-200 dark:border-slate-800 space-y-2">
                <span class="block text-xs font-bold text-[#0B2A4A] dark:text-slate-200">
                  {{ ui.tx('Access Control Doors', 'ទ្វារ Access Control') }}
                </span>
                <input
                  v-model.number="scope.doors"
                  type="number"
                  min="0"
                  max="128"
                  data-testid="bom-input-doors"
                  class="w-full h-10 px-3 rounded-lg bg-white dark:bg-[#071525] border border-slate-300 dark:border-slate-700 font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums focus:outline-none focus:border-[#078DE0]"
                />
              </label>

              <label class="block p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#0D2138] border border-slate-200 dark:border-slate-800 space-y-2">
                <span class="block text-xs font-bold text-[#0B2A4A] dark:text-slate-200">
                  {{ ui.tx('Fire Alarm Devices', 'ឧបករណ៍អគ្គិភ័យ') }}
                </span>
                <input
                  v-model.number="scope.fireDevices"
                  type="number"
                  min="0"
                  max="500"
                  data-testid="bom-input-fire"
                  class="w-full h-10 px-3 rounded-lg bg-white dark:bg-[#071525] border border-slate-300 dark:border-slate-700 font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums focus:outline-none focus:border-[#078DE0]"
                />
              </label>
            </div>
          </div>

          <!-- Calculated Summary & Launch Panel -->
          <div class="lg:col-span-6 rounded-2xl planec-cta-card p-6 sm:p-8 space-y-6">
            <div class="flex items-center justify-between gap-4 pb-4 border-b planec-surface-divider">
              <div>
                <div class="text-xs font-semibold planec-surface-eyebrow">
                  {{ ui.tx('Estimated Infrastructure Baseline', 'ការប៉ាន់ស្មានហេដ្ឋារចនាសម្ព័ន្ធមូលដ្ឋាន') }}
                </div>
                <div class="text-lg font-extrabold planec-surface-title mt-0.5">
                  {{ estimate.totalEndpoints }} {{ ui.tx('Total Field Endpoints', 'ចំណុចឧបករណ៍សរុប') }}
                </div>
              </div>
              <Calculator class="w-6 h-6 planec-surface-eyebrow shrink-0" />
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-3 gap-4" data-testid="bom-estimate-results">
              <div class="p-3.5 rounded-xl planec-stat-tile">
                <div class="text-[11px] planec-surface-muted">{{ ui.tx('NVR Capacity', 'ទំហំ NVR') }}</div>
                <div class="font-mono text-lg font-extrabold planec-surface-title tabular-nums mt-1">
                  {{ estimate.nvrChannels > 0 ? `${estimate.nvrChannels} CH` : '—' }}
                </div>
              </div>
              <div class="p-3.5 rounded-xl planec-stat-tile">
                <div class="text-[11px] planec-surface-muted">{{ ui.tx('24P Patch Panels', 'Patch Panel 24P') }}</div>
                <div class="font-mono text-lg font-extrabold planec-surface-title tabular-nums mt-1">
                  {{ estimate.patchPanels24P }}
                </div>
              </div>
              <div class="p-3.5 rounded-xl planec-stat-tile">
                <div class="text-[11px] planec-surface-muted">{{ ui.tx('Cat6 Boxes (305m)', 'ប្រអប់ Cat6 (305m)') }}</div>
                <div class="font-mono text-lg font-extrabold planec-surface-eyebrow tabular-nums mt-1">
                  {{ estimate.cat6Boxes305m }}
                </div>
              </div>
              <div class="p-3.5 rounded-xl planec-stat-tile">
                <div class="text-[11px] planec-surface-muted">{{ ui.tx('Network Rack', 'ទូ Rack បណ្តាញ') }}</div>
                <div class="font-mono text-lg font-extrabold planec-surface-title tabular-nums mt-1">
                  {{ estimate.recommendedRackU > 0 ? `${estimate.recommendedRackU}U` : '—' }}
                </div>
              </div>
              <div class="p-3.5 rounded-xl planec-stat-tile">
                <div class="text-[11px] planec-surface-muted">{{ ui.tx('Door Controllers', 'Controller ទ្វារ') }}</div>
                <div class="font-mono text-lg font-extrabold planec-surface-title tabular-nums mt-1">
                  {{ estimate.accessControllers }}
                </div>
              </div>
              <div class="p-3.5 rounded-xl planec-stat-tile">
                <div class="text-[11px] planec-surface-muted">{{ ui.tx('Fire Cable (500m)', 'ខ្សែភ្លើង (500m)') }}</div>
                <div class="font-mono text-lg font-extrabold planec-surface-eyebrow tabular-nums mt-1">
                  {{ estimate.fireCableRolls500m }}
                </div>
              </div>
            </div>

            <div class="pt-2 flex flex-wrap items-center gap-3">
              <a
                :href="scopedPortalUrl"
                :target="linkTarget"
                :rel="linkRel"
                data-testid="bom-continue-portal-btn"
                class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#078DE0] hover:bg-[#0678c2] text-white text-sm font-extrabold transition-colors whitespace-nowrap shadow-sm"
              >
                <span>{{ ui.tx(`Continue on ${bom.portalLabel}`, `បន្តលើ ${bom.portalLabel}`) }}</span>
                <ExternalLink class="w-4 h-4 shrink-0" />
              </a>

              <RouterLink
                to="/contact"
                class="planec-secondary-btn inline-flex items-center gap-1.5 px-4 py-3 rounded-xl text-xs font-bold whitespace-nowrap"
              >
                <span>{{ ui.tx('Request Engineering Support', 'ស្នើសុំជំនួយវិស្វកម្ម') }}</span>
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
import { computed, reactive, ref } from 'vue';
import { RouterLink } from 'vue-router';
import {
  ArrowRight,
  Calculator,
  Check,
  Copy,
  ExternalLink,
  Globe,
  SlidersHorizontal,
} from 'lucide-vue-next';
import { useAuthStore } from '../stores/auth.js';
import { useBomStore } from '../stores/bom.js';
import { useCatalogStore } from '../stores/catalog.js';
import { useUiStore } from '../stores/ui.js';
import {
  buildBomPortalUrl,
  calculateQuickBomEstimate,
  resolveSolutionPortalUrl,
} from '../utils/bomPortal.js';

const ui = useUiStore();
const auth = useAuthStore();
const bom = useBomStore();
const catalog = useCatalogStore();

const scope = reactive({
  cameras: 12,
  networkPoints: 24,
  doors: 4,
  fireDevices: 20,
});

const showEmbed = ref(false);
const copied = ref(false);

const canManageBom = computed(
  () => auth.user?.role === 'admin' || auth.user?.role === 'sales'
);

const linkTarget = computed(() => (bom.config.openInNewTab ? '_blank' : undefined));
const linkRel = computed(() => (bom.config.openInNewTab ? 'noopener noreferrer' : undefined));

const estimate = computed(() => calculateQuickBomEstimate(scope));

const scopedPortalUrl = computed(() =>
  buildBomPortalUrl(
    '',
    {
      cameras: estimate.value.cameras,
      networkPoints: estimate.value.networkPoints,
      doors: estimate.value.doors,
      fireDevices: estimate.value.fireDevices,
    },
    bom.portalUrl
  )
);

const activePortalUrl = computed(() =>
  estimate.value.totalEndpoints > 0 ? scopedPortalUrl.value : bom.portalUrl
);

function toggleEmbeddedPortal() {
  showEmbed.value = !showEmbed.value;
}

async function copyPortalUrl() {
  try {
    await navigator.clipboard.writeText(bom.portalUrl);
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, 2400);
  } catch {
    copied.value = false;
  }
}
</script>
