<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
    role="dialog"
    aria-modal="true"
    aria-label="Authorized Brand Editor"
    data-testid="authorized-brand-modal"
    @click.self="emit('close')"
  >
    <div class="w-full max-w-lg rounded-2xl bg-white dark:bg-[#0d1f36] border border-slate-200 dark:border-slate-700/80 shadow-2xl overflow-hidden">
      <!-- Header -->
      <div class="px-6 py-4 bg-[#0B2A4A] text-white flex items-start justify-between gap-4 border-b border-white/10">
        <div>
          <h3 class="text-base font-extrabold tracking-tight">
            {{
              isEditMode
                ? ui.tx('Edit Authorized Brand & Logo', 'កែប្រែម៉ាកផ្លូវការ និងឡូហ្គោ')
                : ui.tx('Add Authorized Brand', 'បន្ថែមម៉ាកផ្លូវការ')
            }}
          </h3>
          <p class="text-xs text-sky-200/90 mt-0.5">
            {{
              ui.tx(
                'Displayed in "Authorized Brands Distributed & Supported in Cambodia"',
                'បង្ហាញក្នុងផ្នែក «ម៉ាកផលិតផលផ្លូវការដែលចែកចាយ និងគាំទ្រនៅកម្ពុជា»'
              )
            }}
          </p>
        </div>
        <button
          type="button"
          class="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
          aria-label="Close modal"
          @click="emit('close')"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <form class="p-6 space-y-4 max-h-[82vh] overflow-y-auto" @submit.prevent="handleSubmit">
        <!-- Live Slanted Tile Preview -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-slate-700 dark:text-slate-200">
              {{ ui.tx('Live Strip Tile Preview', 'មើលរូបរាងឡូហ្គោលើគេហទំព័រជាមុន') }}
            </span>
            <span class="text-[11px] font-semibold text-slate-400 dark:text-slate-400">
              {{ ui.tx('PNG, JPG, WEBP, SVG · max 5MB', 'PNG, JPG, WEBP, SVG · អតិបរមា 5MB') }}
            </span>
          </div>

          <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#091728] flex flex-col sm:flex-row items-center gap-4">
            <!-- Miniature slanted card identical to AuthorizedDistributorStrip -->
            <div class="w-44 shrink-0 px-1.5 py-1">
              <div
                class="relative h-[62px] w-full bg-[#f5f5f5] rounded-[9px] border border-sky-100/95 ring-1 ring-slate-200/75 -skew-x-[14deg] overflow-hidden flex items-center justify-center pl-2 pr-3 shadow-sm"
              >
                <span
                  aria-hidden="true"
                  :class="['absolute inset-y-0 right-0 w-[6px] z-20', selectedAccentClass]"
                />
                <span
                  aria-hidden="true"
                  class="pointer-events-none absolute inset-y-0 right-[6px] w-[1.5px] bg-white/85 z-20"
                />
                <img
                  v-if="form.logo"
                  :src="form.logo"
                  :alt="form.name || 'Brand Logo Preview'"
                  class="relative z-10 skew-x-[14deg] max-h-[46px] max-w-[88%] w-auto object-contain mix-blend-multiply"
                />
                <span
                  v-else
                  class="relative z-10 skew-x-[14deg] text-[11px] font-bold text-slate-400"
                >
                  {{ ui.tx('No Logo Yet', 'មិនទាន់មានឡូហ្គោ') }}
                </span>
              </div>
            </div>

            <div class="flex-1 w-full space-y-2 text-center sm:text-left">
              <div class="flex flex-wrap justify-center sm:justify-start gap-2">
                <button
                  type="button"
                  data-testid="brand-upload-logo-btn"
                  class="px-3 py-1.5 rounded-lg bg-[#0B2A4A] dark:bg-sky-600 hover:bg-[#123c66] dark:hover:bg-sky-500 text-white text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
                  @click="triggerFileInput"
                >
                  <Upload class="w-3.5 h-3.5" />
                  {{ form.logo ? ui.tx('Upload New Logo', 'ប្តូរឡូហ្គោថ្មី') : ui.tx('Upload Logo Image', 'បញ្ចូលរូបឡូហ្គោ') }}
                </button>
                <button
                  v-if="form.logo"
                  type="button"
                  class="px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 text-xs font-bold transition cursor-pointer"
                  @click="clearLogo"
                >
                  {{ ui.tx('Clear', 'សម្អាត') }}
                </button>
              </div>
              <p v-if="selectedFileName" class="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 truncate">
                {{ selectedFileName }}
              </p>
              <p v-else class="text-[11px] text-slate-500 dark:text-slate-400">
                {{ ui.tx('Or drop an image file onto the dropzone below.', 'ឬអូសទម្លាក់រូបឡូហ្គោខាងក្រោម ឬបញ្ចូល URL។') }}
              </p>
            </div>
          </div>

          <!-- Drag & Drop target -->
          <div
            class="border-2 border-dashed rounded-xl px-4 py-3 text-center cursor-pointer transition text-xs"
            :class="
              isDragging
                ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300'
                : 'border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-[#091728]/80 text-slate-600 dark:text-slate-300 hover:border-sky-500'
            "
            @dragover.prevent="isDragging = true"
            @dragleave.prevent="isDragging = false"
            @drop.prevent="handleDrop"
            @click="triggerFileInput"
          >
            <strong class="text-slate-800 dark:text-white">{{ ui.tx('Click or drag & drop', 'ចុច ឬអូសទម្លាក់') }}</strong>
            {{ ui.tx('a brand logo image (transparent PNG recommended)', 'ឯកសារឡូហ្គោ (ណែនាំ PNG ផ្ទៃថ្លា)') }}
          </div>

          <input
            ref="fileInputRef"
            type="file"
            accept=".png,.jpg,.jpeg,.webp,.svg,image/png,image/jpeg,image/webp,image/svg+xml"
            class="hidden"
            data-testid="brand-logo-file-input"
            @change="handleFileSelect"
          />
        </div>

        <!-- Brand Name & Filter -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div class="space-y-1">
            <label for="auth-brand-name" class="block text-xs font-bold text-slate-700 dark:text-slate-200">
              {{ ui.tx('Brand Name *', 'ឈ្មោះម៉ាក *') }}
            </label>
            <input
              id="auth-brand-name"
              v-model="form.name"
              data-testid="brand-name-input"
              type="text"
              required
              :placeholder="ui.tx('e.g. Cisco, Ubiquiti, Tyco', 'ឧ. Cisco, Ubiquiti, Tyco')"
              class="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#081525] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div class="space-y-1">
            <label for="auth-brand-filter" class="block text-xs font-bold text-slate-700 dark:text-slate-200">
              {{ ui.tx('Shop Filter / Tag', 'តម្រងម៉ាកក្នុងហាង') }}
            </label>
            <input
              id="auth-brand-filter"
              v-model="form.brandFilter"
              data-testid="brand-filter-input"
              type="text"
              :placeholder="ui.tx('e.g. TYCO, Nexans, PLANET', 'ឧ. TYCO, Nexans, PLANET')"
              class="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#081525] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
        </div>

        <!-- Optional Logo URL input -->
        <div class="space-y-1">
          <label for="auth-brand-logo-url" class="block text-xs font-bold text-slate-700 dark:text-slate-200">
            {{ ui.tx('Logo Image Path / URL (optional if uploaded)', 'ទីតាំងរូបឡូហ្គោ ឬ URL (ស្រេចចិត្តបើបានបញ្ចូលឯកសារ)') }}
          </label>
          <input
            id="auth-brand-logo-url"
            v-model="logoUrlInput"
            data-testid="brand-logo-url-input"
            type="text"
            :placeholder="ui.tx('/assets/aistudio/... or https://...', '/assets/aistudio/... ឬ https://...')"
            class="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#081525] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
            @input="handleUrlInput"
          />
        </div>

        <!-- Accent Ribbon Color Picker -->
        <div class="space-y-1.5">
          <span class="block text-xs font-bold text-slate-700 dark:text-slate-200">
            {{ ui.tx('Right-Edge Accent Ribbon', 'ពណ៌ខ្សែគែមស្តាំ') }}
          </span>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="preset in BRAND_ACCENT_PRESETS"
              :key="preset.key"
              type="button"
              :aria-pressed="form.accentKey === preset.key ? 'true' : 'false'"
              class="px-2.5 py-1.5 rounded-xl border text-[11px] font-bold inline-flex items-center gap-2 transition cursor-pointer"
              :class="
                form.accentKey === preset.key
                  ? 'border-sky-500 bg-sky-50 dark:bg-sky-900/40 text-sky-900 dark:text-sky-200 ring-2 ring-sky-500/25'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#091728] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/80'
              "
              @click="selectAccent(preset)"
            >
              <span
                class="w-3 h-4 rounded-xs shrink-0"
                :style="{ background: preset.swatch }"
              />
              <span>{{ preset.label }}</span>
            </button>
          </div>
        </div>

        <!-- Validation Error -->
        <div
          v-if="errorMsg"
          class="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-500/40 text-xs font-semibold text-rose-700 dark:text-rose-300"
        >
          {{ errorMsg }}
        </div>

        <!-- Footer Actions -->
        <div class="pt-3 border-t border-slate-200 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-2">
          <div>
            <template v-if="isEditMode">
              <button
                v-if="!confirmDelete"
                type="button"
                data-testid="brand-delete-btn"
                class="px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
                @click="confirmDelete = true"
              >
                <Trash2 class="w-3.5 h-3.5" />
                {{ ui.tx('Remove Brand', 'លុបម៉ាក') }}
              </button>
              <div v-else class="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  data-testid="brand-confirm-delete-btn"
                  class="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold transition cursor-pointer"
                  @click="handleDelete"
                >
                  {{ ui.tx('Confirm Delete', 'បញ្ជាក់ការលុប') }}
                </button>
                <button
                  type="button"
                  class="px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold cursor-pointer"
                  @click="confirmDelete = false"
                >
                  {{ ui.tx('Cancel', 'បោះបង់') }}
                </button>
              </div>
            </template>
          </div>

          <div class="flex items-center gap-2 ml-auto">
            <button
              type="button"
              class="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition cursor-pointer"
              @click="emit('close')"
            >
              {{ ui.tx('Cancel', 'បោះបង់') }}
            </button>
            <button
              type="submit"
              data-testid="brand-save-btn"
              class="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:to-[#0891b2] text-white text-xs font-extrabold transition cursor-pointer"
            >
              {{ isEditMode ? ui.tx('Save Brand', 'រក្សាទុកម៉ាក') : ui.tx('Add Brand to Strip', 'បន្ថែមម៉ាក') }}
            </button>
          </div>
        </div>
      </form>
    </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { Trash2, Upload, X } from 'lucide-vue-next';
