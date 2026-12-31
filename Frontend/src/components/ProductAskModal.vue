<template>
  <div
    v-if="isOpen && product"
    data-testid="product-ask-modal"
    class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs"
    role="dialog"
    aria-modal="true"
    aria-labelledby="product-ask-modal-title"
    @click="$emit('close')"
  >
    <div
      class="w-full max-w-lg max-h-[92vh] rounded-2xl bg-white dark:bg-[#0B1C31] border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden flex flex-col"
      @click.stop
    >
      <!-- Header -->
      <div class="px-5 py-4 bg-[#0B2A4A] text-white flex items-center justify-between gap-3 shrink-0">
        <div class="min-w-0">
          <h3 id="product-ask-modal-title" class="text-sm sm:text-base font-black truncate">
            {{ ui.tx('Ask About This Product', 'សាកសួរអំពីផលិតផលនេះ') }}
          </h3>
          <p class="text-[11px] text-sky-200 mt-0.5 truncate font-mono">
            {{ product.partNumber }} · {{ product.brand }}
          </p>
        </div>
        <button
          type="button"
          aria-label="Close product inquiry dialog"
          class="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer shrink-0"
          @click="$emit('close')"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Form -->
      <form class="p-5 space-y-3.5 overflow-y-auto" novalidate @submit.prevent="handleSubmit">
        <div class="p-3 rounded-xl bg-sky-50/80 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/70 text-[11px] text-sky-900 dark:text-sky-200 leading-relaxed">
          {{
            ui.tx(
              'Your question will be prepared for immediate delivery to sales@planec.com.kh and Telegram @Vaakhimm.',
              'សំណួររបស់អ្នកនឹងត្រូវបានរៀបចំសម្រាប់ផ្ញើភ្លាមៗទៅកាន់ sales@planec.com.kh និង Telegram @Vaakhimm។'
            )
          }}
        </div>

        <div
          v-if="errorMsg"
          role="alert"
          class="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-300"
        >
          {{ errorMsg }}
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label for="ask-product-name" class="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
              {{ ui.tx('Full Name *', 'ឈ្មោះពេញ *') }}
            </label>
            <input
              id="ask-product-name"
              v-model="form.fullName"
              type="text"
              required
              :placeholder="ui.tx('Your full name', 'ឈ្មោះពេញរបស់អ្នក')"
              class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#081728] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            />
          </div>
          <div>
            <label for="ask-product-company" class="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
              {{ ui.tx('Company / Org', 'ក្រុមហ៊ុន / អង្គភាព') }}
            </label>
            <input
              id="ask-product-company"
              v-model="form.companyName"
              type="text"
              :placeholder="ui.tx('Optional', 'ស្រេចចិត្ត')"
              class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#081728] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label for="ask-product-email" class="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
              {{ ui.tx('Email Address *', 'អាសយដ្ឋានអ៊ីមែល *') }}
            </label>
            <input
              id="ask-product-email"
              v-model="form.email"
              type="email"
              required
              placeholder="name@company.com.kh"
              class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#081728] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            />
          </div>
          <div>
            <label for="ask-product-phone" class="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
              {{ ui.tx('Phone / Telegram', 'ទូរស័ព្ទ / Telegram') }}
            </label>
            <input
              id="ask-product-phone"
              v-model="form.phone"
              type="tel"
              placeholder="+855 12 345 678"
              class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#081728] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            />
          </div>
        </div>

        <div>
          <label for="ask-product-message" class="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
            {{ ui.tx('Your Question *', 'សំណួររបស់អ្នក *') }}
          </label>
          <textarea
            id="ask-product-message"
            v-model="form.message"
            rows="3"
            required
            :placeholder="
              ui.tx(
                'Ask about stock availability, project pricing, datasheet, or compatibility...',
                'សាកសួរអំពីស្តុក តម្លៃគម្រោង ឯកសារបច្ចេកទេស ឬភាពឆបគ្នា...'
              )
            "
            class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#081728] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500/40"
          />
        </div>

        <div class="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            class="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            @click="$emit('close')"
          >
            {{ ui.tx('Cancel', 'បោះបង់') }}
          </button>
          <button
            type="submit"
            data-testid="product-ask-submit-btn"
            :disabled="submitting"
            class="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:brightness-110 text-white text-xs font-extrabold shadow-sm transition cursor-pointer disabled:opacity-60"
          >
            <Send class="w-3.5 h-3.5" />
            <span>{{ submitting ? ui.tx('Sending...', 'កំពុងផ្ញើ...') : ui.tx('Send Question', 'ផ្ញើសំណួរ') }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, watch } from 'vue';
import { Send, X } from 'lucide-vue-next';
import { useAboutStore } from '../stores/about.js';
import { useAuthStore } from '../stores/auth.js';
import { useNotificationsStore } from '../stores/notifications.js';
import { useUiStore } from '../stores/ui.js';

const props = defineProps({
  isOpen: { type: Boolean, default: false },
  product: { type: Object, default: null },
});

const emit = defineEmits(['close']);

const about = useAboutStore();
const auth = useAuthStore();
const notifications = useNotificationsStore();
const ui = useUiStore();

const submitting = ref(false);
const errorMsg = ref('');

const form = reactive({
  fullName: '',
  companyName: '',
  email: '',
  phone: '',
  message: '',
});

watch(
  () => props.isOpen,
  (open) => {
    if (open) {
      errorMsg.value = '';
      if (auth.user) {
        if (!form.fullName) form.fullName = auth.user.name || '';
        if (!form.companyName) form.companyName = auth.user.company || '';
        if (!form.email) form.email = auth.user.email || '';
        if (!form.phone) form.phone = auth.user.phone || auth.user.telegramPhone || '';
      }
    }
  }
);

async function handleSubmit() {
  if (!props.product) return;
  errorMsg.value = '';
  submitting.value = true;
  try {
    const res = await about.submitContactInquiry({
      fullName: form.fullName,
      companyName: form.companyName,
      email: form.email,
      phone: form.phone,
      subject: `Product Inquiry: ${props.product.partNumber} (${props.product.brand})`,
      inquiryType: 'Product Inquiry',
      relatedPartNumber: props.product.partNumber,
      message: form.message,
    });

    if (!res?.ok) {
      const firstErr = res?.errors ? Object.values(res.errors)[0] : '';
      errorMsg.value =
        firstErr ||
        res?.message ||
        ui.tx('Please complete all required fields.', 'សូមបំពេញព័ត៌មានចាំបាច់ទាំងអស់។');
      return;
    }

    notifications.notifyUserInquiry(res.inquiry);
    form.message = '';
    emit('close');
  } finally {
    submitting.value = false;
  }
}
</script>
