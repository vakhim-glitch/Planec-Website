<template>
  <div
    v-if="ui.profileModalOpen && auth.isAuthenticated"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs"
    role="dialog"
    aria-modal="true"
    aria-label="Edit Profile"
    @click.self="ui.closeProfileModal()"
  >
    <div class="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
      <div class="px-6 py-4 bg-[#0B2A4A] text-white flex items-center justify-between">
        <div>
          <h2 class="text-base font-extrabold">{{ ui.tx('Account Profile & Security', 'ព័ត៌មានគណនី និងសុវត្ថិភាព') }}</h2>
          <p class="text-[11px] text-slate-300 mt-0.5">{{ auth.user?.email }}</p>
        </div>
        <button
          type="button"
          aria-label="Close edit profile modal"
          class="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
          @click="ui.closeProfileModal()"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <div class="grid grid-cols-2 border-b border-slate-200 bg-slate-50">
        <button
          type="button"
          class="py-2.5 text-xs font-extrabold"
          :class="tab === 'profile' ? 'bg-white text-[#0B2A4A] border-b-2 border-[#0B2A4A]' : 'text-slate-500'"
          @click="tab = 'profile'"
        >
          {{ ui.tx('Profile Info', 'ព័ត៌មានផ្ទាល់ខ្លួន') }}
        </button>
        <button
          type="button"
          class="py-2.5 text-xs font-extrabold"
          :class="tab === 'password' ? 'bg-white text-[#0B2A4A] border-b-2 border-[#0B2A4A]' : 'text-slate-500'"
          @click="tab = 'password'"
        >
          {{ ui.tx('Change Password', 'ផ្លាស់ប្តូរពាក្យសម្ងាត់') }}
        </button>
      </div>

      <!-- Profile Tab -->
      <form v-if="tab === 'profile'" class="p-6 space-y-3.5" @submit.prevent="saveProfile">
        <div v-if="statusMsg" :class="['p-3 rounded-lg text-xs font-semibold border', statusOk ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-rose-50 border-rose-200 text-rose-700']">
          {{ statusMsg }}
        </div>

        <div class="flex items-center gap-4">
          <img
            :src="avatarPreview || auth.user?.avatar || '/assets/avatar-default.svg'"
            alt="Profile avatar"
            class="w-14 h-14 rounded-full object-cover border border-slate-200"
          />
          <div>
            <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer">
              <Upload class="w-3.5 h-3.5" />
              {{ ui.tx('Upload Photo', 'បញ្ចូលរូបភាព') }}
              <input type="file" accept="image/*" class="hidden" @change="onAvatarFile" />
            </label>
            <p class="text-[10px] text-slate-500 mt-1">JPG / PNG up to 2MB</p>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-[11px] font-bold text-slate-600 mb-1">{{ ui.tx('Full Name *', 'ឈ្មោះពេញ *') }}</label>
            <input v-model="profileForm.name" required type="text" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200" />
          </div>
          <div>
            <label class="block text-[11px] font-bold text-slate-600 mb-1">{{ ui.tx('Company', 'ក្រុមហ៊ុន') }}</label>
            <input v-model="profileForm.company" type="text" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200" />
          </div>
          <div>
            <label class="block text-[11px] font-bold text-slate-600 mb-1">{{ ui.tx('Phone', 'ទូរស័ព្ទ') }}</label>
            <input v-model="profileForm.phone" type="tel" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200" />
          </div>
          <div>
            <label class="block text-[11px] font-bold text-slate-600 mb-1">Telegram</label>
            <input v-model="profileForm.telegram" type="text" placeholder="@username or +855..." class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200" />
          </div>
        </div>

        <div>
          <label class="block text-[11px] font-bold text-slate-600 mb-1">{{ ui.tx('Delivery Address', 'អាសយដ្ឋានដឹកជញ្ជូន') }}</label>
          <input v-model="profileForm.address" type="text" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200" />
        </div>

        <div class="pt-2 flex justify-end gap-2">
          <button type="button" class="px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-600" @click="ui.closeProfileModal()">
            {{ ui.tx('Cancel', 'បោះបង់') }}
          </button>
          <button type="submit" :disabled="auth.loading" class="px-5 py-2 rounded-lg bg-[#0B2A4A] text-white text-xs font-extrabold hover:bg-[#123c66]">
            {{ auth.loading ? ui.tx('Saving...', 'កំពុងរក្សាទុក...') : ui.tx('Save Profile', 'រក្សាទុកព័ត៌មាន') }}
          </button>
        </div>
      </form>

      <!-- Password Tab -->
      <form v-else class="p-6 space-y-3.5" @submit.prevent="savePassword">
        <div v-if="statusMsg" :class="['p-3 rounded-lg text-xs font-semibold border', statusOk ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-rose-50 border-rose-200 text-rose-700']">
          {{ statusMsg }}
        </div>

        <div>
          <label class="block text-[11px] font-bold text-slate-600 mb-1">{{ ui.tx('Current Password *', 'ពាក្យសម្ងាត់បច្ចុប្បន្ន *') }}</label>
          <input v-model="pwdForm.current_password" required type="password" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200" />
        </div>
        <div>
          <label class="block text-[11px] font-bold text-slate-600 mb-1">{{ ui.tx('New Password *', 'ពាក្យសម្ងាត់ថ្មី *') }}</label>
          <input v-model="pwdForm.password" required minlength="6" type="password" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200" />
        </div>
        <div>
          <label class="block text-[11px] font-bold text-slate-600 mb-1">{{ ui.tx('Confirm New Password *', 'បញ្ជាក់ពាក្យសម្ងាត់ថ្មី *') }}</label>
          <input v-model="pwdForm.password_confirmation" required minlength="6" type="password" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-200" />
        </div>

        <div class="pt-2 flex justify-end gap-2">
          <button type="button" class="px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-600" @click="ui.closeProfileModal()">
            {{ ui.tx('Cancel', 'បោះបង់') }}
          </button>
          <button type="submit" :disabled="auth.loading" class="px-5 py-2 rounded-lg bg-[#0B2A4A] text-white text-xs font-extrabold hover:bg-[#123c66]">
            {{ auth.loading ? ui.tx('Updating...', 'កំពុងកែប្រែ...') : ui.tx('Update Password', 'ប្តូរពាក្យសម្ងាត់') }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, watch } from 'vue';