import { useUiStore } from '../stores/ui.js';
import {
  BRAND_ACCENT_PRESETS,
  resolveAccentClass,
  validateAuthorizedBrand,
  validateBrandLogoFile,
} from '../utils/authorizedBrands.js';

const props = defineProps({
  isOpen: { type: Boolean, default: false },
  brand: { type: Object, default: null },
});

const emit = defineEmits(['close', 'save', 'delete']);
const ui = useUiStore();

const fileInputRef = ref(null);
const isDragging = ref(false);
const errorMsg = ref('');
const selectedFileName = ref('');
const confirmDelete = ref(false);
const logoUrlInput = ref('');

const form = reactive({
  id: '',
  name: '',
  brandFilter: '',
  logo: '',
  accentKey: 'sky-blue',
  accentClass: BRAND_ACCENT_PRESETS[0].accentClass,
});

const isEditMode = computed(() => Boolean(props.brand?.id));
const selectedAccentClass = computed(() => resolveAccentClass(form.accentKey, form.accentClass));

function syncFromBrand() {
  errorMsg.value = '';
  selectedFileName.value = '';
  confirmDelete.value = false;
  if (props.brand) {
    form.id = props.brand.id || '';
    form.name = props.brand.name || '';
    form.brandFilter = props.brand.brandFilter || props.brand.name || '';
    form.logo = props.brand.logo || '';
    form.accentKey = props.brand.accentKey || 'sky-blue';
    form.accentClass = props.brand.accentClass || resolveAccentClass(form.accentKey);
    logoUrlInput.value = form.logo.startsWith('data:') ? '' : form.logo;
  } else {
    form.id = '';
    form.name = '';
    form.brandFilter = '';
    form.logo = '';
    form.accentKey = 'sky-blue';
    form.accentClass = BRAND_ACCENT_PRESETS[0].accentClass;
    logoUrlInput.value = '';
  }
}

