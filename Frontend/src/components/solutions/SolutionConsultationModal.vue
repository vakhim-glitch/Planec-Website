<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs"
    role="dialog"
    aria-modal="true"
    aria-labelledby="solution-consult-title"
    @click="$emit('close')"
  >
    <div
      class="w-full max-w-xl rounded-2xl bg-white dark:bg-[#0B1C31] border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
      @click.stop
    >
      <!-- Header -->
      <div class="px-6 py-4 bg-[#0B2A4A] text-white flex items-center justify-between gap-3">
        <div>
          <h3 id="solution-consult-title" class="text-base font-bold">
            {{ ui.tx('Request Solution Consultation & Quotation', 'ស្នើសុំការប្រឹក្សា និងសម្រង់តម្លៃដំណោះស្រាយ') }}
          </h3>
          <p class="text-xs text-slate-300 mt-0.5">
            {{
              solutionTitle
                ? ui.tx(`Topic: ${solutionTitle}`, `ប្រធានបទ៖ ${solutionTitle}`)
                : ui.tx('Share your project requirements with the PLANEC team.', 'ចែករំលែកតម្រូវការគម្រោងរបស់អ្នកជាមួយក្រុមការងារ PLANEC។')
            }}
          </p>
        </div>
        <button
          type="button"
          class="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
          :aria-label="ui.tx('Close consultation dialog', 'បិទផ្ទាំងប្រឹក្សា')"
          @click="$emit('close')"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Body -->
      <div class="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
        <div
          v-if="submittedMsg"
          class="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-start gap-2.5"
        >
          <CheckCircle2 class="w-4 h-4 shrink-0 mt-0.5" />
          <span>{{ submittedMsg }}</span>
        </div>

        <form class="space-y-4" @submit.prevent="submitInquiry">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label for="consult-name" class="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                {{ ui.tx('Full Name *', 'ឈ្មោះពេញ *') }}
              </label>
              <input
                id="consult-name"
                v-model="form.name"
                required
                type="text"
                placeholder="Sok Dara"
                class="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-[#071526] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500/30"
              />
            </div>
            <div>
              <label for="consult-company" class="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                {{ ui.tx('Company / Organization', 'ក្រុមហ៊ុន ឬស្ថាប័ន') }}
              </label>
              <input
                id="consult-company"
                v-model="form.company"
                type="text"
                placeholder="Enterprise Co., Ltd"
                class="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-[#071526] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500/30"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label for="consult-phone" class="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                {{ ui.tx('Phone / Telegram *', 'លេខទូរស័ព្ទ / Telegram *') }}
              </label>
              <input
                id="consult-phone"
                v-model="form.phone"
                required
                type="tel"
                placeholder="+855 12 345 678"
                class="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-[#071526] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500/30"
              />
            </div>
            <div>
              <label for="consult-email" class="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                {{ ui.tx('Email Address *', 'អាសយដ្ឋានអ៊ីមែល *') }}
              </label>
              <input
                id="consult-email"
                v-model="form.email"
                required
                type="email"
                placeholder="project@company.com.kh"
                class="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-[#071526] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500/30"
              />
            </div>
          </div>

          <div>
            <label for="consult-message" class="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
              {{ ui.tx('Project Requirements *', 'តម្រូវការគម្រោង *') }}
            </label>
            <textarea
              id="consult-message"
              v-model="form.message"
              required
              rows="3"
              :placeholder="
                ui.tx(
                  'Tell us about your site type (Data Center, Building, Factory), required systems, or target timeline...',
                  'សូមបញ្ជាក់ពីប្រភេទទីតាំង ប្រព័ន្ធដែលត្រូវការ ឬកាលវិភាគគម្រោង...'
                )
              "
              class="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-[#071526] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500/30"
            />
          </div>

          <p v-if="errorMsg" class="text-xs font-semibold text-rose-600 dark:text-rose-400">
            {{ errorMsg }}
          </p>

          <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
            <TelegramContactLink
              class="px-4 py-2.5 rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/50 hover:bg-sky-100 dark:hover:bg-sky-900/50 text-sky-800 dark:text-sky-300 text-xs font-bold inline-flex items-center gap-2 transition cursor-pointer"
            >
              <Send class="w-3.5 h-3.5" />
              <span>{{ ui.tx('Chat on Telegram', 'ទាក់ទងតាម Telegram') }}</span>
            </TelegramContactLink>

            <button
              type="submit"
              :disabled="submitting"
              class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-xs font-extrabold inline-flex items-center gap-2 transition cursor-pointer disabled:opacity-60"
            >
              <span>{{ submitting ? ui.tx('Submitting...', 'កំពុងបញ្ជូន...') : ui.tx('Submit Project Inquiry', 'បញ្ជូនសំណើគម្រោង') }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, watch } from 'vue';
