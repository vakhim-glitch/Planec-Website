<template>
  <div
    v-if="ui.telegramModalOpen"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
    role="dialog"
    aria-modal="true"
    aria-labelledby="vue-telegram-group-title"
    @click="ui.closeTelegramModal()"
  >
    <div
      class="w-full max-w-lg rounded-2xl bg-white dark:bg-[#10243B] border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
      @click.stop
    >
      <div class="bg-[#0B2A4A] dark:bg-[#0B1728] text-white px-6 py-5 flex items-start justify-between gap-4 border-b border-blue-900/60 dark:border-slate-700">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-xl bg-[#229ED9] text-white flex items-center justify-center shadow-md shrink-0">
            <Send class="w-5 h-5" />
          </div>
          <div>
            <h2 id="vue-telegram-group-title" class="text-base sm:text-lg font-black tracking-tight">
              {{ ui.tx('Contact PLANEC on Telegram', 'ទាក់ទង PLANEC តាម Telegram') }}
            </h2>
            <p class="text-xs text-sky-200 mt-0.5">
              {{ ui.tx('Choose your customer type to join the dedicated Telegram Group', 'សូមជ្រើសរើសប្រភេទអតិថិជន ដើម្បីចូលទៅកាន់ក្រុម Telegram របស់យើង') }}
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Close Telegram dialog"
          class="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
          @click="ui.closeTelegramModal()"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <div class="p-6 space-y-3.5">
        <a
          :href="COMPANY_INFO.telegramResellerGroup"
          target="_blank"
          rel="noopener noreferrer"
          class="group flex items-center justify-between gap-4 p-4 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0B1728]/70 hover:border-[#229ED9] hover:bg-sky-50/50 dark:hover:bg-[#1B3552] transition-all"
          @click="ui.closeTelegramModal()"
        >
          <div class="flex items-start gap-3.5 min-w-0">
            <div class="w-11 h-11 rounded-xl bg-sky-500/15 text-sky-600 dark:text-cyan-400 border border-sky-500/30 flex items-center justify-center shrink-0">
              <Building2 class="w-5 h-5" />
            </div>
            <div class="min-w-0">
              <span class="font-black text-sm sm:text-base text-[#0B2A4A] dark:text-slate-100 block">
                {{ ui.tx('Reseller', 'អ្នកលក់បន្ត (Reseller)') }}
              </span>
              <p class="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                {{ ui.tx('System integrators, dealers & business partners — dealer pricing & project stock', 'សម្រាប់ដៃគូចែកចាយ និងអ្នកលក់បន្ត — តម្លៃពិសេស និងស្តុកគម្រោង') }}
              </p>
            </div>
          </div>
          <span class="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#229ED9] group-hover:bg-[#1a8fc6] text-white font-bold text-xs shadow-sm">
            {{ ui.tx('Join', 'ចូល') }}
            <ExternalLink class="w-3.5 h-3.5" />
          </span>
        </a>

        <a
          :href="COMPANY_INFO.telegramNUserGroup"
          target="_blank"
          rel="noopener noreferrer"
          class="group flex items-center justify-between gap-4 p-4 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0B1728]/70 hover:border-[#229ED9] hover:bg-sky-50/50 dark:hover:bg-[#1B3552] transition-all"
          @click="ui.closeTelegramModal()"
        >
          <div class="flex items-start gap-3.5 min-w-0">
            <div class="w-11 h-11 rounded-xl bg-[#229ED9]/15 text-[#229ED9] dark:text-sky-400 border border-[#229ED9]/30 flex items-center justify-center shrink-0">
              <UserCheck class="w-5 h-5" />
            </div>
            <div class="min-w-0">
              <span class="font-black text-sm sm:text-base text-[#0B2A4A] dark:text-slate-100 block">
                {{ ui.tx('End User', 'អតិថិជនទូទៅ (End User)') }}
              </span>
              <p class="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                {{ ui.tx('Corporate & direct end-users — product consultation, quotes & support', 'សម្រាប់អតិថិជនផ្ទាល់ និងក្រុមហ៊ុន — ប្រឹក្សាផលិតផល សម្រង់តម្លៃ និងជំនួយ') }}
              </p>
            </div>
          </div>
          <span class="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#229ED9] group-hover:bg-[#1a8fc6] text-white font-bold text-xs shadow-sm">
            {{ ui.tx('Join', 'ចូល') }}
            <ExternalLink class="w-3.5 h-3.5" />
          </span>
        </a>
      </div>

      <div class="px-6 py-3.5 bg-slate-50 dark:bg-[#0B1728] border-t border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
        <span class="text-[11px] text-slate-500 dark:text-slate-400">
          {{ ui.tx('Sales Hours: 8:00 AM – 5:00 PM (Mon – Sat)', 'ម៉ោងធ្វើការ៖ ៨:០០ ព្រឹក – ៥:០០ ល្ងាច (ចន្ទ – សៅរ៍)') }}
        </span>
        <button
          type="button"
          class="px-3.5 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition cursor-pointer"
          @click="ui.closeTelegramModal()"
        >
          {{ ui.tx('Close', 'បិទ') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { Building2, ExternalLink, Send, UserCheck, X } from 'lucide-vue-next';
import { useUiStore } from '../stores/ui.js';
import { COMPANY_INFO } from '../data/planecData.js';

const ui = useUiStore();
</script>
