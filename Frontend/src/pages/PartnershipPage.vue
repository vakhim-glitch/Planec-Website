<template>
  <div>
    <!-- Full-Bleed 4:1 Partnership Hero Banner -->
    <PageBannerCarousel
      :slides="pageCms.getBannerSlides('partnership')"
      aria-label="PLANEC Partnership Banner"
      sr-heading="PLANEC Authorized Distributor & Global Technology Partnerships"
    />

    <!-- Slanted Brand Strip -->
    <section class="py-8 px-4 sm:px-6 lg:px-8 bg-white border-b border-slate-200">
      <AuthorizedDistributorStrip variant="homepage" />
    </section>

    <section id="certified-domains" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 scroll-mt-24">
      <!-- Interactive Partner Directory (Search, Filter, Staff Upload + 4-Col Crisp Brand Cards) -->
      <div id="partner-directory" class="space-y-6 scroll-mt-24">
        <!-- Search, Filter & Add Partner Toolbar -->
        <div
          class="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div class="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
            <div class="relative flex-1 max-w-sm">
              <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                v-model="searchQuery"
                type="search"
                :placeholder="ui.tx('Search partners by brand or country...', 'ស្វែងរកដៃគូតាមម៉ាក ឬប្រទេស...')"
                class="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400/60"
              />
            </div>

            <div class="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200 self-start">
              <button
                v-for="tab in FILTER_TABS"
                :key="tab.value"
                type="button"
                class="px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap"
                :class="
                  activeFilter === tab.value
                    ? 'bg-gradient-to-r from-[#0284c7] to-[#0ea5e9] text-white shadow-[0_2px_10px_rgba(14,165,233,0.38)]'
                    : 'text-slate-600 hover:text-slate-900'
                "
                @click="activeFilter = tab.value"
              >
                {{ ui.tx(tab.labelEn, tab.labelKh) }}
              </button>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href="#become-a-partner"
              data-testid="partnership-become-partner-shortcut"
              class="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-cyan-300/80 bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:brightness-110 text-white text-xs font-extrabold transition shadow-[0_0_16px_rgba(14,165,233,0.42)] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              @click.prevent="scrollToBecomePartner"
            >
              <Handshake class="w-4 h-4 shrink-0" />
              <span>{{ ui.tx(pageCms.partnershipPageCopy.shortcutLabelEn, pageCms.partnershipPageCopy.shortcutLabelKh) }}</span>
              <ArrowDownRight class="w-3.5 h-3.5 shrink-0" />
            </a>

            <RouterLink
              v-if="auth.isStaff"
              to="/admin?tab=page-cms&page=partnership"
              data-testid="partnership-staff-edit-btn"
              class="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#0B2A4A] text-xs font-extrabold transition shadow-xs whitespace-nowrap shrink-0"
            >
              <Settings2 class="w-3.5 h-3.5 text-sky-600" />
              <span>{{ ui.tx('Edit Partnership Page', 'កែទំព័រភាពជាដៃគូ') }}</span>
            </RouterLink>

            <button
              v-if="auth.isStaff"
              type="button"
              class="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-[#122d4c] hover:bg-slate-800 dark:hover:bg-[#183b63] border border-slate-700/60 text-white text-xs font-extrabold transition shadow-xs cursor-pointer whitespace-nowrap shrink-0"
              @click="openCreatePartner"
            >
              <Plus class="w-4 h-4 text-sky-400" />
              <span>{{ ui.tx('Add Partner & Upload Logo', 'បន្ថែមដៃគូ និងបញ្ចូលឡូហ្គោ') }}</span>
            </button>
          </div>
        </div>

        <!-- 4-Column Official Partner Directory Grid -->
        <div
          v-if="filteredPartners.length > 0"
          class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          data-testid="partner-directory-grid"
        >
          <article
            v-for="p in filteredPartners"
            :key="p.id"
            :data-testid="`partner-card-${slugifyCategory(p.name)}`"
            class="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:shadow-md transition flex flex-col justify-between gap-4"
          >
            <div class="space-y-3.5">
              <!-- Crisp Light Brand Logo Stage (stays bright in Dark Mode so all logos stay crystal clear) -->
              <div
                class="partner-logo-stage h-20 w-full rounded-xl border border-slate-200 flex items-center justify-center px-4 py-2.5 overflow-hidden"
              >
                <img
                  v-if="p.logo && !brokenLogos[p.id]"
                  :src="p.logo"
                  :alt="`${p.name} logo`"
                  referrerpolicy="no-referrer"
                  class="max-h-12 max-w-[85%] w-auto object-contain select-none"
                  @error="markLogoBroken(p.id)"
                />
                <div v-else class="flex items-center gap-2.5">
                  <span
                    class="w-9 h-9 rounded-lg bg-[#0B2A4A] text-cyan-400 font-black text-sm flex items-center justify-center shrink-0"
                  >
                    {{ getInitials(p.name) }}
                  </span>
                  <span class="text-sm font-black text-[#0B2A4A] tracking-tight truncate max-w-[130px]">
                    {{ p.name.split(' ')[0] }}
                  </span>
                </div>
              </div>

              <!-- Badge + Country Row -->
              <div class="flex items-center justify-between gap-2">
                <span
                  class="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-extrabold uppercase tracking-wide truncate max-w-[70%]"
                >
                  {{ translatePartnerBadge(p.badge, ui.language) }}
                </span>
                <span class="text-[11px] font-semibold text-slate-500 whitespace-nowrap shrink-0">
                  {{ translateCountry(p.country, ui.language) }}
                </span>
              </div>

              <!-- Name & Specialization -->
              <div>
                <h3 class="text-base font-black text-[#0B2A4A] leading-snug">{{ p.name }}</h3>
                <p class="text-xs text-slate-600 mt-1.5 leading-relaxed line-clamp-2">
                  {{ translatePartner(p, ui.language).tagline || translatePartner(p, ui.language).description }}
                </p>
              </div>
            </div>

            <!-- Footer Actions -->
            <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
              <a
                v-if="p.website"
                :href="p.website"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1 font-bold text-[#0B2A4A] hover:text-sky-500 transition"
              >
                <span>{{ ui.tx('Website', 'គេហទំព័រ') }}</span>
                <ExternalLink class="w-3.5 h-3.5" />
              </a>
              <span v-else class="inline-flex items-center gap-1 text-emerald-600 font-bold">
                <ShieldCheck class="w-3.5 h-3.5" />
                <span>{{ ui.tx('Verified Channel', 'ដៃគូផ្លូវការ') }}</span>
              </span>

              <button
                v-if="auth.isStaff"
                type="button"
                class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-700 transition cursor-pointer whitespace-nowrap"
                @click="openEditPartner(p)"
              >
                <Upload class="w-3 h-3" />
                <span>{{ p.logo ? ui.tx('Edit Logo', 'កែឡូហ្គោ') : ui.tx('Upload Logo', 'បញ្ចូលឡូហ្គោ') }}</span>
              </button>
            </div>
          </article>
        </div>

        <div
          v-else
          class="p-10 rounded-2xl bg-white border border-slate-200 text-center space-y-2"
        >
          <p class="text-sm font-bold text-[#0B2A4A]">
            {{ ui.tx('No partners match your filter.', 'រកមិនឃើញដៃគូតាមការស្វែងរករបស់អ្នកទេ។') }}
          </p>
          <button
            type="button"
            class="text-xs font-extrabold text-sky-500 hover:underline cursor-pointer"
            @click="resetPartnerFilters"
          >
            {{ ui.tx('Reset search & filter', 'កំណត់ការស្វែងរកឡើងវិញ') }}
          </button>
        </div>
      </div>

      <!-- Become a Partner Section (Visually Separated from Authorized Partners) -->
      <div
        id="become-a-partner"
        data-testid="become-a-partner-section"
        class="pt-14 sm:pt-20 mt-10 sm:mt-14 border-t border-slate-200 dark:border-slate-800/80 scroll-mt-24"
      >
        <span id="partner-apply" class="sr-only" />

        <!-- Welcome Section Title Above the Card -->
        <div class="max-w-4xl mx-auto mb-7 sm:mb-9 space-y-2.5">
          <h2
            data-testid="become-a-partner-welcome"
            class="text-2xl sm:text-3xl font-black tracking-tight text-[#0B2A4A] dark:text-white leading-tight"
          >
            {{
              ui.tx(
                pageCms.partnershipPageCopy.welcomeTitleEn,
                pageCms.partnershipPageCopy.welcomeTitleKh
              )
            }}
          </h2>
          <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
            {{
              ui.tx(
                pageCms.partnershipPageCopy.welcomeSubtitleEn,
                pageCms.partnershipPageCopy.welcomeSubtitleKh
              )
            }}
          </p>
        </div>

        <!-- Become a Partner Application Form Card -->
        <div
          class="max-w-4xl mx-auto rounded-2xl overflow-hidden border border-slate-200 dark:border-sky-500/30 shadow-sm bg-white"
        >
          <div class="p-6 sm:p-8 bg-gradient-to-r from-[#041836] via-[#072b59] to-[#083e7a] text-white border-b border-sky-400/25">
            <h3
              data-testid="become-a-partner-heading"
              class="text-xl sm:text-2xl font-black tracking-tight text-white"
            >
              {{
                ui.tx(
                  pageCms.partnershipPageCopy.cardTitleEn,
                  pageCms.partnershipPageCopy.cardTitleKh
                )
              }}
            </h3>
            <p class="text-xs sm:text-sm text-sky-100/85 mt-1.5 max-w-2xl leading-relaxed">
              {{
                ui.tx(
                  pageCms.partnershipPageCopy.cardSubtitleEn,
                  pageCms.partnershipPageCopy.cardSubtitleKh
                )
              }}
            </p>
          </div>

          <div class="p-6 sm:p-8 space-y-6">
            <div
              v-if="applySuccess"
              data-testid="partner-apply-success"
              class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800"
            >
              {{ applySuccess }}
            </div>
            <div
              v-if="applyError"
              data-testid="partner-apply-error"
              class="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700"
            >
              {{ applyError }}
            </div>

            <form class="space-y-5" @submit.prevent="submitApplication">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label for="partner-company-name" class="block text-xs font-bold text-slate-700 mb-1.5">
                    {{ ui.tx('Company Legal Name / Shop Name *', 'ឈ្មោះក្រុមហ៊ុនផ្លូវការ / ឈ្មោះហាង *') }}
                  </label>
                  <input
                    id="partner-company-name"
                    v-model="form.company_name"
                    data-testid="partner-company-input"
                    required
                    type="text"
                    :placeholder="
                      ui.tx(
                        'e.g. Royal Trust Telecom Co., Ltd / Phnom Penh Network Supply',
                        'ឧ. ក្រុមហ៊ុន រ៉ូយ៉ាល់ ត្រាស តេលេខម / ហាងផ្គត់ផ្គង់បណ្តាញភ្នំពេញ'
                      )
                    "
                    class="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400/60"
                  />
                </div>
                <div>
                  <label for="partner-contact-person" class="block text-xs font-bold text-slate-700 mb-1.5">
                    {{ ui.tx('Key Contact Person *', 'ឈ្មោះអ្នកទំនាក់ទំនងសំខាន់ *') }}
                  </label>
                  <input
                    id="partner-contact-person"
                    v-model="form.contact_name"
                    data-testid="partner-contact-input"
                    required
                    type="text"
                    :placeholder="ui.tx('e.g. Sok Dara', 'ឧ. សុខ តារា')"
                    class="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400/60"
                  />
                </div>
                <div>
                  <label for="partner-email" class="block text-xs font-bold text-slate-700 mb-1.5">
                    {{ ui.tx('Email *', 'អ៊ីមែល *') }}
                  </label>
                  <input
                    id="partner-email"
                    v-model="form.email"
                    data-testid="partner-email-input"
                    required
                    type="email"
                    :placeholder="ui.tx('e.g. contact@company.com.kh', 'ឧ. contact@company.com.kh')"
                    class="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400/60"
                  />
                </div>
                <div>
                  <label for="partner-address" class="block text-xs font-bold text-slate-700 mb-1.5">
                    {{ ui.tx('Address *', 'អាសយដ្ឋាន *') }}
                  </label>
                  <input
                    id="partner-address"
                    v-model="form.address"
                    data-testid="partner-address-input"
                    required
                    type="text"
                    :placeholder="ui.tx('e.g. #28, Street 271, Phnom Penh', 'ឧ. ផ្ទះលេខ ២៨ ផ្លូវ ២៧១ ភ្នំពេញ')"
                    class="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400/60"
                  />
                </div>
                <div>
                  <label for="partner-position" class="block text-xs font-bold text-slate-700 mb-1.5">
                    {{ ui.tx('Position *', 'តួនាទី *') }}
                  </label>
                  <input
                    id="partner-position"
                    v-model="form.position"
                    data-testid="partner-position-input"
                    required
                    type="text"
                    :placeholder="ui.tx('e.g. Procurement Manager / Managing Director', 'ឧ. ប្រធានផ្នែកលទ្ធកម្ម / នាយកគ្រប់គ្រង')"
                    class="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400/60"
                  />
                </div>
                <div>
                  <label for="partner-telegram-number" class="block text-xs font-bold text-slate-700 mb-1.5">
                    {{ ui.tx('Telegram Number *', 'លេខ Telegram *') }}
                  </label>
                  <input
                    id="partner-telegram-number"
                    v-model="form.phone"
                    data-testid="partner-telegram-input"
                    required
                    type="text"
                    placeholder="+855 12 345 678 or @username"
                    class="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400/60"
                  />
                </div>
              </div>

            <!-- Authorized Product Seller Selectable Text Boxes -->
            <div>
              <div class="flex items-center justify-between gap-2 mb-3">
                <label class="text-xs font-bold text-slate-700">
                  {{
                    ui.tx(
                      'Authorized Product Seller (Select all that apply)',
                      'អ្នកលក់ផលិតផលផ្លូវការ (ជ្រើសរើសតាមត្រូវការ)'
                    )
                  }}
                </label>
                <span class="text-xs font-extrabold text-sky-500 whitespace-nowrap">
                  {{ form.productCategories.length }} {{ ui.tx('selected', 'បានជ្រើសរើស') }}
                </span>
              </div>

              <div
                class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"
                data-testid="partner-product-seller-grid"
              >
                <button
                  v-for="item in AUTHORIZED_PRODUCT_SELLER_OPTIONS"
                  :key="item.id"
                  type="button"
                  :data-testid="`partner-product-seller-${item.id}`"
                  :aria-pressed="form.productCategories.includes(item.label) ? 'true' : 'false'"
                  class="partner-product-box group relative min-h-[54px] w-full rounded-xl border px-3.5 py-2.5 text-left flex items-center gap-2.5 transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  :class="
                    form.productCategories.includes(item.label)
                      ? 'bg-sky-50 border-sky-400 ring-1 ring-sky-400/60 text-[#0B2A4A] shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-sky-300 hover:bg-sky-50/40'
                  "
                  @click="toggleProductCategory(item.label)"
                >
                  <span
                    aria-hidden="true"
                    class="w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors"
                    :class="
                      form.productCategories.includes(item.label)
                        ? 'bg-sky-500 border-sky-500 text-white'
                        : 'bg-white border-slate-300 text-transparent group-hover:border-sky-400'
                    "
                  >
                    <Check class="w-3 h-3 stroke-[3]" />
                  </span>
                  <span class="text-xs font-bold leading-snug">
                    {{ ui.tx(item.label, item.labelKh) }}
                  </span>
                </button>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5">
                {{ ui.tx('Additional Project Details or Notes', 'ព័ត៌មានបន្ថែម ឬកំណត់ចំណាំគម្រោង') }}
              </label>
              <textarea
                v-model="form.notes"
                rows="3"
                :placeholder="ui.tx('Provide details about current commercial towers, data center builds, or reseller inquiries...', 'បញ្ជាក់ព័ត៌មានលម្អិតអំពីគម្រោងអគារពាណិជ្ជកម្ម មជ្ឈមណ្ឌលទិន្នន័យ ឬសំណួរអំពីការចែកចាយ...')"
                class="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400/60"
              />
            </div>

            <button
              type="submit"
              :disabled="submitting"
              class="w-full py-3.5 px-6 rounded-xl border border-cyan-300/70 bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:brightness-110 text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 transition shadow-[0_0_20px_rgba(14,165,233,0.42)] cursor-pointer disabled:opacity-60"
            >
              <Send class="w-4 h-4" />
              <span>
                {{
                  submitting
                    ? ui.tx('Submitting...', 'កំពុងបញ្ជូន...')
                    : ui.tx('Submit Partner Application', 'បញ្ជូនពាក្យស្នើសុំជាដៃគូ')
                }}
              </span>
            </button>
            </form>
          </div>
        </div>
      </div>
    </section>

    <!-- Staff Partner Create / Logo Upload Modal -->
    <PartnerLogoUpload
      :is-open="isLogoModalOpen"
      :is-create-mode="isCreatePartnerMode"
      :partner="editingPartner"
      @close="isLogoModalOpen = false"
      @save="handleSavePartner"
    />
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { ArrowDownRight, Check, ExternalLink, Handshake, Plus, Search, Send, Settings2, ShieldCheck, Upload } from 'lucide-vue-next';
import AuthorizedDistributorStrip from '../components/AuthorizedDistributorStrip.vue';
import PageBannerCarousel from '../components/PageBannerCarousel.vue';
import PartnerLogoUpload from '../components/PartnerLogoUpload.vue';
import { useAuthStore } from '../stores/auth.js';
import { useCatalogStore } from '../stores/catalog.js';
import { usePageCmsStore } from '../stores/pageCms.js';
import { useUiStore } from '../stores/ui.js';
import { useAboutStore } from '../stores/about.js';
import { useNotificationsStore } from '../stores/notifications.js';
import { inquiryApi, isBackendOfflineError } from '../services/api.js';
import { translateCountry, translatePartner, translatePartnerBadge } from '../utils/i18n.js';
import { slugifyCategory } from '../utils/pageCms.js';
import {
  AUTHORIZED_PRODUCT_SELLER_OPTIONS,
  toggleProductCategorySelection,
  validatePartnerApplication,
} from '../utils/partnerApplication.js';

const ui = useUiStore();
const auth = useAuthStore();
const catalog = useCatalogStore();
const pageCms = usePageCmsStore();
const aboutStore = useAboutStore();
const notificationsStore = useNotificationsStore();

const FILTER_TABS = [
  { value: 'all', labelEn: 'All', labelKh: 'ទាំងអស់' },
  { value: 'distributors', labelEn: 'Distributors', labelKh: 'អ្នកចែកចាយ' },
  { value: 'partners', labelEn: 'Partners', labelKh: 'ដៃគូ' },
];

const searchQuery = ref('');
const activeFilter = ref('all');
const brokenLogos = reactive({});

const isLogoModalOpen = ref(false);
const isCreatePartnerMode = ref(false);
const editingPartner = ref(null);

const filteredPartners = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return catalog.partners.filter((p) => {
    const badgeLower = `${p.badge || ''} ${p.category || ''}`.toLowerCase();
    if (activeFilter.value === 'distributors' && !badgeLower.includes('distributor')) {
      return false;
    }
    if (activeFilter.value === 'partners' && badgeLower.includes('distributor')) {
      return false;
    }
    if (!q) return true;
    return (
      (p.name || '').toLowerCase().includes(q) ||
      (p.country || '').toLowerCase().includes(q) ||
      (p.badge || '').toLowerCase().includes(q) ||
      (p.tagline || '').toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q)
    );
  });
});