import { CheckCircle2, Send, X } from 'lucide-vue-next';
import TelegramContactLink from '../TelegramContactLink.vue';
import { useAuthStore } from '../../stores/auth.js';
import { useCatalogStore } from '../../stores/catalog.js';
import { useAboutStore } from '../../stores/about.js';
import { useNotificationsStore } from '../../stores/notifications.js';
import { useUiStore } from '../../stores/ui.js';
import { inquiryApi, isBackendOfflineError } from '../../services/api.js';

const props = defineProps({
  isOpen: { type: Boolean, default: false },
  solutionTitle: { type: String, default: '' },
});

const emit = defineEmits(['close']);

const ui = useUiStore();
const auth = useAuthStore();
const catalog = useCatalogStore();
const aboutStore = useAboutStore();
const notificationsStore = useNotificationsStore();
const submitting = ref(false);
const submittedMsg = ref('');
const errorMsg = ref('');

const form = reactive({
  name: auth.user?.name || '',
  company: auth.user?.company || '',
  phone: auth.user?.phone || '',
  email: auth.user?.email || '',
  message: '',
});

watch(
  () => props.isOpen,
  (open) => {
    if (open) {
      submittedMsg.value = '';
      errorMsg.value = '';
      if (auth.user) {
        if (!form.name) form.name = auth.user.name || '';
        if (!form.company) form.company = auth.user.company || '';
        if (!form.phone) form.phone = auth.user.phone || '';
        if (!form.email) form.email = auth.user.email || '';
      }
    }
  }
);

async function submitInquiry() {
  errorMsg.value = '';
  submittedMsg.value = '';

  if (!form.name.trim() || !form.phone.trim() || !form.email.trim() || !form.message.trim()) {
    errorMsg.value = ui.tx('Please complete all required fields.', 'សូមបំពេញព័ត៌មានចាំបាច់ទាំងអស់។');
    return;
  }

  if (form.message.trim().length < 10) {
    errorMsg.value = ui.tx(
      'Please enter at least 10 characters describing your project requirements.',
      'សូមបញ្ចូលការពិពណ៌នាតម្រូវការគម្រោងយ៉ាងតិច ១០ តួអក្សរ។'
    );
    return;
  }

  submitting.value = true;
  const payload = {
    name: form.name.trim(),
    company: form.company.trim(),
    phone: form.phone.trim(),
    email: form.email.trim(),
    subject: props.solutionTitle ? `Solution Inquiry: ${props.solutionTitle}` : 'Solution Consultation Request',
    message: form.message.trim(),
  };

  try {
    const res = await aboutStore.submitContactInquiry({
      fullName: payload.name,
      companyName: payload.company,
      email: payload.email,
      phone: payload.phone,
      subject: payload.subject,
      inquiryType: 'Project Consultation',
      message: payload.message,
    });

    if (!res?.ok) {
      const firstErr = res?.errors ? Object.values(res.errors)[0] : '';
      errorMsg.value =
        firstErr ||
        res?.message ||
        ui.tx('Please check your details and try again.', 'សូមពិនិត្យព័ត៌មានរបស់អ្នក ហើយសាកល្បងម្តងទៀត។');
      return;
    }

    const isOnline =
      catalog.backendOnline === null ? await catalog.ensureBackendChecked() : catalog.backendOnline;
    if (isOnline) {
      try {
        await inquiryApi.contact(payload);
      } catch (err) {
        if (isBackendOfflineError(err)) {
          catalog.backendOnline = false;
        }
      }
    }

    submittedMsg.value = ui.tx(
      `Your project requirements have been sent to the PLANEC team (Ref: ${res.inquiry?.referenceCode || 'SAVED'}). We will contact you shortly.`,
      `តម្រូវការគម្រោងរបស់អ្នកត្រូវបានបញ្ជូនទៅក្រុមការងារ PLANEC ដោយជោគជ័យ (លេខយោង៖ ${res.inquiry?.referenceCode || 'SAVED'})។`
    );
    form.message = '';
    notificationsStore.notifyUserInquiry(res.inquiry);
    emit('close');
    ui.showToast(ui.tx('Project inquiry submitted.', 'បានបញ្ជូនសំណើគម្រោង។'));
  } catch (err) {
    errorMsg.value =
      err?.response?.data?.message ||
      ui.tx('Unable to submit inquiry right now.', 'មិនអាចបញ្ជូនសំណើបានទេនៅពេលនេះ។');
  } finally {
    submitting.value = false;
  }
}
</script>
