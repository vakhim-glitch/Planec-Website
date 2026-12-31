<template>
  <div class="max-w-lg mx-auto px-4 py-14">
    <div class="auth-surface bg-white dark:bg-[#10243B] rounded-2xl border border-slate-200 dark:border-[#334155] shadow-lg overflow-hidden">
      <div class="px-6 py-5 bg-[#0B2A4A] dark:bg-[#123252] border-b border-blue-900/40 dark:border-[#334155] text-white">
        <h1 class="text-xl font-black text-white">
          {{ mode === 'register' ? ui.tx('Create PLANEC Account', 'បង្កើតគណនី PLANEC') : ui.tx('Sign In to PLANEC Portal', 'ចូលគណនី PLANEC') }}
        </h1>
        <p class="text-xs text-slate-300 mt-1">
          {{ ui.tx('Sign in with your PLANEC corporate or B2B customer account.', 'ចូលប្រើប្រាស់ដោយប្រើគណនីបុគ្គលិក ឬអតិថិជន B2B របស់ PLANEC។') }}
        </p>
      </div>

      <div
        v-if="!pendingApprovalDone"
        class="grid grid-cols-2 border-b border-slate-200 dark:border-[#334155] bg-slate-50 dark:bg-[#0B1728]"
      >
        <RouterLink
          to="/login"
          data-testid="auth-page-signin-tab"
          class="py-3 text-center text-xs font-extrabold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-400"
          :class="
            mode === 'login'
              ? 'auth-tab-active bg-white dark:bg-[#10243B] text-[#0B2A4A] dark:text-[#E2E8F0] border-b-2 border-[#0B2A4A] dark:border-sky-400'
              : 'auth-tab-inactive text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-[#E2E8F0] hover:bg-slate-100/80 dark:hover:bg-[#1B3552]'
          "
        >
          {{ ui.tx('Sign In', 'ចូលគណនី') }}
        </RouterLink>
        <RouterLink
          to="/register"
          data-testid="auth-page-register-tab"
          class="py-3 text-center text-xs font-extrabold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-400"
          :class="
            mode === 'register'
              ? 'auth-tab-active bg-white dark:bg-[#10243B] text-[#0B2A4A] dark:text-[#E2E8F0] border-b-2 border-[#0B2A4A] dark:border-sky-400'
              : 'auth-tab-inactive text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-[#E2E8F0] hover:bg-slate-100/80 dark:hover:bg-[#1B3552]'
          "
        >
          {{ ui.tx('Register', 'ចុះឈ្មោះ') }}
        </RouterLink>
      </div>

      <!-- Pending Reseller Approval Confirmation View -->
      <div
        v-if="pendingApprovalDone"
        data-testid="reseller-pending-confirmation"
        class="p-6 space-y-4 bg-white dark:bg-[#10243B] text-center"
      >
        <div class="w-12 h-12 rounded-2xl bg-sky-100 dark:bg-sky-500/20 text-sky-600 dark:text-cyan-300 flex items-center justify-center mx-auto border border-sky-200 dark:border-cyan-400/35">
          <Clock class="w-6 h-6" />
        </div>
        <div class="space-y-1.5">
          <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-cyan-200 border border-sky-200 dark:border-cyan-400/35">
            {{ ui.tx('Waiting for Admin / Staff Approval', 'កំពុងរង់ចាំការអនុម័តពី Admin ឬបុគ្គលិក') }}
          </span>
          <h2 class="text-lg font-black text-[#0B2A4A] dark:text-white">
            {{ ui.tx('Re-seller Application Submitted', 'បានដាក់ស្នើសុំគណនី Re-seller រួចរាល់') }}
          </h2>
          <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {{
              ui.tx(
                'Your account has been created, and your Re-seller partner request is awaiting verification from PLANEC Admin or Staff. While waiting, standard List Prices apply.',
                'គណនីរបស់អ្នកត្រូវបានបង្កើតហើយ សំណើសុំគណនី Re-seller កំពុងរង់ចាំការផ្ទៀងផ្ទាត់ និងអនុម័តពី Admin ឬបុគ្គលិក PLANEC។ ក្នុងអំឡុងពេលរង់ចាំ តម្លៃបញ្ជីធម្មតានឹងត្រូវបានប្រើ។'
              )
            }}
          </p>
        </div>
        <div class="flex flex-col sm:flex-row gap-2.5 pt-2">
          <RouterLink
            to="/account"
            data-testid="reseller-pending-go-account"
            class="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-xs font-extrabold transition text-center"
          >
            {{ ui.tx('Go to My Account', 'ទៅកាន់គណនីរបស់ខ្ញុំ') }}
          </RouterLink>
          <RouterLink
            to="/products"
            class="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 dark:border-[#334155] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#1B3552] text-xs font-bold transition text-center"
          >
            {{ ui.tx('Browse Products', 'មើលផលិតផល') }}
          </RouterLink>
        </div>
      </div>

      <form v-else class="p-6 space-y-4 bg-white dark:bg-[#10243B]" @submit.prevent="handleSubmit">
        <div
          v-if="errorMsg"
          class="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-400/40 text-xs font-semibold text-rose-700 dark:text-rose-200"
        >
          {{ errorMsg }}
        </div>

        <template v-if="mode === 'register'">
          <div>
            <span
              id="auth-page-account-type-label"
              class="account-type-label block text-[11px] font-extrabold uppercase tracking-wider mb-2.5"
            >
              {{ ui.tx('SELECT ACCOUNT TYPE *', 'ជ្រើសរើសប្រភេទគណនី *') }}
            </span>
            <div
              role="radiogroup"
              aria-labelledby="auth-page-account-type-label"
              class="grid grid-cols-2 gap-3"
            >
              <button
                type="button"
                role="radio"
                data-testid="auth-page-type-nuser"
                :aria-checked="form.accountType === 'n-user'"
                :data-selected="form.accountType === 'n-user' ? 'true' : 'false'"
                class="account-type-card"
                @click="form.accountType = 'n-user'"
              >
                <span class="account-type-title">End User</span>
                <span class="account-type-subtitle">{{ ui.tx('Standard List Price', 'តម្លៃផ្លូវការ (List Price)') }}</span>
              </button>
              <button
                type="button"
                role="radio"
                data-testid="auth-page-type-reseller"
                :aria-checked="form.accountType === 'reseller'"
                :data-selected="form.accountType === 'reseller' ? 'true' : 'false'"
                class="account-type-card"
                @click="form.accountType = 'reseller'"
              >
                <span class="account-type-title">Re-seller</span>
                <span class="account-type-subtitle">{{ ui.tx('Requires Staff Approval', 'ត្រូវការការអនុម័តពីបុគ្គលិក') }}</span>
              </button>
            </div>

            <div
              v-if="form.accountType === 'reseller'"
              data-testid="auth-page-reseller-notice"
              class="mt-3 p-3 rounded-xl bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-cyan-400/35 text-[11px] text-sky-900 dark:text-sky-100 flex items-start gap-2"
            >
              <Clock class="w-4 h-4 text-sky-600 dark:text-cyan-300 shrink-0 mt-0.5" />
              <span>
                {{
                  ui.tx(
                    'Re-seller accounts require Admin or Staff approval before Partner Reseller pricing activates. Standard List Price applies while waiting.',
                    'គណនី Re-seller ត្រូវការការអនុម័តពី Admin ឬបុគ្គលិកជាមុនសិន ទើបអាចប្រើតម្លៃដៃគូបាន។ តម្លៃបញ្ជីធម្មតានឹងត្រូវអនុវត្តក្នុងអំឡុងពេលរង់ចាំ។'
                  )
                }}
              </span>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-[11px] font-bold text-slate-600 dark:text-[#CBD5E1] mb-1">{{ ui.tx('Full Name *', 'ឈ្មោះពេញ *') }}</label>
              <input v-model="form.name" required type="text" class="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-[#334155] bg-white dark:bg-[#0B1728] text-slate-900 dark:text-[#E2E8F0] hover:border-slate-300 dark:hover:border-slate-500 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/25 focus:outline-none transition" />
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 dark:text-[#CBD5E1] mb-1">
                {{ form.accountType === 'reseller' ? ui.tx('Company Name *', 'ឈ្មោះក្រុមហ៊ុន *') : ui.tx('Company', 'ក្រុមហ៊ុន') }}
              </label>
              <input v-model="form.company" :required="form.accountType === 'reseller'" type="text" class="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-[#334155] bg-white dark:bg-[#0B1728] text-slate-900 dark:text-[#E2E8F0] hover:border-slate-300 dark:hover:border-slate-500 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/25 focus:outline-none transition" />
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 dark:text-[#CBD5E1] mb-1">{{ ui.tx('Phone *', 'ទូរស័ព្ទ *') }}</label>
              <input v-model="form.phone" required type="tel" class="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-[#334155] bg-white dark:bg-[#0B1728] text-slate-900 dark:text-[#E2E8F0] hover:border-slate-300 dark:hover:border-slate-500 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/25 focus:outline-none transition" />
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 dark:text-[#CBD5E1] mb-1">Telegram</label>
              <input v-model="form.telegram" type="text" placeholder="@username" class="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-[#334155] bg-white dark:bg-[#0B1728] text-slate-900 dark:text-[#E2E8F0] hover:border-slate-300 dark:hover:border-slate-500 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/25 focus:outline-none transition" />
            </div>
          </div>
        </template>

        <div>
          <label class="block text-[11px] font-bold text-slate-600 dark:text-[#CBD5E1] mb-1">{{ ui.tx('Email Address *', 'អ៊ីមែល *') }}</label>
          <input v-model="form.email" required type="email" autocomplete="email" class="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-[#334155] bg-white dark:bg-[#0B1728] text-slate-900 dark:text-[#E2E8F0] hover:border-slate-300 dark:hover:border-slate-500 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/25 focus:outline-none transition" />
        </div>

        <div>
          <label class="block text-[11px] font-bold text-slate-600 dark:text-[#CBD5E1] mb-1">{{ ui.tx('Password *', 'ពាក្យសម្ងាត់ *') }}</label>
          <div class="relative">
            <input
              v-model="form.password"
              required
              :type="showPassword ? 'text' : 'password'"
              minlength="6"
              autocomplete="current-password"
              class="w-full pl-3.5 pr-10 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-[#334155] bg-white dark:bg-[#0B1728] text-slate-900 dark:text-[#E2E8F0] hover:border-slate-300 dark:hover:border-slate-500 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/25 focus:outline-none transition"
            />
            <button
              type="button"
              :aria-label="showPassword ? ui.tx('Hide password', 'លាក់ពាក្យសម្ងាត់') : ui.tx('Show password', 'បង្ហាញពាក្យសម្ងាត់')"
              class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-[#E2E8F0] hover:bg-slate-100 dark:hover:bg-[#1B3552] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              @click="showPassword = !showPassword"
            >
              <EyeOff v-if="showPassword" class="w-4 h-4" />
              <Eye v-else class="w-4 h-4" />
            </button>
          </div>
        </div>

        <button
          type="submit"
          data-testid="auth-page-submit-btn"
          :disabled="auth.loading"
          class="w-full py-3 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] active:scale-[0.99] text-white text-sm font-extrabold transition cursor-pointer disabled:opacity-60 shadow-[0_6px_18px_rgba(14,165,233,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#10243B]"
        >
          {{
            auth.loading
              ? ui.tx('Authenticating...', 'កំពុងផ្ទៀងផ្ទាត់...')
              : mode === 'register'
              ? form.accountType === 'reseller'
                ? ui.tx('Submit Re-seller Application', 'ដាក់ស្នើសុំគណនី Re-seller')
                : ui.tx('Register Account', 'ចុះឈ្មោះគណនី')
              : ui.tx('Sign In', 'ចូលគណនី')
          }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { Clock, Eye, EyeOff } from 'lucide-vue-next';
import { useUiStore } from '../stores/ui.js';
import { useAuthStore } from '../stores/auth.js';

const route = useRoute();
const router = useRouter();
const ui = useUiStore();
const auth = useAuthStore();

const mode = computed(() => (route.meta?.authMode === 'register' ? 'register' : 'login'));
const showPassword = ref(false);
const errorMsg = ref('');
const pendingApprovalDone = ref(false);
const form = reactive({
  name: '',
  company: '',
  phone: '',
  telegram: '',
  email: '',
  password: '',
  accountType: 'n-user',
});

watch(mode, () => {
  errorMsg.value = '';
  pendingApprovalDone.value = false;
});

async function handleSubmit() {
  errorMsg.value = '';
  const res =
    mode.value === 'register'
      ? await auth.register({ ...form, isReseller: form.accountType === 'reseller' })
      : await auth.login(form.email, form.password);

  if (!res.ok) {
    errorMsg.value = res.error;
    return;
  }

  if (mode.value === 'register' && res.pendingApproval) {
    pendingApprovalDone.value = true;
    ui.showToast(
      ui.tx(
        'Re-seller registration submitted. Waiting for Admin or Staff approval.',
        'បានដាក់ស្នើសុំគណនី Re-seller រួចរាល់។ សូមរង់ចាំការអនុម័តពី Admin ឬបុគ្គលិក។'
      )
    );
    return;
  }

  ui.showToast(ui.tx(`Welcome, ${auth.user?.name}!`, `សូមស្វាគមន៍ ${auth.user?.name}!`));
  const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '';
  if (redirect && (!redirect.startsWith('/admin') || auth.isStaff)) {
    router.push(redirect);
  } else {
    router.push(auth.isStaff ? '/admin' : '/account');
  }
}
</script>