import { Upload, X } from 'lucide-vue-next';
import { useUiStore } from '../stores/ui.js';
import { useAuthStore } from '../stores/auth.js';

const ui = useUiStore();
const auth = useAuthStore();

const tab = ref('profile');
const statusMsg = ref('');
const statusOk = ref(true);
const avatarFile = ref(null);
const avatarPreview = ref('');

const profileForm = reactive({
  name: '',
  company: '',
  phone: '',
  telegram: '',
  address: '',
});

const pwdForm = reactive({
  current_password: '',
  password: '',
  password_confirmation: '',
});

watch(
  () => [ui.profileModalOpen, auth.user],
  ([open]) => {
    if (open && auth.user) {
      statusMsg.value = '';
      avatarFile.value = null;
      avatarPreview.value = '';
      profileForm.name = auth.user.name || '';
      profileForm.company = auth.user.company || '';
      profileForm.phone = auth.user.phone || '';
      profileForm.telegram = auth.user.telegramPhone || auth.user.telegramUsername || auth.user.telegram || '';
      profileForm.address = auth.user.address || '';
    }
  },
  { immediate: true }
);

function onAvatarFile(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    statusOk.value = false;
    statusMsg.value = ui.tx('Allowed image types: PNG, JPG, or WEBP.', 'អនុញ្ញាតតែរូបភាព PNG, JPG ឬ WEBP ប៉ុណ្ណោះ។');
    return;
  }
  if (file.size > 2 * 1024 * 1024) {
    statusOk.value = false;
    statusMsg.value = ui.tx('Image must be 2MB or smaller.', 'រូបភាពត្រូវមានទំហំតូចជាង ឬស្មើ 2MB។');
    return;
  }
  statusMsg.value = '';
  avatarFile.value = file;
  const reader = new FileReader();
  reader.onload = () => {
    avatarPreview.value = typeof reader.result === 'string' ? reader.result : '';
  };
  reader.readAsDataURL(file);
}

async function saveProfile() {
  statusMsg.value = '';
  const tg = String(profileForm.telegram || '').trim();
  const isTgPhone = /^[+\d][\d\s-]{5,}$/.test(tg);

  let payload;
  if (avatarFile.value) {
    payload = new FormData();
    payload.append('name', profileForm.name);
    payload.append('company', profileForm.company || '');
    payload.append('phone', profileForm.phone || '');
    payload.append('telegram_username', isTgPhone ? '' : tg);
    payload.append('telegram_phone', isTgPhone ? tg : '');
    payload.append('address', profileForm.address || '');
    payload.append('profile_image', avatarFile.value);
  } else {
    payload = {
      name: profileForm.name,
      company: profileForm.company,
      phone: profileForm.phone,
      telegram: tg,
      telegram_username: isTgPhone ? '' : tg,
      telegram_phone: isTgPhone ? tg : '',
      address: profileForm.address,
    };
  }

  const res = await auth.updateProfile(payload);
  statusOk.value = res.ok;
  statusMsg.value = res.ok ? ui.tx('Profile updated!', 'បានរក្សាទុកព័ត៌មានគណនី!') : res.error;
}

async function savePassword() {
  statusMsg.value = '';
  if (pwdForm.password !== pwdForm.password_confirmation) {
    statusOk.value = false;
    statusMsg.value = ui.tx('Passwords do not match.', 'ពាក្យសម្ងាត់ថ្មីមិនត្រូវគ្នាទេ។');
    return;
  }
  const res = await auth.changePassword({ ...pwdForm });
  statusOk.value = res.ok;
  statusMsg.value = res.ok ? res.message : res.error;
  if (res.ok) {
    pwdForm.current_password = '';
    pwdForm.password = '';
    pwdForm.password_confirmation = '';
  }
}
</script>