function markLogoBroken(partnerId) {
  brokenLogos[partnerId] = true;
}

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return String(name || 'P').slice(0, 2).toUpperCase();
}

function resetPartnerFilters() {
  searchQuery.value = '';
  activeFilter.value = 'all';
}

function scrollToBecomePartner() {
  const el = document.getElementById('become-a-partner');
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function openCreatePartner() {
  editingPartner.value = null;
  isCreatePartnerMode.value = true;
  isLogoModalOpen.value = true;
}

function openEditPartner(partner) {
  editingPartner.value = partner;
  isCreatePartnerMode.value = false;
  isLogoModalOpen.value = true;
}

async function handleSavePartner(payload) {
  try {
    const saved = await catalog.savePartner(
      {
        id: isCreatePartnerMode.value ? null : payload.id,
        name: payload.name,
        badge: payload.badge,
        country: payload.country,
        website: payload.website,
        tagline: payload.tagline,
        description: payload.description || payload.tagline,
        logo: payload.logo,
      },
      payload.logoFile || null,
      payload.logo || ''
    );
    if (saved?.id) {
      delete brokenLogos[saved.id];
    }
    ui.showToast(
      ui.tx(`Partner "${payload.name}" saved successfully.`, `បានរក្សាទុកដៃគូ "${payload.name}" ដោយជោគជ័យ។`),
      'success'
    );
  } catch (err) {
    ui.showToast(err?.message || 'Unable to save partner logo.', 'error');
  }
}

const form = reactive({
  company_name: auth.user?.company || '',
  contact_name: auth.user?.name || '',
  email: auth.user?.email || '',
  address: auth.user?.address || '',
  position: auth.user?.position || '',
  phone: auth.user?.telegramPhone || auth.user?.phone || auth.user?.telegramUsername || '',
  productCategories: [],
  notes: '',
});

const submitting = ref(false);
const applySuccess = ref('');
const applyError = ref('');

function toggleProductCategory(label) {
  form.productCategories = toggleProductCategorySelection(form.productCategories, label);
}

async function submitApplication() {
  submitting.value = true;
  applySuccess.value = '';
  applyError.value = '';
  try {
    const validation = validatePartnerApplication(form);
    if (!validation.valid) {
      applyError.value = ui.tx(validation.errorEn, validation.errorKh);
      return;
    }

    const {
      companyName,
      contactName,
      email,
      address,
      position,
      phone,
      productCategories,
      notes,
      messageBody,
    } = validation.normalized;

    const res = await aboutStore.submitContactInquiry({
      fullName: contactName,
      companyName,
      email,
      phone,
      subject: `Partner Application: ${companyName}`,
      inquiryType: 'Business Partnership',
      message: messageBody,
    });

    if (!res?.ok) {
      const firstErr = res?.errors ? Object.values(res.errors)[0] : '';
      applyError.value =
        firstErr ||
        res?.message ||
        ui.tx('Please check your application details and try again.', 'សូមពិនិត្យព័ត៌មានពាក្យស្នើសុំរបស់អ្នក ហើយសាកល្បងម្តងទៀត។');
      return;
    }

    const isOnline =
      catalog.backendOnline === null ? await catalog.ensureBackendChecked() : catalog.backendOnline;
    if (isOnline) {
      try {
        await inquiryApi.partnerApply({
          company_name: companyName,
          contact_name: contactName,
          email,
          address,
          position,
          phone,
          product_categories: [...productCategories],
          brands: [...productCategories],
          notes,
        });
      } catch (err) {
        if (isBackendOfflineError(err)) catalog.backendOnline = false;
      }
    }

    const refCode = res.inquiry?.referenceCode ? ` (${res.inquiry.referenceCode})` : '';
    applySuccess.value = ui.tx(
      `Application submitted${refCode}! PLANEC Channel Sales will review your reseller request and reach out shortly.`,
      `បានបញ្ជូនពាក្យស្នើសុំដោយជោគជ័យ${refCode}! ផ្នែកដៃគូលក់ PLANEC នឹងពិនិត្យ និងទាក់ទងទៅវិញក្នុងពេលឆាប់ៗ។`
    );
    notificationsStore.notifyUserInquiry(res.inquiry);
    ui.showToast(
      ui.tx('Partner application submitted successfully.', 'បានបញ្ជូនពាក្យស្នើសុំជាដៃគូដោយជោគជ័យ។')
    );
    form.company_name = '';
    form.contact_name = '';
    form.email = '';
    form.address = '';
    form.position = '';
    form.phone = '';
    form.productCategories = [];
    form.notes = '';
  } finally {
    submitting.value = false;
  }
}
</script>
