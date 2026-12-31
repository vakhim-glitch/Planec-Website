<template>
  <div
    v-if="ui.logoutModalOpen"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
    role="dialog"
    aria-modal="true"
    aria-labelledby="logout-confirm-title"
    @click="ui.closeLogoutModal()"
  >
    <div
      class="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
      @click.stop
    >
      <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <div class="w-9 h-9 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center">
            <LogOut class="w-4 h-4" />
          </div>
          <h2 id="logout-confirm-title" class="text-base font-black text-slate-900">
            {{ ui.tx('Confirm Logout', 'បញ្ជាក់ការចាកចេញ') }}
          </h2>
        </div>
        <button
          type="button"
          class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          :aria-label="ui.tx('Cancel logout', 'បោះបង់ការចាកចេញ')"
          @click="ui.closeLogoutModal()"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <div class="px-6 py-5 space-y-2">
        <p class="text-sm font-bold text-slate-900">
          {{ ui.tx('Are you sure you want to log out?', 'តើអ្នកប្រាកដថាចង់ចាកចេញពីគណនីមែនទេ?') }}
        </p>
        <p class="text-xs text-slate-500 leading-relaxed">
          {{
            auth.user?.name
              ? ui.tx(
                  `Signing out will end your active session for ${auth.user.name} and return you to the home page.`,
                  `ការចាកចេញនឹងបិទវគ្គប្រើប្រាស់របស់ ${auth.user.name} ហើយនាំអ្នកត្រឡប់ទៅទំព័រដើម។`
                )
              : ui.tx(
                  'Signing out will end your current authenticated session and return you to the home page.',
                  'ការចាកចេញនឹងបិទវគ្គប្រើប្រាស់បច្ចុប្បន្នរបស់អ្នក ហើយនាំអ្នកត្រឡប់ទៅទំព័រដើម។'
                )
          }}
        </p>
      </div>

      <div class="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2.5">
        <button
          type="button"
          data-testid="logout-cancel-btn"
          class="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
          @click="ui.closeLogoutModal()"
        >
          {{ ui.tx('Cancel', 'បោះបង់') }}
        </button>
        <button
          type="button"
          data-testid="logout-confirm-btn"
          class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
          @click="confirmLogout"
        >
          <LogOut class="w-3.5 h-3.5" />
          <span>{{ ui.tx('Logout', 'ចាកចេញ') }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { LogOut, X } from 'lucide-vue-next';
import { useRoute, useRouter } from 'vue-router';
import { useUiStore } from '../stores/ui.js';
import { useAuthStore } from '../stores/auth.js';

const ui = useUiStore();
const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

async function confirmLogout() {
  ui.closeLogoutModal();
  await auth.logout();
  ui.showToast(ui.tx('Signed out successfully.', 'បានចាកចេញពីគណនីដោយជោគជ័យ។'));
  if (route.path.startsWith('/admin') || route.path.startsWith('/account')) {
    router.push('/');
  }
}
</script>
