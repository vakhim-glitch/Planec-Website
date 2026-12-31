<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
    role="dialog"
    aria-modal="true"
    aria-label="Partner Logo Modal"
    @click.self="handleClose"
  >
    <div class="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
      <!-- Modal Header -->
      <div class="px-6 py-4 bg-[#0B2A4A] text-white flex items-start justify-between gap-4 border-b border-white/10">
        <div>
          <h3 class="text-base font-extrabold tracking-tight">
            {{ isCreateMode ? ui.tx('Add New Partner', 'បន្ថែមដៃគូថ្មី') : ui.tx('Edit Partner & Logo', 'កែប្រែដៃគូ និងឡូហ្គោ') }}
          </h3>
          <p class="text-xs text-sky-200/90 mt-0.5">
            {{ ui.tx('Upload official brand logo (PNG, JPG, JPEG, SVG max 5MB)', 'បញ្ចូលឡូហ្គោម៉ាកផ្លូវការ (PNG, JPG, JPEG, SVG អតិបរមា 5MB)') }}
          </p>
        </div>
        <button
          type="button"
          class="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
          aria-label="Close modal"
          @click="handleClose"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <form class="p-6 space-y-4 max-h-[82vh] overflow-y-auto" @submit.prevent="handleSubmit">
        <!-- Logo Upload & Preview Zone -->
        <div class="space-y-1.5">
          <label class="block text-xs font-bold text-slate-700">{{ ui.tx('Partner Brand Logo', 'ឡូហ្គោម៉ាកដៃគូ') }}</label>

          <!-- Current / Selected Logo Live Preview -->
          <div
            v-if="previewUrl"
            class="flex items-center gap-4 p-3 rounded-xl border border-slate-200 bg-slate-50"
          >
            <div class="w-22 h-18 bg-white border border-slate-200 rounded-xl p-1.5 flex items-center justify-center shrink-0">
              <img :src="previewUrl" :alt="formData.name || 'Partner logo'" class="max-w-full max-h-full object-contain" />
            </div>

            <div class="flex-1 min-w-0 space-y-1.5">
              <span class="inline-block px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                {{ ui.tx('Active Logo Preview', 'មើលឡូហ្គោបច្ចុប្បន្នជាមុន') }}
              </span>
              <p class="text-xs font-semibold text-slate-800 truncate">
                {{ selectedFile ? selectedFile.name : ui.tx('Current Partner Logo', 'ឡូហ្គោដៃគូបច្ចុប្បន្ន') }}
              </p>
              <div class="flex flex-wrap gap-2">
                <button
                  type="button"
                  class="px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-[11px] font-bold text-slate-800 transition cursor-pointer"
                  @click="triggerFileInput"
                >
                  {{ ui.tx('Replace File', 'ប្តូរឯកសារ') }}
                </button>
                <button
                  type="button"
                  data-testid="partner-remove-logo-btn"
                  class="px-2.5 py-1 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-[11px] font-bold text-rose-700 transition cursor-pointer"
                  @click="handleRemoveLogo"
                >
                  {{ ui.tx('Remove Logo', 'លុបឡូហ្គោ') }}
                </button>
              </div>
            </div>
          </div>

          <!-- Drag and Drop Upload Zone -->
          <div
            v-else
            class="border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition"
            :class="
              isDragging
                ? 'border-sky-500 bg-sky-50'
                : 'border-slate-300 bg-slate-50 hover:border-sky-500 hover:bg-sky-50/50'
            "
            @dragover.prevent="isDragging = true"
            @dragleave.prevent="isDragging = false"
            @drop.prevent="handleFileDrop"
            @click="triggerFileInput"
          >
            <Upload class="w-7 h-7 mx-auto text-sky-500 mb-2" />
            <p class="text-xs text-slate-600">
              <strong class="text-slate-900">{{ ui.tx('Click to upload', 'ចុចដើម្បីបញ្ចូល') }}</strong>
              {{ ui.tx('or drag and drop logo', 'ឬអូសទម្លាក់ឡូហ្គោ') }}
            </p>
            <span class="block text-[11px] text-slate-400 mt-1">
              {{ ui.tx('Supports PNG, JPG, JPEG, SVG up to 5MB', 'គាំទ្រ PNG, JPG, JPEG, SVG រហូតដល់ 5MB') }}
            </span>
          </div>

          <!-- Hidden Native File Input -->
          <input
            ref="fileInput"
            type="file"
            accept=".png,.jpg,.jpeg,.svg,image/png,image/jpeg,image/svg+xml"
            class="hidden"
            @change="handleFileSelect"
          />

          <!-- Validation Error Message -->
          <p v-if="errorMessage" role="alert" class="text-xs font-semibold text-rose-600">{{ errorMessage }}</p>
        </div>

        <!-- Partner Metadata Fields -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div class="space-y-1">
            <label class="block text-xs font-bold text-slate-700">{{ ui.tx('Partner / Brand Name *', 'ឈ្មោះដៃគូ / ម៉ាក *') }}</label>
            <input
              v-model="formData.name"
              type="text"
              required
              :placeholder="ui.tx('e.g. Nexans Cabling Solutions', 'ឧ. Nexans Cabling Solutions')"
              class="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div class="space-y-1">
            <label class="block text-xs font-bold text-slate-700">{{ ui.tx('Tier / Badge', 'កម្រិត / ស្លាកដៃគូ') }}</label>
            <input
              v-model="formData.badge"
              type="text"
              :placeholder="ui.tx('e.g. Authorized Distributor', 'ឧ. Authorized Distributor')"
              class="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div class="space-y-1">
            <label class="block text-xs font-bold text-slate-700">{{ ui.tx('Country / Region', 'ប្រទេស / តំបន់') }}</label>
            <input
              v-model="formData.country"
              type="text"
              :placeholder="ui.tx('e.g. France / Europe', 'ឧ. បារាំង / អឺរ៉ុប')"
              class="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div class="space-y-1">
            <label class="block text-xs font-bold text-slate-700">{{ ui.tx('Official Website URL', 'តំណគេហទំព័រផ្លូវការ') }}</label>
            <input
              v-model="formData.website"
              type="url"
              placeholder="https://..."
              class="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
        </div>

        <div class="space-y-1">
          <label class="block text-xs font-bold text-slate-700">{{ ui.tx('Tagline / Specialization', 'ពាក្យស្លោក / ជំនាញឯកទេស') }}</label>
          <input
            v-model="formData.tagline"
            type="text"
            :placeholder="ui.tx('e.g. Global leader in advanced copper and optical fiber cables', 'ឧ. អ្នកដឹកនាំពិភពលោកផ្នែកខ្សែកាបស្ពាន់ និងខ្សែអុបទិក')"
            class="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <!-- Modal Footer Actions -->
        <div class="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200">
          <button
            type="button"
            class="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition cursor-pointer"
            @click="handleClose"
          >
            {{ ui.tx('Cancel', 'បោះបង់') }}
          </button>
          <button
            type="submit"
            :disabled="isSaving"
            class="px-5 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] disabled:opacity-50 text-white text-xs font-extrabold shadow-[0_4px_14px_rgba(14,165,233,0.35)] transition cursor-pointer"
          >
            {{ isSaving ? ui.tx('Saving Partner...', 'កំពុងរក្សាទុកដៃគូ...') : ui.tx('Save & Link Logo', 'រក្សាទុក និងភ្ជាប់ឡូហ្គោ') }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch } from 'vue';
