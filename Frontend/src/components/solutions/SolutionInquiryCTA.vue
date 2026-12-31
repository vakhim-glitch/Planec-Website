<template>
  <section
    class="rounded-3xl planec-cta-card p-7 sm:p-10"
  >
    <div class="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
      <div class="max-w-2xl space-y-2.5">
        <p class="text-xs font-extrabold uppercase tracking-widest planec-surface-eyebrow">
          {{ ui.tx('PLANEC Engineering & Integration Team', 'ក្រុមវិស្វកម្ម និងរួមបញ្ចូលប្រព័ន្ធ PLANEC') }}
        </p>
        <h2 class="text-2xl sm:text-3xl font-black tracking-tight planec-surface-title">
          {{ heading || ui.tx('Interested in This Solution?', 'ចាប់អារម្មណ៍លើដំណោះស្រាយនេះមែនទេ?') }}
        </h2>
        <p class="text-sm planec-surface-body leading-relaxed">
          {{
            subtitle ||
            ui.tx(
              'Request a tailored Bill of Materials (BOM), architecture consultation, or official quotation from PLANEC engineers in Phnom Penh.',
              'ស្នើសុំបញ្ជីឧបករណ៍ (BOM) ការប្រឹក្សាស្ថាបត្យកម្មប្រព័ន្ធ ឬសម្រង់តម្លៃផ្លូវការពីវិស្វករ PLANEC នៅភ្នំពេញ។'
            )
          }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-3 shrink-0">
        <button
          type="button"
          class="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#1796df] via-[#0ea5e9] to-[#0369a1] hover:from-[#22aaf5] hover:via-[#38bdf8] hover:to-[#0284c7] text-white border border-cyan-300/75 text-sm font-extrabold shadow-[0_0_24px_rgba(34,211,238,0.45),0_6px_20px_rgba(2,132,199,0.4)] transition cursor-pointer"
          @click="$emit('request-quote')"
        >
          <FileSpreadsheet class="w-4 h-4" />
          <span>{{ ui.tx('Request a Quotation', 'ស្នើសុំសម្រង់តម្លៃ') }}</span>
        </button>

        <RouterLink
          to="/contact"
          class="planec-secondary-btn inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-bold"
        >
          <PhoneCall class="w-4 h-4 text-sky-600 dark:text-[#16D9F5]" />
          <span>{{ ui.tx('Contact Our Team', 'ទាក់ទងក្រុមការងារយើង') }}</span>
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<script setup>
import { FileSpreadsheet, PhoneCall } from 'lucide-vue-next';
import { useUiStore } from '../../stores/ui.js';

const ui = useUiStore();

defineProps({
  heading: { type: String, default: '' },
  subtitle: { type: String, default: '' },
});

defineEmits(['request-quote']);
</script>
