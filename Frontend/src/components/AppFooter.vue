<template>
  <footer
    data-testid="planec-footer"
    class="planec-footer bg-[#071d34] text-slate-300 pt-14 pb-24 md:pb-10 border-t-4 border-cyan-400"
  >
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Top 3-Column Grid: Company, Solutions & Company, Instant Quotation Telegram & Map -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 pb-12 border-b border-slate-800/90">
        <!-- Column 1: Brand & Contact Info -->
        <div class="space-y-4">
          <RouterLink
            to="/"
            class="inline-flex items-center"
            aria-label="PLANEC Co., Ltd."
          >
            <img
              src="/assets/aistudio/planec-logo-transparent-dark.png"
              alt="PLANEC Co., Ltd."
              class="h-11 w-auto object-contain"
            />
          </RouterLink>

          <div class="pt-1 space-y-2.5 text-xs text-slate-300">
            <div class="flex items-start gap-2.5">
              <MapPin class="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <a
                :href="footerContact.googleMapsUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="text-slate-300 hover:text-cyan-400 leading-snug transition-colors"
                :title="ui.tx('Open location on Google Maps', 'បើកទីតាំងលើ Google Maps')"
              >
                {{ translateAddress(footerContact.address, ui.language) }}
              </a>
            </div>
            <div class="flex items-center gap-2.5">
              <Phone class="w-4 h-4 text-cyan-400 shrink-0" />
              <a
                :href="`tel:${footerContact.tel.replace(/[^\d+]/g, '')}`"
                class="hover:text-white transition-colors"
              >
                {{ footerContact.tel }}
              </a>
            </div>
            <div class="flex items-center gap-2.5">
              <Mail class="w-4 h-4 text-cyan-400 shrink-0" />
              <a :href="`mailto:${footerContact.emailSales}`" class="hover:text-white transition-colors">
                {{ footerContact.emailSales }}
              </a>
            </div>
            <div class="flex items-center gap-2.5">
              <Clock class="w-4 h-4 text-cyan-400 shrink-0" />
              <span>{{ ui.tx(footerContact.hours, '៨:០០ ព្រឹក – ៥:០០ ល្ងាច, ច័ន្ទ – សុក្រ') }}</span>
            </div>
          </div>
        </div>

        <!-- Column 2: Solutions & Company -->
        <div>
          <h4 class="font-extrabold text-white text-sm uppercase tracking-wider mb-5 border-l-2 border-cyan-400 pl-2.5">
            {{ ui.tx('Solutions & Company', 'ដំណោះស្រាយ & ក្រុមហ៊ុន') }}
          </h4>
          <ul class="space-y-2.5 text-xs">
            <li v-for="item in solutionLinks" :key="item.path">
              <RouterLink
                :to="item.path"
                class="text-slate-300 hover:text-cyan-400 inline-flex items-center gap-2 transition-colors"
              >
                <ArrowRight class="w-3 h-3 text-slate-500 shrink-0" />
                <span>{{ ui.tx(item.en, item.kh) }}</span>
              </RouterLink>
            </li>
          </ul>
        </div>

        <!-- Column 3: Instant Quotation Telegram & Embedded Map -->
        <div class="space-y-4">
          <h4 class="font-extrabold text-white text-sm uppercase tracking-wider border-l-2 border-cyan-400 pl-2.5">
            {{ ui.tx('Instant Quotation Telegram', 'សម្រង់តម្លៃរហ័សតាម Telegram') }}
          </h4>

          <div class="p-4 rounded-xl bg-[#0d1e33] border border-slate-800/90 space-y-3">
            <p class="text-xs text-slate-300 leading-relaxed">
              {{
                ui.tx(
                  'Send RFQ bill of materials or get instant stock verification from sales:',
                  'ផ្ញើបញ្ជីសម្ភារៈ ឬសាកសួរព័ត៌មានស្តុកភ្លាមៗពីផ្នែកលក់៖'
                )
              }}
            </p>

            <div class="grid grid-cols-3 gap-2.5" data-testid="footer-social-grid">
              <a
                :href="COMPANY_INFO.facebookUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="group flex flex-col items-center justify-center gap-1.5 py-2.5 px-1.5 rounded-xl bg-[#1877F2]/15 hover:bg-[#1877F2] border border-[#1877F2]/40 hover:border-[#3b8df7] text-blue-100 hover:text-white transition-all duration-200 hover:-translate-y-0.5 shadow-sm overflow-hidden"
              >
                <span class="w-7 h-7 rounded-lg bg-[#1877F2] group-hover:bg-white/20 text-white flex items-center justify-center shadow-xs transition-colors">
                  <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94z" />
                  </svg>
                </span>
                <span class="text-[11px] font-bold tracking-tight leading-none text-center">Facebook</span>
              </a>

              <a
                :href="COMPANY_INFO.linkedinUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="group flex flex-col items-center justify-center gap-1.5 py-2.5 px-1.5 rounded-xl bg-[#0A66C2]/15 hover:bg-[#0A66C2] border border-[#0A66C2]/40 hover:border-[#2a83de] text-sky-100 hover:text-white transition-all duration-200 hover:-translate-y-0.5 shadow-sm overflow-hidden"
              >
                <span class="w-7 h-7 rounded-lg bg-[#0A66C2] group-hover:bg-white/20 text-white flex items-center justify-center shadow-xs transition-colors">
                  <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M8.34 17V10.67H6.24V17H8.34M7.29 9.81A1.22 1.22 0 1 0 7.29 7.37A1.22 1.22 0 1 0 7.29 9.81M17.76 17V13.45C17.76 11.55 16.74 10.67 15.39 10.67C14.3 10.67 13.81 11.27 13.54 11.69V10.67H11.44C11.47 11.27 11.44 17 11.44 17H13.54V13.47C13.54 13.28 13.55 13.09 13.61 12.96C13.76 12.59 14.11 12.2 14.69 12.2C15.45 12.2 15.75 12.78 15.75 13.63V17H17.76Z" />
                  </svg>
                </span>
                <span class="text-[11px] font-bold tracking-tight leading-none text-center">LinkedIn</span>
              </a>

              <TelegramContactLink
                data-testid="footer-telegram-btn"
                class="group flex flex-col items-center justify-center gap-1.5 py-2.5 px-1.5 rounded-xl bg-[#229ED9]/15 hover:bg-[#229ED9] border border-[#229ED9]/40 hover:border-[#3cb8f0] text-cyan-100 hover:text-white transition-all duration-200 hover:-translate-y-0.5 shadow-sm overflow-hidden cursor-pointer"
              >
                <span class="w-7 h-7 rounded-lg bg-[#229ED9] group-hover:bg-white/20 text-white flex items-center justify-center shadow-xs transition-colors">
                  <Send class="w-4 h-4 shrink-0" />
                </span>
                <span class="text-[11px] font-bold tracking-tight leading-none text-center">Telegram</span>
              </TelegramContactLink>
            </div>
          </div>

          <!-- Embedded Dark Google Maps Preview -->
          <div class="rounded-xl overflow-hidden border border-slate-800 h-28 relative bg-[#0c1a2b]">
            <iframe
              title="PLANEC Co., Ltd Location Map"
              src="https://maps.google.com/maps?q=11.4982,104.8812&z=15&output=embed"
              class="w-full h-full border-0 filter invert-[90%] hue-rotate-180"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
            />
            <a
              :href="COMPANY_INFO.googleMapsUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="absolute bottom-1.5 right-1.5 bg-slate-950/90 text-[10px] text-cyan-400 px-2.5 py-1 rounded-md backdrop-blur-xs font-semibold hover:underline"
            >
              {{ ui.tx('#B28, Chamkadong, Dangkao →', '#B28 ចំការដូង ដង្កោ →') }}
            </a>
          </div>
        </div>
      </div>

      <!-- Middle Section: Authorized Distributor Brand Strip -->
      <AuthorizedDistributorStrip variant="footer" />

      <!-- Bottom Copyright & Legal Links -->
      <div class="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
        <p class="text-center sm:text-left">
          © {{ new Date().getFullYear() }} <strong class="text-slate-200">PLANEC CO., LTD.</strong>
          {{
            ui.tx(
              'All rights reserved. Registered in Kingdom of Cambodia (Founded 2016).',
              'រក្សាសិទ្ធិគ្រប់យ៉ាង។ ចុះបញ្ជីផ្លូវការនៅព្រះរាជាណាចក្រកម្ពុជា (តាំងពីឆ្នាំ ២០១៦)។'
            )
          }}
        </p>

        <div class="flex flex-wrap items-center justify-center sm:justify-end gap-4 sm:gap-5">
          <RouterLink to="/about-us" class="text-slate-400 hover:text-slate-200 transition-colors whitespace-nowrap">
            {{ ui.tx('Company Profile', 'ប្រវត្តិក្រុមហ៊ុន') }}
          </RouterLink>
          <a
            :href="COMPANY_INFO.facebookUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="text-blue-400 hover:text-blue-300 font-semibold transition-colors whitespace-nowrap"
          >
            Facebook
          </a>
          <a
            :href="COMPANY_INFO.linkedinUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="text-sky-400 hover:text-sky-300 font-semibold transition-colors whitespace-nowrap"
          >
            LinkedIn
          </a>
          <TelegramContactLink
            data-testid="footer-telegram-bot-link"
            class="text-sky-400 hover:text-sky-300 inline-flex items-center gap-1.5 font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Send class="w-3.5 h-3.5 shrink-0" />
            <span>Telegram</span>
          </TelegramContactLink>
          <a
            :href="COMPANY_INFO.googleMapsUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="text-cyan-400 hover:text-cyan-300 font-bold transition-colors whitespace-nowrap"
          >
            Google Maps
          </a>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import { ArrowRight, Clock, Mail, MapPin, Phone, Send } from 'lucide-vue-next';
import TelegramContactLink from './TelegramContactLink.vue';
import AuthorizedDistributorStrip from './AuthorizedDistributorStrip.vue';
import { COMPANY_INFO } from '../data/planecData.js';
import { translateAddress } from '../utils/i18n.js';
import { useUiStore } from '../stores/ui.js';
import { useAboutStore } from '../stores/about.js';

const ui = useUiStore();
const about = useAboutStore();

const footerContact = computed(() => {
  const rawEmail = about.profile?.emailSales || COMPANY_INFO.emailSales;
  const rawHours = about.profile?.businessHours || COMPANY_INFO.hours;
  return {
    address: about.profile?.address || COMPANY_INFO.address,
    tel: about.profile?.phonePrimary || COMPANY_INFO.tel,
    emailSales: rawEmail === 'sale@planec.com.kh' ? 'sales@planec.com.kh' : rawEmail,
    hours:
      rawHours === '8:00 AM – 5:00 PM, Monday – Saturday'
        ? '8:00 AM – 5:00 PM, Monday – Friday'
        : rawHours,
    googleMapsUrl: about.profile?.googleMapsUrl || COMPANY_INFO.googleMapsUrl,
  };
});

const solutionLinks = [
  {
    en: 'Data Center Infrastructure',
    kh: 'ហេដ្ឋារចនាសម្ព័ន្ធមជ្ឈមណ្ឌលទិន្នន័យ',
    path: '/solutions/data-center',
  },
  {
    en: 'Commercial Building Solutions',
    kh: 'ដំណោះស្រាយអគារពាណិជ្ជកម្ម',
    path: '/solutions/building',
  },
  {
    en: 'Factory & Industrial Ethernet',
    kh: 'បណ្តាញរោងចក្រ & ឧស្សាហកម្ម',
    path: '/solutions/factory',
  },
  {
    en: 'Events',
    kh: 'ព្រឹត្តិការណ៍',
    path: '/events',
  },
  {
    en: 'Become a Partner',
    kh: 'ក្លាយជាដៃគូសហការ',
    path: '/partnership#become-a-partner',
  },
  {
    en: 'About Us & Company Overview',
    kh: 'អំពីយើង & ទិដ្ឋភាពក្រុមហ៊ុន',
    path: '/about',
  },
  {
    en: 'BOM Platform (Planec.BOM.com.kh)',
    kh: 'វេទិកា BOM (Planec.BOM.com.kh)',
    path: '/bom',
  },
  {
    en: 'Contact Us & Office Map',
    kh: 'ទំនាក់ទំនង & ផែនទីការិយាល័យ',
    path: '/contact',
  },
  {
    en: 'Knowledge Base & FAQ',
    kh: 'មជ្ឈមណ្ឌលចំណេះដឹង & FAQ',
    path: '/faq',
  },
  {
    en: 'My Quotations History',
    kh: 'ប្រវត្តិសម្រង់តម្លៃរបស់ខ្ញុំ',
    path: '/my-quotations',
  },
  {
    en: 'Shoppable DSRP Catalog',
    kh: 'កាតាឡុកទិញទំនិញផ្លូវការ',
    path: '/shop',
  },
];
</script>