import { Upload, X } from 'lucide-vue-next';
import { useUiStore } from '../stores/ui.js';

const ui = useUiStore();

const props = defineProps({
  partner: {
    type: Object,
    default: null,
  },
  isOpen: {
    type: Boolean,
    default: false,
  },
  isCreateMode: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['close', 'save']);

const fileInput = ref(null);
const selectedFile = ref(null);
const previewUrl = ref('');
const errorMessage = ref('');
const isDragging = ref(false);
const isSaving = ref(false);

const formData = reactive({
  name: '',
  tagline: '',
  country: 'Cambodia',
  badge: 'Authorized Channel Partner',
  website: '',
  description: '',
});

watch(
  () => [props.partner, props.isOpen],
  ([newVal, open]) => {
    if (!open) return;
    if (newVal) {
      formData.name = newVal.name || '';
      formData.tagline = newVal.tagline || '';
      formData.country = newVal.country || 'Cambodia';
      formData.badge = newVal.badge || 'Authorized Channel Partner';
      formData.website = newVal.website || '';
      formData.description = newVal.description || '';
      previewUrl.value = newVal.logo || '';
      selectedFile.value = null;
      errorMessage.value = '';
    } else {
      resetForm();
    }
  },
  { immediate: true }
);

function resetForm() {
  formData.name = '';
  formData.tagline = '';
  formData.country = 'Cambodia';
  formData.badge = 'Authorized Channel Partner';
  formData.website = '';
  formData.description = '';
  selectedFile.value = null;
  previewUrl.value = '';
  errorMessage.value = '';
}

function triggerFileInput() {
  fileInput.value?.click();
}

function validateAndSetFile(file) {
  errorMessage.value = '';

  const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml'];
  if (!validTypes.includes(file.type) && !file.name.match(/\.(png|jpe?g|svg)$/i)) {
    errorMessage.value = 'Invalid file format. Please upload PNG, JPG, JPEG, or SVG.';
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    errorMessage.value = 'File size exceeds 5MB. Please choose a smaller logo image.';
    return;
  }

  selectedFile.value = file;
  const reader = new FileReader();
  reader.onload = (e) => {
    previewUrl.value = e.target.result;
  };
  reader.readAsDataURL(file);
}

function handleFileSelect(event) {
  const file = event.target.files?.[0];
  if (file) {
    validateAndSetFile(file);
  }
}

function handleFileDrop(event) {
  isDragging.value = false;
  const file = event.dataTransfer.files?.[0];
  if (file) {
    validateAndSetFile(file);
  }
}

function handleRemoveLogo() {
  selectedFile.value = null;
  previewUrl.value = '';
  if (fileInput.value) fileInput.value.value = '';
}

function handleClose() {
  resetForm();
  emit('close');
}

function handleSubmit() {
  if (!formData.name.trim()) {
    errorMessage.value = 'Partner name is required.';
    return;
  }

  isSaving.value = true;
  emit('save', {
    id: props.partner?.id || 'partner-' + Date.now(),
    ...formData,
    logo: previewUrl.value,
    logoFile: selectedFile.value,
  });
  isSaving.value = false;
  handleClose();
}
</script>
