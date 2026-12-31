<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-[2px]"
    role="dialog"
    aria-modal="true"
    :aria-label="product ? `Edit ${product.partNumber}` : 'Add New Product SKU'"
    @click.self="$emit('close')"
  >
    <div class="w-full max-w-2xl max-h-[92vh] flex flex-col bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
      <!-- Header -->
      <div class="px-5 py-3.5 bg-[#0B2A4A] text-white flex items-center justify-between shrink-0">
        <div>
          <h3 class="text-sm font-extrabold">
            {{
              product
                ? `${ui.tx('Edit Product', 'កែសម្រួលផលិតផល')} · ${product.partNumber}`
                : editorMode === 'products'
                  ? ui.tx('Add New Product (Info Showcase)', 'បន្ថែមផលិតផលថ្មី (ព័ត៌មានផលិតផល)')
                  : ui.tx('Add New Shop Item (SKU)', 'បន្ថែមទំនិញថ្មីក្នុងហាង (SKU)')
            }}
          </h3>
          <p class="text-[11px] text-slate-300">
            {{
              editorMode === 'products'
                ? ui.tx('Manage product photo, specifications, and optional Shop listing', 'គ្រប់គ្រងរូបភាព លក្ខណៈបច្ចេកទេស និងការបង្ហាញក្នុងហាងទំនិញ')
                : ui.tx('Manage product photo, pricing tiers, display options, and warehouse stock', 'គ្រប់គ្រងរូបភាព កម្រិតតម្លៃ ជម្រើសបង្ហាញ និងស្តុកឃ្លាំងភ្នំពេញ')
            }}
          </p>
        </div>
        <button
          type="button"
          aria-label="Close product editor"
          class="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
          @click="$emit('close')"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- Body -->
      <form class="p-5 space-y-4 text-xs overflow-y-auto" @submit.prevent="handleSubmit">
        <!-- Product Image Upload Section -->
        <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
          <div class="flex items-center justify-between">
            <label class="font-extrabold text-[#0B2A4A] flex items-center gap-1.5">
              <ImagePlus class="w-4 h-4 text-sky-600" />
              <span>{{ ui.tx('Product Image Upload', 'បញ្ចូលរូបភាពផលិតផល') }}</span>
            </label>
            <span class="text-[11px] text-slate-500">{{ ui.tx('PNG, JPG, JPEG, WEBP · Max 5MB', 'PNG, JPG, JPEG, WEBP · អតិបរមា 5MB') }}</span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-[132px_1fr] gap-3.5 items-center">
            <!-- Live Thumbnail Preview -->
            <div class="w-full sm:w-[132px] h-[112px] rounded-xl bg-white border border-slate-200 flex items-center justify-center p-2 overflow-hidden relative">
              <img
                v-if="previewUrl"
                :src="previewUrl"
                :alt="form.part_number || 'Product preview'"
                class="max-w-full max-h-full object-contain"
              />
              <div v-else class="text-center text-slate-400 space-y-1">
                <ImageIcon class="w-6 h-6 mx-auto" />
                <div class="text-[10px] font-semibold">{{ ui.tx('No Image', 'គ្មានរូបភាព') }}</div>
              </div>
              <span
                v-if="selectedFile"
                class="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[9px] font-extrabold uppercase"
              >
                {{ ui.tx('New', 'ថ្មី') }}
              </span>
            </div>

            <!-- Drag & Drop / File Picker Zone -->
            <div class="space-y-2.5">
              <div
                class="border-2 border-dashed rounded-xl px-4 py-3 text-center transition cursor-pointer"
                :class="
                  isDragging
                    ? 'border-sky-500 bg-sky-50'
                    : 'border-slate-300 bg-white hover:border-sky-400 hover:bg-sky-50/40'
                "
                @dragover.prevent="isDragging = true"
                @dragleave.prevent="isDragging = false"
                @drop.prevent="handleDrop"
                @click="triggerFilePicker"
              >
                <div class="flex items-center justify-center gap-2 text-slate-700 font-bold">
                  <Upload class="w-4 h-4 text-sky-600" />
                  <span>{{ selectedFile ? selectedFile.name : ui.tx('Click to upload or drag & drop product photo', 'ចុចបញ្ចូល ឬអូសទម្លាក់រូបភាពផលិតផល') }}</span>
                </div>
                <p class="text-[10px] text-slate-500 mt-0.5">
                  {{ ui.tx('Recommended square or 4:3 product image on clean background', 'ណែនាំរូបភាពការ៉េ ឬ 4:3 លើផ្ទៃខាងក្រោយស្អាត') }}
                </p>
              </div>

              <input
                ref="fileInputRef"
                type="file"
                accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                aria-label="Upload product image file"
                class="hidden"
                @change="handleFileSelect"
              />

              <div class="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  class="px-3 py-1.5 rounded-lg bg-[#0B2A4A] hover:bg-[#143d66] text-white font-bold text-[11px] cursor-pointer"
                  @click="triggerFilePicker"
                >
                  {{ ui.tx('Choose Image File', 'ជ្រើសរើសឯកសាររូបភាព') }}
                </button>
                <button
                  v-if="selectedFile || form.image_url"
                  type="button"
                  class="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-[11px] cursor-pointer"
                  @click="clearSelectedImage"
                >
                  {{ ui.tx('Reset Image', 'កំណត់រូបភាពឡើងវិញ') }}
                </button>
                <input
                  v-model="form.image_url"
                  type="text"
                  :placeholder="ui.tx('Or paste image URL (/assets/catalog/...)', 'ឬបិទភ្ជាប់តំណរូបភាព (/assets/catalog/...)')"
                  class="flex-1 min-w-[160px] px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]"
                  @input="onManualUrlInput"
                />
              </div>

              <p v-if="imageError" class="text-[11px] font-bold text-rose-600">
                {{ imageError }}
              </p>
            </div>
          </div>
        </div>

        <!-- Core SKU Details -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-bold text-slate-600 mb-1">{{ ui.tx('Part Number *', 'លេខកូដផលិតផល *') }}</label>
            <input
              v-model="form.part_number"
              required
              :readonly="Boolean(product)"
              :class="[
                'w-full px-3 py-2 rounded-lg border border-slate-200 font-mono',
                product ? 'bg-slate-100 text-slate-600' : 'bg-white',
              ]"
            />
          </div>
          <div>
            <label class="block font-bold text-slate-600 mb-1">{{ ui.tx('Brand *', 'ម៉ាកផលិតផល *') }}</label>
            <input v-model="form.brand_name" required class="w-full px-3 py-2 rounded-lg border border-slate-200" />
          </div>
        </div>

        <div>
          <label class="block font-bold text-slate-600 mb-1">{{ ui.tx('Description *', 'ការពិពណ៌នា *') }}</label>
          <input v-model="form.description" required class="w-full px-3 py-2 rounded-lg border border-slate-200" />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block font-bold text-slate-600 mb-1">{{ ui.tx('Category *', 'ប្រភេទផលិតផល *') }}</label>
            <select v-model="form.category_name" class="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white">
              <option v-for="c in categories" :key="c.name" :value="c.name">{{ translateCategory(c.name, ui.language) }}</option>
            </select>
          </div>
          <div>
            <label class="block font-bold text-slate-600 mb-1">{{ ui.tx('Subcategory', 'ប្រភេទរង') }}</label>
            <select
              v-if="categorySubcategories.length > 0"
              v-model="form.sub_category"
              class="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
            >
              <option v-for="sub in categorySubcategories" :key="sub" :value="sub">
                {{ translateSubcategory(sub, ui.language) }}
              </option>
            </select>
            <input
              v-else
              v-model="form.sub_category"
              :placeholder="ui.tx('Subcategory name', 'ឈ្មោះប្រភេទរង')"
              class="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white"
            />
          </div>
          <div>
            <label class="block font-bold text-slate-600 mb-1">{{ ui.tx('Unit / MOQ', 'ឯកតា / ចំនួនអប្បបរមា') }}</label>
            <div class="grid grid-cols-2 gap-2">
              <input v-model="form.unit" placeholder="pcs / box / roll" class="px-2.5 py-2 rounded-lg border border-slate-200" />
              <input v-model.number="form.moq" type="number" min="1" class="px-2.5 py-2 rounded-lg border border-slate-200" />
            </div>
          </div>
        </div>

        <!-- Channel & Display Separation Controls -->
        <div class="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200/80 space-y-2.5">
          <div class="font-extrabold text-[#0B2A4A] text-xs">
            {{ ui.tx('Products & Shop Visibility Settings', 'ការកំណត់ការបង្ហាញលើទំព័រផលិតផល និងហាងទំនិញ') }}
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label class="flex items-start gap-2 p-2.5 rounded-lg bg-white border border-slate-200 cursor-pointer">
              <input v-model="form.show_in_products" type="checkbox" class="mt-0.5 rounded border-slate-300" />
              <span class="leading-snug">
                <span class="block font-bold text-slate-800">{{ ui.tx('Show in Products Page', 'បង្ហាញក្នុងទំព័រផលិតផល (Products)') }}</span>
                <span class="block text-[10px] text-slate-500">{{ ui.tx('Technical info, specs & PDFs (no price or cart)', 'បង្ហាញលក្ខណៈបច្ចេកទេស និង PDF (គ្មានតម្លៃ ឬកន្ត្រក)') }}</span>
              </span>
            </label>
            <label class="flex items-start gap-2 p-2.5 rounded-lg bg-white border border-slate-200 cursor-pointer">
              <input v-model="form.show_in_shop" type="checkbox" class="mt-0.5 rounded border-slate-300" @change="onToggleShowInShop" />
              <span class="leading-snug">
                <span class="block font-bold text-slate-800">{{ ui.tx('List in Shop Storefront', 'ដាក់លក់ក្នុងហាងទំនិញ (Shop)') }}</span>
                <span class="block text-[10px] text-slate-500">{{ ui.tx('Enable separate Shop listing with pricing & stock', 'បើកការបង្ហាញក្នុងហាងទំនិញ ជាមួយតម្លៃ និងស្តុក') }}</span>
              </span>
            </label>
          </div>

          <div v-if="form.show_in_shop" class="flex flex-wrap items-center gap-4 pt-1 border-t border-sky-200/60 text-[11px]">
            <label class="inline-flex items-center gap-1.5 font-bold text-slate-700 cursor-pointer">
              <input v-model="form.show_price" type="checkbox" class="rounded border-slate-300" />
              <span>{{ ui.tx('Display Price in Shop', 'បង្ហាញតម្លៃក្នុងហាង') }}</span>
            </label>
            <label class="inline-flex items-center gap-1.5 font-bold text-slate-700 cursor-pointer">
              <input v-model="form.allow_cart" type="checkbox" class="rounded border-slate-300" />
              <span>{{ ui.tx('Show "Add to Cart" Button', 'បង្ហាញប៊ូតុង "បញ្ចូលកន្ត្រក"') }}</span>
            </label>
          </div>
        </div>

        <!-- Pricing Tier (Shown when listed in Shop) -->
        <div v-if="form.show_in_shop" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-bold text-slate-600 mb-1">{{ ui.tx('List Price (USD)', 'តម្លៃបញ្ជី (USD)') }}</label>
            <input v-model.number="form.list_price" type="number" min="0" step="0.01" class="w-full px-3 py-2 rounded-lg border border-slate-200" />
          </div>
          <div>
            <div class="flex items-center justify-between mb-1">
              <label class="font-bold text-slate-600">{{ ui.tx('Reseller Price (USD)', 'តម្លៃ Reseller (USD)') }}</label>
              <span v-if="discountPct > 0" class="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                -{{ discountPct }}% {{ ui.tx('margin', 'បញ្ចុះតម្លៃ') }}
              </span>
            </div>
            <input v-model.number="form.reseller_price" type="number" min="0" step="0.01" class="w-full px-3 py-2 rounded-lg border border-slate-200" />
          </div>
        </div>

        <!-- Stock & Warehouse Availability -->
        <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <div class="flex items-center justify-between mb-1">
              <label class="font-bold text-slate-700">{{ ui.tx('Stock Quantity', 'បរិមាណស្តុក') }}</label>
              <span :class="['px-2 py-0.5 rounded-full text-[10px] font-extrabold border', stockStatus.badgeClass]">
                {{ translateStockStatusLabel(stockStatus.label, ui.language) }}
              </span>
            </div>
            <input
              v-model.number="form.stock_qty"
              type="number"
              min="0"
              max="1000000"
              class="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white font-bold"
              @input="syncAvailabilityFromQty"
            />
          </div>
          <div>
            <label class="block font-bold text-slate-700 mb-1">{{ ui.tx('Warehouse Availability', 'ស្ថានភាពស្តុកឃ្លាំង') }}</label>
            <select v-model="form.availability" class="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white">
              <option v-for="opt in AVAILABILITY_OPTIONS" :key="opt" :value="opt">{{ translateAvailability(opt, ui.language) }}</option>
            </select>
          </div>
        </div>

        <!-- Footer Actions -->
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
            class="px-5 py-2 rounded-lg bg-[#0B2A4A] hover:bg-[#143d66] text-white font-extrabold cursor-pointer disabled:opacity-50"
          >
            {{ saving ? ui.tx('Saving...', 'កំពុងរក្សាទុក...') : product ? ui.tx('Save Changes', 'រក្សាទុកការផ្លាស់ប្តូរ') : ui.tx('Create Product', 'បង្កើតផលិតផល') }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { Image as ImageIcon, ImagePlus, Upload, X } from 'lucide-vue-next';
import {
  AVAILABILITY_OPTIONS,
  deriveAvailabilityFromStock,
  getStockStatus,
  isSafeProductImageUrl,
  validateProductImageFile,
} from '../utils/inventory.js';
import { useUiStore } from '../stores/ui.js';
import { translateAvailability, translateCategory, translateStockStatusLabel, translateSubcategory } from '../utils/i18n.js';

const ui = useUiStore();

const props = defineProps({
  isOpen: { type: Boolean, default: false },
  product: { type: Object, default: null },
  categories: { type: Array, default: () => [] },
  saving: { type: Boolean, default: false },
  editorMode: { type: String, default: 'shop' }, // 'products' | 'shop'
});

const emit = defineEmits(['close', 'save']);

const fileInputRef = ref(null);
const selectedFile = ref(null);
const previewUrl = ref('');
const imageError = ref('');
const isDragging = ref(false);

const form = reactive({
  part_number: '',
  description: '',
  brand_name: 'Nexans',
  category_name: 'Structured Cabling Systems',
  sub_category: '',
  unit: 'pcs',
  moq: 1,
  list_price: 0,
  reseller_price: 0,
  stock_qty: 12,
  availability: 'In Stock (Phnom Penh)',
  image_url: '',
  show_in_products: true,
  show_in_shop: true,
  show_price: true,
  allow_cart: true,
});

const selectedCategoryObj = computed(() =>
  (props.categories || []).find((c) => c.name === form.category_name) || null
);

const categorySubcategories = computed(() => {
  const subs = Array.isArray(selectedCategoryObj.value?.subcategories)
    ? selectedCategoryObj.value.subcategories.filter(Boolean)
    : [];
  if (form.sub_category && subs.length > 0 && !subs.includes(form.sub_category)) {
    return subs;
  }
  return subs;
});

watch(
  () => form.category_name,
  () => {
    const subs = Array.isArray(selectedCategoryObj.value?.subcategories)
      ? selectedCategoryObj.value.subcategories.filter(Boolean)
      : [];
    if (subs.length > 0 && !subs.includes(form.sub_category)) {
      form.sub_category = subs[0];
    }
  }
);

const stockStatus = computed(() => getStockStatus(form.stock_qty, form.availability));

const discountPct = computed(() => {
  const lp = Number(form.list_price || 0);
  const rp = Number(form.reseller_price || 0);
  if (lp <= 0 || rp >= lp) return 0;
  return Math.round(((lp - rp) / lp) * 100);
});

watch(
  () => [props.isOpen, props.product, props.editorMode],
  ([open, prod, mode]) => {
    if (!open) return;
    selectedFile.value = null;
    imageError.value = '';
    if (fileInputRef.value) fileInputRef.value.value = '';

    if (prod) {
      const catName = prod.category || props.categories[0]?.name || 'Structured Cabling Systems';
      const catObj = (props.categories || []).find((c) => c.name === catName);
      const validSubs = Array.isArray(catObj?.subcategories) ? catObj.subcategories : [];
      Object.assign(form, {
        part_number: prod.partNumber || '',
        description: prod.description || '',
        brand_name: prod.brand || 'PLANEC',
        category_name: catName,
        sub_category: prod.subCategory && (!validSubs.length || validSubs.includes(prod.subCategory))
          ? prod.subCategory
          : validSubs[0] || prod.subCategory || '',
        unit: prod.unit || 'pcs',
        moq: prod.moq || 1,
        list_price: prod.listPrice ?? 0,
        reseller_price: prod.resellerPrice ?? 0,
        stock_qty: prod.stockQty ?? 12,
        availability: prod.availability || deriveAvailabilityFromStock(prod.stockQty ?? 12),
        image_url: prod.image || '',
        show_in_products: prod.showInProducts !== false,
        show_in_shop: prod.showInShop !== false,
        show_price: prod.showPrice !== false,
        allow_cart: prod.allowCart !== false,
      });
      previewUrl.value = prod.image || '';
    } else {
      const isProductsOnly = mode === 'products';
      const defaultCat = props.categories[0] || null;
      Object.assign(form, {
        part_number: '',
        description: '',
        brand_name: 'Nexans',
        category_name: defaultCat?.name || 'Structured Cabling Systems',
        sub_category: defaultCat?.subcategories?.[0] || '',
        unit: 'pcs',
        moq: 1,
        list_price: 0,
        reseller_price: 0,
        stock_qty: 12,
        availability: 'In Stock (Phnom Penh)',
        image_url: '',
        show_in_products: true,
        show_in_shop: !isProductsOnly,
        show_price: !isProductsOnly,
        allow_cart: !isProductsOnly,
      });
      previewUrl.value = '';
    }
  },
  { immediate: true }
);

function onToggleShowInShop() {
  if (form.show_in_shop && !form.show_price && !form.allow_cart) {
    form.show_price = true;
    form.allow_cart = true;
  }
}

function triggerFilePicker() {
  fileInputRef.value?.click();
}

function readCompressedPreview(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const rawUrl = String(e.target?.result || '');
      const img = new Image();
      img.onload = () => {
        const maxSide = 640;
        const scale = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        try {
          resolve(canvas.toDataURL('image/webp', 0.85));
        } catch {
          resolve(rawUrl);
        }
      };
      img.onerror = () => resolve(rawUrl);
      img.src = rawUrl;
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

async function applyImageFile(file) {
  const check = validateProductImageFile(file);
  if (!check.ok) {
    imageError.value = check.error;
    return;
  }
  imageError.value = '';
  selectedFile.value = file;
  form.image_url = '';
  previewUrl.value = await readCompressedPreview(file);
}

function handleFileSelect(event) {
  const file = event.target.files?.[0];
  if (file) applyImageFile(file);
}

function handleDrop(event) {
  isDragging.value = false;
  const file = event.dataTransfer?.files?.[0];
  if (file) applyImageFile(file);
}

function clearSelectedImage() {
  selectedFile.value = null;
  form.image_url = '';
  previewUrl.value = '';
  imageError.value = '';
  if (fileInputRef.value) fileInputRef.value.value = '';
}

function onManualUrlInput() {
  selectedFile.value = null;
  if (!isSafeProductImageUrl(form.image_url)) {
    imageError.value = 'Please enter a valid relative path (/assets/...) or https:// image URL.';
    return;
  }
  imageError.value = '';
  previewUrl.value = form.image_url.trim();
}

function syncAvailabilityFromQty() {
  form.availability = deriveAvailabilityFromStock(form.stock_qty, form.availability);
}

function handleSubmit() {
  if (!selectedFile.value && form.image_url && !isSafeProductImageUrl(form.image_url)) {
    imageError.value = 'Please enter a valid relative path (/assets/...) or https:// image URL.';
    return;
  }

  emit('save', {
    form: {
      ...form,
      stock_qty: Math.max(0, Math.floor(Number(form.stock_qty) || 0)),
    },
    imageFile: selectedFile.value,
    previewDataUrl: selectedFile.value ? previewUrl.value : '',
    model3DFile: null,
  });
}
</script>
