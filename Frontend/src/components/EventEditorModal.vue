<template>
  <div
    v-if="open"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
    role="dialog"
    aria-modal="true"
    :aria-label="isEditing ? ui.tx('Edit Event', 'កែប្រែព្រឹត្តិការណ៍') : ui.tx('Add New Event', 'បន្ថែមព្រឹត្តិការណ៍ថ្មី')"
    data-testid="event-editor-modal"
    @click.self="$emit('close')"
  >
    <div class="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
      <!-- Modal Header -->
      <div class="px-6 py-4 bg-[#0B2A4A] text-white flex items-center justify-between gap-3">
        <div>
          <h3 class="text-base font-extrabold tracking-tight">
            {{ isEditing ? ui.tx('Edit Event', 'កែប្រែព្រឹត្តិការណ៍') : ui.tx('Add New Event', 'បន្ថែមព្រឹត្តិការណ៍ថ្មី') }}
          </h3>
          <p class="text-[11px] text-sky-200/90 mt-0.5">
            {{
              ui.tx(
                'Update Title, Date/Time, Location, Image, and Information shown to visitors.',
                'កែប្រែចំណងជើង កាលបរិច្ឆេទ/ម៉ោង ទីតាំង រូបភាព និងព័ត៌មានដែលបង្ហាញដល់អ្នកទស្សនា។'
              )
            }}
          </p>
        </div>
        <button
          type="button"
          :aria-label="ui.tx('Close event editor', 'បិទផ្ទាំងកែប្រែព្រឹត្តិការណ៍')"
          class="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
          @click="$emit('close')"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Form Body -->
      <form class="p-6 overflow-y-auto space-y-5 text-sm" novalidate @submit.prevent="handleSubmit">
        <div
          v-if="errors.form"
          class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold"
        >
          {{ errors.form }}
        </div>

        <!-- 1. Event Image -->
        <div class="space-y-2">
          <label for="event-image-url" class="block text-xs font-extrabold uppercase tracking-wide text-slate-700">
            {{ ui.tx('Event Image *', 'រូបភាពព្រឹត្តិការណ៍ *') }}
          </label>
          <div class="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-4 items-start">
            <div class="aspect-[16/10] sm:h-28 w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center">
              <img
                v-if="previewImage"
                :src="previewImage"
                :alt="form.title || 'Event preview'"
                class="w-full h-full object-cover"
              />
              <div v-else class="text-slate-400 flex flex-col items-center gap-1 text-[11px] font-semibold">
                <ImagePlus class="w-5 h-5" />
                <span>{{ ui.tx('No Image', 'គ្មានរូបភាព') }}</span>
              </div>
            </div>

            <div class="space-y-2.5 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <label
                  class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-xs font-bold transition cursor-pointer"
                >
                  <Upload class="w-3.5 h-3.5" />
                  <span>{{ ui.tx('Upload Image', 'បង្ហោះរូបភាព') }}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    class="sr-only"
                    data-testid="event-image-file-input"
                    @change="handleImageUpload"
                  />
                </label>
                <span class="text-[11px] text-slate-500">
                  {{ ui.tx('PNG, JPG, WEBP up to 5MB', 'PNG, JPG, WEBP មិនលើស 5MB') }}
                </span>
              </div>
              <input
                id="event-image-url"
                v-model="form.image"
                type="text"
                data-testid="event-image-input"
                :placeholder="ui.tx('Or paste image URL / path (e.g. /assets/catalog/classroom.jpg)', 'ឬបញ្ចូលតំណភ្ជាប់រូបភាព (/assets/...)')"
                class="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500"
              />
              <p v-if="errors.image" class="text-[11px] font-semibold text-rose-600">
                {{ errors.image }}
              </p>
            </div>
          </div>
        </div>

        <!-- 2. Title -->
        <div class="space-y-1.5">
          <label for="event-title-input" class="block text-xs font-extrabold uppercase tracking-wide text-slate-700">
            {{ ui.tx('Title *', 'ចំណងជើង *') }}
          </label>
          <input
            id="event-title-input"
            v-model="form.title"
            type="text"
            required
            data-testid="event-title-input"
            :placeholder="ui.tx('e.g. PLANEC Enterprise Fiber & Networking Showcase', 'ឧ. សិក្ខាសាលាបច្ចេកវិទ្យាបណ្តាញ PLANEC')"
            class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500"
          />
          <p v-if="errors.title" class="text-[11px] font-semibold text-rose-600">
            {{ errors.title }}
          </p>
        </div>

        <!-- 3. Date / Time -->
        <div class="space-y-2">
          <label for="event-date-input" class="block text-xs font-extrabold uppercase tracking-wide text-slate-700">
            {{ ui.tx('Date / Time *', 'កាលបរិច្ឆេទ / ម៉ោង *') }}
          </label>
          <input
            id="event-date-input"
            v-model="form.date"
            type="text"
            required
            data-testid="event-date-input"
            :placeholder="ui.tx('e.g. 18 Nov 2026, 8:30 AM – 4:30 PM', 'ឧ. 18 Nov 2026, 8:30 AM – 4:30 PM')"
            class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500"
          />
          <!-- Optional Quick Date & Time Picker Helper -->
          <div class="grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr_auto] gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <input
              v-model="quickPicker.date"
              type="date"
              :aria-label="ui.tx('Pick event date', 'ជ្រើសរើសថ្ងៃ')"
              class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] text-slate-700"
            />
            <input
              v-model="quickPicker.startTime"
              type="time"
              :aria-label="ui.tx('Pick start time', 'ម៉ោងចាប់ផ្តើម')"
              class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] text-slate-700"
            />
            <input
              v-model="quickPicker.endTime"
              type="time"
              :aria-label="ui.tx('Pick end time', 'ម៉ោងបញ្ចប់')"
              class="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] text-slate-700"
            />
            <button
              type="button"
              class="px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-[11px] font-bold transition cursor-pointer"
              @click="applyQuickDateTime"
            >
              {{ ui.tx('Apply', 'ប្រើ') }}
            </button>
          </div>
          <p v-if="errors.date" class="text-[11px] font-semibold text-rose-600">
            {{ errors.date }}
          </p>
        </div>

        <!-- 4. Location -->
        <div class="space-y-1.5">
          <label for="event-location-input" class="block text-xs font-extrabold uppercase tracking-wide text-slate-700">
            {{ ui.tx('Location *', 'ទីតាំង *') }}
          </label>
          <input
            id="event-location-input"
            v-model="form.location"
            type="text"
            required
            data-testid="event-location-input"
            :placeholder="ui.tx('e.g. PLANEC Training Academy, Chamkadong, Phnom Penh', 'ឧ. PLANEC Training Academy, Phnom Penh')"
            class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500"
          />
          <p v-if="errors.location" class="text-[11px] font-semibold text-rose-600">
            {{ errors.location }}
          </p>
        </div>

        <!-- 5. Information -->
        <div class="space-y-1.5">
          <label for="event-info-input" class="block text-xs font-extrabold uppercase tracking-wide text-slate-700">
            {{ ui.tx('Information *', 'ព័ត៌មានព្រឹត្តិការណ៍ *') }}
          </label>
          <textarea
            id="event-info-input"
            v-model="form.information"
            rows="5"
            required
            data-testid="event-info-input"
            :placeholder="ui.tx('Enter full event details, highlights, and key topics for visitors...', 'បញ្ចូលព័ត៌មានលម្អិតអំពីព្រឹត្តិការណ៍...')"
            class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 resize-y"
          />
          <p v-if="errors.information" class="text-[11px] font-semibold text-rose-600">
            {{ errors.information }}
          </p>
        </div>

        <!-- Actions -->
        <div class="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
          <button
            type="button"
            class="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition cursor-pointer"
            @click="$emit('close')"
          >
            {{ ui.tx('Cancel', 'បោះបង់') }}
          </button>
          <button
            type="submit"
            data-testid="event-save-btn"
            class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-xs font-extrabold transition cursor-pointer shadow-[0_6px_18px_rgba(14,165,233,0.3)]"
          >
            {{ isEditing ? ui.tx('Save Changes', 'រក្សាទុកការកែប្រែ') : ui.tx('Publish Event', 'ផ្សព្វផ្សាយព្រឹត្តិការណ៍') }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, watch } from 'vue';