watch(
  () => [props.isOpen, props.brand],
  () => {
    if (props.isOpen) syncFromBrand();
  },
  { immediate: true }
);

function triggerFileInput() {
  fileInputRef.value?.click();
}

function readLogoFile(file) {
  errorMsg.value = '';
  const check = validateBrandLogoFile(file);
  if (!check.ok) {
    errorMsg.value = check.error;
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    form.logo = String(reader.result || '');
    selectedFileName.value = file.name;
    logoUrlInput.value = '';
  };
  reader.onerror = () => {
    errorMsg.value = ui.tx('Could not read the selected image file.', 'មិនអាចអានឯកសាររូបភាពដែលបានជ្រើសរើសបានទេ។');
  };
  reader.readAsDataURL(file);
}

function handleFileSelect(event) {
  const file = event.target?.files?.[0];
  if (file) readLogoFile(file);
  if (fileInputRef.value) fileInputRef.value.value = '';
}

function handleDrop(event) {
  isDragging.value = false;
  const file = event.dataTransfer?.files?.[0];
  if (file) readLogoFile(file);
}

function handleUrlInput() {
  const trimmed = logoUrlInput.value.trim();
  if (trimmed) {
    form.logo = trimmed;
    selectedFileName.value = '';
  }
}

function clearLogo() {
  form.logo = '';
  logoUrlInput.value = '';
  selectedFileName.value = '';
}

function selectAccent(preset) {
  form.accentKey = preset.key;
  form.accentClass = preset.accentClass;
}

function handleSubmit() {
  errorMsg.value = '';
  const filterVal = form.brandFilter.trim() || form.name.trim();
  const payload = {
    id: form.id || undefined,
    name: form.name.trim(),
    brandFilter: filterVal,
    path: `/shop?brand=${encodeURIComponent(filterVal)}`,
    logo: form.logo.trim(),
    accentKey: form.accentKey,
    accentClass: selectedAccentClass.value,
  };
  const check = validateAuthorizedBrand(payload);
  if (!check.ok) {
    errorMsg.value = check.error;
    return;
  }
  emit('save', payload);
}

function handleDelete() {
  if (!form.id) return;
  emit('delete', form.id);
}
</script>
