<template>
  <div
    v-if="isOpen && product"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-[2px]"
    role="dialog"
    aria-modal="true"
    :aria-label="`Manage stock for ${product.partNumber}`"
    @click.self="$emit('close')"
  >
    <div class="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
      <!-- Header -->
      <div class="px-5 py-3.5 bg-[#0B2A4A] text-white flex items-center justify-between">
        <div class="flex items-center gap-2">
          <Boxes class="w-4 h-4 text-cyan-400" />
          <h3 class="text-sm font-extrabold">{{ ui.tx('Stock Management', 'ការគ្រប់គ្រងស្តុក') }} · {{ product.partNumber }}</h3>
        </div>
        <button
          type="button"
          aria-label="Close stock modal"
          class="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
          @click="$emit('close')"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <form class="p-5 space-y-4 text-xs" @submit.prevent="handleSubmit">
        <!-- Product Summary Card -->
        <div class="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
          <img
            :src="product.image"
            :alt="product.partNumber"
            class="w-12 h-12 rounded-lg object-contain bg-white border border-slate-200 p-1 shrink-0"
          />
          <div class="min-w-0 flex-1">
            <div class="font-bold text-slate-900 truncate">{{ product.description }}</div>
            <div class="text-[11px] text-slate-500">{{ product.brand }} · {{ translateCategory(product.category, ui.language) }}</div>
          </div>
          <div class="text-right shrink-0">
            <div class="text-[10px] font-bold uppercase text-slate-500">{{ ui.tx('Current', 'បច្ចុប្បន្ន') }}</div>
            <div class="text-base font-black text-[#0B2A4A]">{{ product.stockQty }} {{ translateUnit(product.unit, ui.language) }}</div>
          </div>
        </div>

        <!-- Mode Selector Tabs -->
        <div class="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200">
          <button
            v-for="m in modes"
            :key="m.id"
            type="button"
            class="px-2.5 py-2 rounded-lg font-extrabold text-[11px] transition cursor-pointer"
            :class="
              mode === m.id
                ? 'bg-[#0B2A4A] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            "
            @click="mode = m.id"
          >
            {{ m.label }}
          </button>
        </div>

        <!-- Quantity Input + Quick Presets -->
        <div class="space-y-2">
          <label class="block font-bold text-slate-700">
            {{ mode === 'in' ? ui.tx('Units to Add (+)', 'ចំនួនបន្ថែម (+)') : mode === 'out' ? ui.tx('Units to Deduct (-)', 'ចំនួនដកចេញ (-)') : ui.tx('New Exact Stock Quantity', 'បរិមាណស្តុកជាក់លាក់ថ្មី') }}
          </label>
          <input
            v-model.number="quantity"
            type="number"
            min="0"
            max="1000000"
            required
            class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-black text-base text-[#0B2A4A]"
          />
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="preset in [1, 5, 10, 25, 50]"
              :key="preset"
              type="button"
              class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-100 hover:text-[#0B2A4A] text-slate-700 font-bold text-[11px] transition cursor-pointer"
              @click="quantity = preset"
            >
              {{ mode === 'in' ? `+${preset}` : mode === 'out' ? `-${preset}` : preset }}
            </button>
          </div>
        </div>

        <!-- Live Result Preview -->
        <div class="p-3.5 rounded-xl border flex items-center justify-between" :class="preview.status.badgeClass">
          <div>
            <div class="text-[10px] font-bold uppercase opacity-80">{{ ui.tx('Projected Stock After Update', 'ស្តុករំពឹងទុកបន្ទាប់ពីកែប្រែ') }}</div>
            <div class="text-sm font-black mt-0.5">
              {{ preview.previousQty }} &rarr; {{ preview.nextQty }} {{ translateUnit(product.unit, ui.language) }}
              <span class="font-mono text-xs ml-1">
                ({{ preview.delta >= 0 ? `+${preview.delta}` : preview.delta }})
              </span>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-white/80 font-extrabold text-[11px]">
            {{ translateStockStatusLabel(preview.status.label, ui.language) }}
          </span>
        </div>

        <!-- Availability & Note -->
        <div class="grid grid-cols-1 gap-3">
          <div>
            <label class="block font-bold text-slate-600 mb-1">{{ ui.tx('Availability Label', 'ស្លាកស្ថានភាពស្តុក') }}</label>
            <select v-model="availability" class="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white">
              <option value="">{{ ui.tx('Auto', 'ស្វ័យប្រវត្តិ') }} ({{ translateAvailability(preview.availability, ui.language) }})</option>
              <option v-for="opt in AVAILABILITY_OPTIONS" :key="opt" :value="opt">{{ translateAvailability(opt, ui.language) }}</option>
            </select>
          </div>
          <div>
            <label class="block font-bold text-slate-600 mb-1">{{ ui.tx('Reason / Warehouse Note (optional)', 'មូលហេតុ / កំណត់ចំណាំឃ្លាំង (ស្រេចចិត្ត)') }}</label>
            <input
              v-model="reason"
              type="text"
              :placeholder="ui.tx('e.g. New container restock, Sales order #QT-2026...', 'ឧ. ចូលស្តុកថ្មី ការបញ្ជាទិញ #QT-2026...')"
              class="w-full px-3 py-2 rounded-lg border border-slate-200"
            />
          </div>
        </div>

        <!-- Actions -->
        <div class="pt-2 border-t border-slate-200 flex justify-end gap-2">
          <button
            type="button"
            class="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 font-bold text-slate-700 cursor-pointer"
            @click="$emit('close')"
          >
            {{ ui.tx('Cancel', 'បោះបង់') }}
          </button>
          <button
            type="submit"
            :disabled="saving"
            class="px-5 py-2 rounded-lg bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white font-extrabold cursor-pointer disabled:opacity-50"
          >
            {{ saving ? ui.tx('Updating...', 'កំពុងកែប្រែ...') : ui.tx('Apply Stock Update', 'អនុវត្តការកែប្រែស្តុក') }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { Boxes, X } from 'lucide-vue-next';
import { applyStockAdjustment, AVAILABILITY_OPTIONS } from '../utils/inventory.js';
import { useUiStore } from '../stores/ui.js';
import { translateAvailability, translateCategory, translateStockStatusLabel, translateUnit } from '../utils/i18n.js';

const ui = useUiStore();

const props = defineProps({
  isOpen: { type: Boolean, default: false },
  product: { type: Object, default: null },
  saving: { type: Boolean, default: false },
});

const emit = defineEmits(['close', 'apply']);

const modes = computed(() => [
  { id: 'in', label: ui.tx('Stock In (+)', 'ចូលស្តុក (+)') },
  { id: 'out', label: ui.tx('Stock Out (-)', 'ចេញស្តុក (-)') },
  { id: 'set', label: ui.tx('Set Exact (=)', 'កំណត់ជាក់លាក់ (=)') },
]);

const mode = ref('in');
const quantity = ref(10);
const availability = ref('');
const reason = ref('');

watch(
  () => [props.isOpen, props.product],
  ([open, prod]) => {
    if (!open || !prod) return;
    mode.value = 'in';
    quantity.value = 10;
    availability.value = '';
    reason.value = '';
  },
  { immediate: true }
);

const preview = computed(() =>
  applyStockAdjustment(
    props.product?.stockQty ?? 0,
    mode.value,
    quantity.value,
    availability.value || props.product?.availability || ''
  )
);

function handleSubmit() {
  emit('apply', {
    product: props.product,
    mode: mode.value,
    quantity: Math.max(0, Math.floor(Number(quantity.value) || 0)),
    availability: availability.value || preview.value.availability,
    reason: reason.value.trim(),
  });
}
</script>