import { ImagePlus, Upload, X } from 'lucide-vue-next';
import { useUiStore } from '../stores/ui.js';
import { isSafeProductImageUrl, validateProductImageFile } from '../utils/inventory.js';
import { DEFAULT_EVENT_IMAGE, formatEventDateTime, validateEventPayload } from '../utils/events.js';

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  event: {
    type: Object,
    default: null,
  },
});

const emit = defineEmits(['close', 'save']);
const ui = useUiStore();

const form = reactive({
  title: '',
  date: '',
  location: '',
  information: '',
  image: DEFAULT_EVENT_IMAGE,
});

const quickPicker = reactive({
  date: '',
  startTime: '',
  endTime: '',
});

const errors = reactive({
  title: '',
  date: '',
  location: '',
  information: '',
  image: '',
  form: '',
});

const isEditing = computed(() => Boolean(props.event?.id));

const previewImage = computed(() => {
  const val = String(form.image || '').trim();
  return isSafeProductImageUrl(val) ? val : '';
});

function clearErrors() {
  errors.title = '';
  errors.date = '';
  errors.location = '';
  errors.information = '';
  errors.image = '';
  errors.form = '';
}

watch(
  () => [props.open, props.event],
  ([isOpen, ev]) => {
    if (!isOpen) return;
    clearErrors();
    quickPicker.date = '';
    quickPicker.startTime = '';
    quickPicker.endTime = '';
    if (ev) {
      form.title = ev.title || '';
      form.date = ev.date || '';
      form.location = ev.location || '';
      form.information = ev.information || '';
      form.image = ev.image || DEFAULT_EVENT_IMAGE;
    } else {
      form.title = '';
      form.date = '';
      form.location = '';
      form.information = '';
      form.image = DEFAULT_EVENT_IMAGE;
    }
  },
  { immediate: true }
);

function applyQuickDateTime() {
  if (!quickPicker.date) return;
  const formatted = formatEventDateTime(quickPicker.date, quickPicker.startTime, quickPicker.endTime);
  if (formatted) {
    form.date = formatted;
    errors.date = '';
  }
}

function handleImageUpload(e) {
  const file = e.target?.files?.[0];
  if (!file) return;
  const check = validateProductImageFile(file);
  if (!check.ok) {
    errors.image = check.error;
    e.target.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      form.image = reader.result;
      errors.image = '';
    }
  };
  reader.onerror = () => {
    errors.image = ui.tx('Unable to read image file. Please try another file.', 'មិនអាចអានឯកសាររូបភាពបានទេ។');
  };
  reader.readAsDataURL(file);
  e.target.value = '';
}

function handleSubmit() {
  clearErrors();
  const payload = {
    title: form.title.trim(),
    date: form.date.trim(),
    location: form.location.trim(),
    information: form.information.trim(),
    image: form.image.trim(),
  };
  const check = validateEventPayload(payload);
  if (!check.valid) {
    Object.assign(errors, check.errors);
    return;
  }
  emit('save', {
    id: props.event?.id || null,
    payload,
  });
}
</script>
