<template>
  <section class="space-y-6" data-testid="admin-bom-panel">
    <!-- Top Header Bar -->
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h2 class="text-lg font-extrabold text-[#0B2A4A] dark:text-white">
          {{ ui.tx('BOM Page Dashboard — Images & Links', 'ផ្ទាំងគ្រប់គ្រងទំព័រ BOM — រូបភាព និងតំណភ្ជាប់') }}
        </h2>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          {{
            ui.tx(
              'Change the main Planec.BOM.com.kh link, customize per-module destination links, and upload or replace BOM page images.',
              'ប្តូរតំណគេហទំព័រ Planec.BOM.com.kh កំណត់តំណសម្រាប់ប្រព័ន្ធនីមួយៗ និងបញ្ចូល ឬប្តូររូបភាពលើទំព័រ BOM។'
            )
          }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <RouterLink
          to="/bom"
          data-testid="admin-bom-view-live-link"
          class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2138] hover:bg-slate-50 dark:hover:bg-[#132d4c] text-xs font-bold text-[#0B2A4A] dark:text-slate-100 transition whitespace-nowrap"
        >
          <span>{{ ui.tx('View Live /bom →', 'មើលទំព័រ /bom →') }}</span>
        </RouterLink>

        <template v-if="!confirmReset">
          <button
            type="button"
            data-testid="admin-bom-reset-btn"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2138] hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-rose-700 transition cursor-pointer whitespace-nowrap"
            @click="confirmReset = true"
          >
            <RotateCcw class="w-3.5 h-3.5" />
            <span>{{ ui.tx('Reset Defaults', 'កំណត់លំនាំដើម') }}</span>
          </button>
        </template>
        <div v-else class="inline-flex items-center gap-1.5">
          <button
            type="button"
            data-testid="admin-bom-confirm-reset-btn"
            class="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
            @click="handleResetDefaults"
          >
            {{ ui.tx('Confirm Reset', 'បញ្ជាក់ការកំណត់ឡើងវិញ') }}
          </button>
          <button
            type="button"
            class="px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-bold cursor-pointer"
            @click="confirmReset = false"
          >
            {{ ui.tx('Cancel', 'បោះបង់') }}
          </button>
        </div>

        <button
          type="button"
          data-testid="admin-bom-save-btn"
          class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#078DE0] hover:bg-[#0678c2] text-white text-xs font-extrabold transition cursor-pointer whitespace-nowrap"
          @click="handleSave"
        >
          <Save class="w-3.5 h-3.5" />
          <span>{{ ui.tx('Save BOM Changes', 'រក្សាទុកការផ្លាស់ប្តូរ') }}</span>
        </button>
      </div>
    </div>

    <!-- Status Notice / Error Banner -->
    <div
      v-if="statusBanner"
      role="status"
      data-testid="admin-bom-status-banner"
      :class="[
        'px-4 py-3 rounded-xl border text-xs font-bold flex items-center justify-between gap-3',
        statusBanner.type === 'error'
          ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
          : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300',
      ]"
    >
      <div class="flex items-center gap-2">
        <CheckCircle2 v-if="statusBanner.type === 'success'" class="w-4 h-4 shrink-0" />
        <AlertCircle v-else class="w-4 h-4 shrink-0" />
        <span>{{ statusBanner.text }}</span>
      </div>
      <button
        type="button"
        class="text-[11px] underline cursor-pointer shrink-0"
        @click="statusBanner = null"
      >
        {{ ui.tx('Dismiss', 'បិទ') }}
      </button>
    </div>

    <!-- SECTION 1: MAIN PORTAL WEBSITE LINK & HERO IMAGE -->
    <div class="admin-surface-card rounded-2xl bg-white dark:bg-[#0D2138] border border-slate-200 dark:border-slate-800 overflow-hidden">
      <div class="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="text-sm font-extrabold text-[#0B2A4A] dark:text-white flex items-center gap-2">
            <Link2 class="w-4 h-4 text-[#078DE0]" />
            <span>{{ ui.tx('Main BOM Website Link & Hero Banner', 'តំណគេហទំព័រ BOM មេ និងរូបភាព Hero') }}</span>
          </h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {{
              ui.tx(
                'Controls the primary button URL, embedded preview URL, and hero visual displayed at the top of /bom.',
                'គ្រប់គ្រងតំណប៊ូតុងចម្បង ផ្ទាំងមើលជាមុន និងរូបភាព Hero ដែលបង្ហាញនៅផ្នែកខាងលើនៃទំព័រ /bom។'
              )
            }}
          </p>
        </div>
        <span
          v-if="bomStore.config.updatedAt"
          class="text-[11px] font-mono text-slate-400 tabular-nums"
        >
          {{ ui.tx('Last saved:', 'រក្សាទុកចុងក្រោយ៖') }} {{ formatSavedTime(bomStore.config.updatedAt) }}
        </span>
      </div>

      <div class="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- Link & Copy Controls -->
        <div class="lg:col-span-7 space-y-4">
          <div class="space-y-1.5">
            <label for="bom-portal-url-input" class="block text-xs font-bold text-slate-700 dark:text-slate-200">
              {{ ui.tx('BOM Website Link URL *', 'តំណគេហទំព័រ BOM *') }}
            </label>
            <div class="flex items-center gap-2">
              <input
                id="bom-portal-url-input"
                v-model="draft.portalUrl"
                type="url"
                data-testid="admin-bom-portal-url-input"
                placeholder="https://planec.bom.com.kh"
                class="flex-1 h-10 px-3 text-xs font-mono rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#071525] text-slate-900 dark:text-white focus:outline-none focus:border-[#078DE0]"
                @blur="syncLabelIfMatching"
              />
              <a
                v-if="previewPortalUrl"
                :href="previewPortalUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#102B49] hover:bg-slate-100 text-xs font-bold text-[#0B2A4A] dark:text-cyan-300 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <span>{{ ui.tx('Test Link', 'សាកល្បងតំណ') }}</span>
                <ExternalLink class="w-3.5 h-3.5" />
              </a>
            </div>
            <p v-if="errors.portalUrl" role="alert" class="text-[11px] font-semibold text-rose-600">
              {{ errors.portalUrl }}
            </p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="space-y-1.5">
              <div class="flex items-center justify-between gap-2">
                <label for="bom-portal-label-input" class="block text-xs font-bold text-slate-700 dark:text-slate-200">
                  {{ ui.tx('Website Display Name', 'ឈ្មោះគេហទំព័រដែលបង្ហាញ') }}
                </label>
                <button
                  type="button"
                  class="text-[11px] font-bold text-[#078DE0] hover:underline cursor-pointer"
                  @click="autoFillLabel"
                >
                  {{ ui.tx('Auto from URL', 'ទាញពីតំណ') }}
                </button>
              </div>
              <input
                id="bom-portal-label-input"
                v-model="draft.portalLabel"
                type="text"
                data-testid="admin-bom-portal-label-input"
                placeholder="Planec.BOM.com.kh"
                class="w-full h-10 px-3 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#071525] text-slate-900 dark:text-white focus:outline-none focus:border-[#078DE0]"
              />
            </div>

            <div class="space-y-1.5">
              <span class="block text-xs font-bold text-slate-700 dark:text-slate-200">
                {{ ui.tx('Link Open Behavior', 'របៀបបើកតំណ') }}
              </span>
              <div class="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#071525] border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  data-testid="admin-bom-target-same"
                  class="py-1.5 px-2 rounded-lg text-[11px] font-bold transition cursor-pointer"
                  :class="
                    !draft.openInNewTab
                      ? 'bg-white dark:bg-[#102B49] text-[#0B2A4A] dark:text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                  "
                  @click="draft.openInNewTab = false"
                >
                  {{ ui.tx('Same Tab', 'ផ្ទាំងដដែល') }}
                </button>
                <button
                  type="button"
                  data-testid="admin-bom-target-new"
                  class="py-1.5 px-2 rounded-lg text-[11px] font-bold transition cursor-pointer"
                  :class="
                    draft.openInNewTab
                      ? 'bg-white dark:bg-[#102B49] text-[#0B2A4A] dark:text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                  "
                  @click="draft.openInNewTab = true"
                >
                  {{ ui.tx('New Tab', 'ផ្ទាំងថ្មី') }}
                </button>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="space-y-1.5">
              <label for="bom-cta-en-input" class="block text-xs font-bold text-slate-700 dark:text-slate-200">
                {{ ui.tx('Primary Button Label (EN)', 'អក្សរប៊ូតុងចម្បង (EN)') }}
              </label>
              <input
                id="bom-cta-en-input"
                v-model="draft.ctaLabelEn"
                type="text"
                data-testid="admin-bom-cta-en-input"
                class="w-full h-9 px-3 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#071525] text-slate-900 dark:text-white"
              />
            </div>
            <div class="space-y-1.5">
              <label for="bom-cta-kh-input" class="block text-xs font-bold text-slate-700 dark:text-slate-200">
                {{ ui.tx('Primary Button Label (KH)', 'អក្សរប៊ូតុងចម្បង (KH)') }}
              </label>
              <input
                id="bom-cta-kh-input"
                v-model="draft.ctaLabelKh"
                type="text"
                class="w-full h-9 px-3 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#071525] text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="space-y-1.5">
              <label for="bom-hero-title-en" class="block text-xs font-bold text-slate-700 dark:text-slate-200">
                {{ ui.tx('Hero Headline (EN)', 'ចំណងជើង Hero (EN)') }}
              </label>
              <input
                id="bom-hero-title-en"
                v-model="draft.heroTitleEn"
                type="text"
                class="w-full h-9 px-3 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#071525] text-slate-900 dark:text-white"
              />
              <p v-if="errors.heroTitleEn" class="text-[11px] font-semibold text-rose-600">{{ errors.heroTitleEn }}</p>
            </div>
            <div class="space-y-1.5">
              <label for="bom-hero-title-kh" class="block text-xs font-bold text-slate-700 dark:text-slate-200">
                {{ ui.tx('Hero Headline (KH)', 'ចំណងជើង Hero (KH)') }}
              </label>
              <input
                id="bom-hero-title-kh"
                v-model="draft.heroTitleKh"
                type="text"
                class="w-full h-9 px-3 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#071525] text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        <!-- Hero Image Editor -->
        <div class="lg:col-span-5 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <ImageIcon class="w-3.5 h-3.5 text-[#078DE0]" />
              <span>{{ ui.tx('BOM Hero Banner Image', 'រូបភាព Hero ទំព័រ BOM') }}</span>
            </span>
            <button
              type="button"
              data-testid="admin-bom-hero-upload-btn"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B2A4A] hover:bg-[#078DE0] text-white text-[11px] font-bold transition cursor-pointer"
              @click="triggerFileUpload('hero')"
            >
              <Upload class="w-3.5 h-3.5" />
              <span>{{ ui.tx('Upload Image', 'បញ្ចូលរូបភាព') }}</span>
            </button>
          </div>

          <div class="relative aspect-[16/9] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#0B1D32]">
            <img
              v-if="draft.heroImage"
              :src="draft.heroImage"
              alt="BOM Hero Preview"
              data-testid="admin-bom-hero-preview"
              referrerpolicy="no-referrer"
              class="w-full h-full object-cover"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-[#0B1D32]/90 via-transparent to-transparent" />
            <div class="absolute bottom-3 left-3.5 right-3.5">
              <div class="text-[10px] font-semibold text-cyan-300">
                {{ draft.portalLabel || BOM_PORTAL_LABEL }}
              </div>
              <div class="font-mono text-xs font-bold text-white truncate">
                {{ previewPortalUrl || BOM_PORTAL_URL }}
              </div>
            </div>
          </div>

          <div class="space-y-2">
            <label for="bom-hero-image-url" class="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
              {{ ui.tx('Image URL or Local Path', 'តំណរូបភាព ឬទីតាំងឯកសារ') }}
            </label>
            <input
              id="bom-hero-image-url"
              v-model="draft.heroImage"
              type="text"
              data-testid="admin-bom-hero-image-input"
              placeholder="/assets/solutions/solutions-hero.jpg"
              class="w-full h-9 px-3 text-xs font-mono rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#071525] text-slate-900 dark:text-white"
            />
            <p v-if="errors.heroImage" role="alert" class="text-[11px] font-semibold text-rose-600">
              {{ errors.heroImage }}
            </p>

            <select
              aria-label="Choose preset hero image"
              data-testid="admin-bom-hero-preset-select"
              class="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#102B49] text-slate-700 dark:text-slate-200 font-semibold"
              @change="applyPresetImage('hero', $event)"
            >
              <option value="">{{ ui.tx('— Or pick from PLANEC gallery —', '— ឬជ្រើសរើសរូបភាព PLANEC —') }}</option>
              <option v-for="img in BOM_PRESET_IMAGES" :key="img.url" :value="img.url">
                {{ img.label }}
              </option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- SECTION 2: ENGINEERING MODULE CARDS (EDIT IMAGE & CUSTOM LINK PER CARD) -->
    <div class="admin-surface-card rounded-2xl bg-white dark:bg-[#0D2138] border border-slate-200 dark:border-slate-800 overflow-hidden">
      <div class="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
        <h3 class="text-sm font-extrabold text-[#0B2A4A] dark:text-white flex items-center gap-2">
          <ImageIcon class="w-4 h-4 text-[#078DE0]" />
          <span>{{ ui.tx('Engineering Module Cards — Images & Links', 'កាតម៉ូឌុលវិស្វកម្ម — រូបភាព និងតំណភ្ជាប់') }}</span>
        </h3>
        <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
          {{
            ui.tx(
              'Replace any module card photo via file upload, URL, or preset gallery. Leave Custom Link blank to automatically use your main BOM website URL.',
              'ប្តូររូបភាពកាតនីមួយៗដោយបញ្ចូលឯកសារ តំណរូបភាព ឬជ្រើសរើសពីបញ្ជី។ ទុកតំណផ្ទាល់ខ្លួនឱ្យទំនេរដើម្បីប្រើតំណ BOM មេដោយស្វ័យប្រវត្តិ។'
            )
          }}
        </p>
      </div>

      <div class="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div
          v-for="sol in draft.solutions"
          :key="sol.id"
          :data-testid="`admin-bom-card-${sol.id}`"
          class="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#081729] overflow-hidden flex flex-col"
        >
          <!-- Card Image Preview -->
          <div class="relative aspect-[16/9] bg-[#0B1D32] overflow-hidden">
            <img
              :src="sol.image"
              :alt="sol.titleEn"
              :data-testid="`admin-bom-card-preview-${sol.id}`"
              referrerpolicy="no-referrer"
              class="w-full h-full object-cover"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-[#0B1D32]/85 via-transparent to-transparent" />
            <div class="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
              <div class="text-sm font-extrabold text-white leading-tight">
                {{ sol.index }}. {{ ui.tx(sol.titleEn, sol.titleKh) }}
              </div>
              <button
                type="button"
                :data-testid="`admin-bom-upload-${sol.id}`"
                class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#078DE0] hover:bg-[#0678c2] text-white text-[11px] font-bold transition cursor-pointer shrink-0"
                @click="triggerFileUpload(sol.id)"
              >
                <Upload class="w-3 h-3" />
                <span>{{ ui.tx('Upload', 'បញ្ចូលរូប') }}</span>
              </button>
            </div>
          </div>

          <!-- Card Image & Link Form Fields -->
          <div class="p-4 space-y-3 flex-1">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  {{ ui.tx('Card Title (EN)', 'ចំណងជើង (EN)') }}
                </label>
                <input
                  v-model="sol.titleEn"
                  type="text"
                  class="w-full h-8 px-2.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D2138] text-slate-900 dark:text-white"
                />
              </div>
              <div class="space-y-1">
                <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  {{ ui.tx('Card Title (KH)', 'ចំណងជើង (KH)') }}
                </label>
                <input
                  v-model="sol.titleKh"
                  type="text"
                  class="w-full h-8 px-2.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D2138] text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div class="space-y-1">
              <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                {{ ui.tx('Card Image URL / Path', 'តំណរូបភាពកាត') }}
              </label>
              <input
                v-model="sol.image"
                type="text"
                :data-testid="`admin-bom-image-input-${sol.id}`"
                class="w-full h-8 px-2.5 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D2138] text-slate-900 dark:text-white"
              />
              <p
                v-if="errors.solutions?.[sol.id]?.image"
                role="alert"
                class="text-[11px] font-semibold text-rose-600"
              >
                {{ errors.solutions[sol.id].image }}
              </p>
              <select
                :aria-label="`Preset image for ${sol.titleEn}`"
                class="w-full h-8 px-2.5 text-[11px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#102B49] text-slate-700 dark:text-slate-200 font-semibold"
                @change="applyPresetImage(sol.id, $event)"
              >
                <option value="">{{ ui.tx('— Select PLANEC preset photo —', '— ជ្រើសរើសរូបភាព PLANEC —') }}</option>
                <option v-for="img in BOM_PRESET_IMAGES" :key="img.url" :value="img.url">
                  {{ img.label }}
                </option>
              </select>
            </div>

            <div class="space-y-1">
              <label class="block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                {{ ui.tx('Custom Destination Link (Optional)', 'តំណភ្ជាប់ផ្ទាល់ខ្លួន (ជាជម្រើស)') }}
              </label>
              <input
                v-model="sol.customLink"
                type="url"
                :data-testid="`admin-bom-link-input-${sol.id}`"
                :placeholder="effectiveCardUrl(sol)"
                class="w-full h-8 px-2.5 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D2138] text-slate-900 dark:text-white"
              />
              <p
                v-if="errors.solutions?.[sol.id]?.customLink"
                role="alert"
                class="text-[11px] font-semibold text-rose-600"
              >
                {{ errors.solutions[sol.id].customLink }}
              </p>
              <div class="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate">
                {{ ui.tx('Active link:', 'តំណកំពុងប្រើ៖') }} {{ effectiveCardUrl(sol) }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Hidden File Input shared by Hero and Module Image Upload buttons -->
    <input
      ref="fileInputRef"
      type="file"
      accept=".png,.jpg,.jpeg,.webp,.svg,image/png,image/jpeg,image/webp,image/svg+xml"
      class="hidden"
      @change="handleFileSelected"
    />
  </section>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  Link2,
  RotateCcw,
  Save,
  Upload,
} from 'lucide-vue-next';
import { useBomStore } from '../stores/bom.js';
import { useUiStore } from '../stores/ui.js';
import {
  BOM_PORTAL_LABEL,
  BOM_PORTAL_URL,
  BOM_PRESET_IMAGES,
  derivePortalLabelFromUrl,
  normalizeBomUrl,
  resolveSolutionPortalUrl,
  validateBomConfig,
} from '../utils/bomPortal.js';

const ui = useUiStore();
const bomStore = useBomStore();

function cloneConfig(cfg) {
  return JSON.parse(JSON.stringify(cfg));
}

const draft = reactive(cloneConfig(bomStore.config));
const errors = ref({});
const statusBanner = ref(null);
const confirmReset = ref(false);
const fileInputRef = ref(null);
const uploadTarget = ref('hero');

watch(
  () => bomStore.config,
  (next) => {
    Object.assign(draft, cloneConfig(next));
  },
  { deep: true }
);

const previewPortalUrl = computed(() => normalizeBomUrl(draft.portalUrl, ''));

function effectiveCardUrl(sol) {
  return resolveSolutionPortalUrl(sol, previewPortalUrl.value || BOM_PORTAL_URL);
}

function autoFillLabel() {
  const prevLabel = String(draft.portalLabel || BOM_PORTAL_LABEL).trim();
  const derived = derivePortalLabelFromUrl(draft.portalUrl, BOM_PORTAL_LABEL);
  draft.portalLabel = derived;
  draft.ctaLabelEn = `Open ${derived}`;
  draft.ctaLabelKh = `ចូលទៅកាន់ ${derived}`;
  if (prevLabel && prevLabel !== derived) {
    const escaped = prevLabel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(escaped, 'gi');
    if (draft.heroSubtitleEn) draft.heroSubtitleEn = draft.heroSubtitleEn.replace(pattern, derived);
    if (draft.heroSubtitleKh) draft.heroSubtitleKh = draft.heroSubtitleKh.replace(pattern, derived);
  }
}

function syncLabelIfMatching() {
  const normalized = normalizeBomUrl(draft.portalUrl, '');
  if (normalized) {
    draft.portalUrl = normalized;
  }
}

function triggerFileUpload(targetId) {
  uploadTarget.value = targetId;
  if (fileInputRef.value) {
    fileInputRef.value.value = '';
    fileInputRef.value.click();
  }
}

function applyPresetImage(targetId, event) {
  const val = String(event?.target?.value || '').trim();
  if (!val) return;
  assignImageToTarget(targetId, val);
  if (event?.target) event.target.value = '';
}

function assignImageToTarget(targetId, dataOrUrl) {
  if (targetId === 'hero') {
    draft.heroImage = dataOrUrl;
    if (errors.value.heroImage) delete errors.value.heroImage;
    return;
  }
  const found = draft.solutions.find((s) => s.id === targetId);
  if (found) {
    found.image = dataOrUrl;
    if (errors.value.solutions?.[targetId]?.image) {
      delete errors.value.solutions[targetId].image;
    }
  }
}

function compressRasterImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = () => {
      const rawDataUrl = String(reader.result || '');
      if (file.type === 'image/svg+xml' || rawDataUrl.length <= 220000) {
        resolve(rawDataUrl);
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(rawDataUrl);
      img.onload = () => {
        const maxWidth = 1280;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

async function handleFileSelected(event) {
  const file = event?.target?.files?.[0];
  if (!file) return;

  const allowedTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
  if (!allowedTypes.includes(file.type)) {
    statusBanner.value = {
      type: 'error',
      text: ui.tx(
        'Unsupported image type. Please upload PNG, JPG, WEBP, or SVG.',
        'ប្រភេទរូបភាពមិនត្រឹមត្រូវ។ សូមជ្រើសរើស PNG, JPG, WEBP ឬ SVG។'
      ),
    };
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    statusBanner.value = {
      type: 'error',
      text: ui.tx('Image file must be 5 MB or smaller.', 'ឯកសាររូបភាពត្រូវតែតូចជាង 5 MB។'),
    };
    return;
  }

  try {
    const dataUrl = await compressRasterImage(file);
    assignImageToTarget(uploadTarget.value, dataUrl);
    statusBanner.value = {
      type: 'success',
      text: ui.tx(
        `Loaded "${file.name}". Click "Save BOM Changes" to publish it to /bom.`,
        `បានផ្ទុក "${file.name}"។ សូមចុច "រក្សាទុកការផ្លាស់ប្តូរ" ដើម្បីអនុវត្តលើ /bom។`
      ),
    };
  } catch (err) {
    statusBanner.value = {
      type: 'error',
      text: err instanceof Error ? err.message : ui.tx('Failed to process image.', 'មិនអាចដំណើរការរូបភាពបានទេ។'),
    };
  }
}

function handleSave() {
  const check = validateBomConfig(draft);
  errors.value = check.errors;
  if (!check.valid) {
    statusBanner.value = {
      type: 'error',
      text: ui.tx(
        'Please fix the highlighted link or image fields before saving.',
        'សូមកែសម្រួលតំណភ្ជាប់ ឬរូបភាពដែលមិនត្រឹមត្រូវមុនពេលរក្សាទុក។'
      ),
    };
    return;
  }

  bomStore.saveConfig(draft);
  statusBanner.value = {
    type: 'success',
    text: ui.tx(
      'BOM page images and website links have been saved and published to /bom.',
      'រូបភាព និងតំណគេហទំព័រ BOM ត្រូវបានរក្សាទុក និងអនុវត្តលើ /bom រួចរាល់។'
    ),
  };
}

function handleResetDefaults() {
  bomStore.resetToDefaults();
  errors.value = {};
  confirmReset.value = false;
  statusBanner.value = {
    type: 'success',
    text: ui.tx(
      'BOM page restored to default Planec.BOM.com.kh links and images.',
      'បានកំណត់តំណ និងរូបភាពទំព័រ BOM ទៅលំនាំដើមវិញរួចរាល់។'
    ),
  };
}

function formatSavedTime(iso) {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return '';
  }
}
</script>
