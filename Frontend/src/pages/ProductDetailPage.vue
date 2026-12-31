<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10" :data-testid="`product-detail-${pageMode}`">
    <!-- Not Found -->
    <div v-if="!product" class="py-20 text-center bg-white rounded-2xl border border-slate-200 space-y-4">
      <h1 class="text-xl font-black text-[#0B2A4A]">{{ ui.tx('Product SKU Not Found', 'រកមិនឃើញលេខកូដផលិតផល') }}</h1>
      <RouterLink
        :to="pageMode === 'catalog' ? '/products' : '/shop'"
        class="inline-flex px-5 py-2.5 rounded-xl bg-[#0B2A4A] text-white text-xs font-extrabold"
      >
        {{ pageMode === 'catalog' ? ui.tx('Back to Products', 'ត្រឡប់ទៅផលិតផល') : ui.tx('Back to B2B Shop', 'ត្រឡប់ទៅហាងទំនិញ') }}
      </RouterLink>
    </div>

    <template v-else>
      <!-- Breadcrumb -->
      <nav class="text-xs text-slate-500 flex flex-wrap items-center gap-2">
        <RouterLink to="/" class="hover:text-[#0B2A4A]">{{ ui.tx('Home', 'ទំព័រដើម') }}</RouterLink>
        <span>/</span>
        <template v-if="pageMode === 'catalog'">
          <RouterLink to="/products" class="hover:text-[#0B2A4A]">{{ ui.tx('Products', 'ផលិតផល') }}</RouterLink>
          <template v-if="productCategoryObj">
            <span>/</span>
            <RouterLink :to="`/products/${productCategoryObj.slug}`" class="hover:text-[#0B2A4A]">
              {{ translateCategory(productCategoryObj.name, ui.language) }}
            </RouterLink>
          </template>
        </template>
        <RouterLink v-else to="/shop" class="hover:text-[#0B2A4A]">{{ ui.tx('Shop', 'ហាងទំនិញ') }}</RouterLink>
        <span>/</span>
        <span class="font-mono font-bold text-[#0B2A4A]">{{ product.partNumber }}</span>
      </nav>

      <!-- Main Detail Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <!-- Left: Product Photo Stage -->
        <div class="lg:col-span-6 space-y-3">
          <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div class="h-[400px] sm:h-[460px] p-4 flex items-center justify-center product-studio-stage">
              <img
                :src="product.image"
                :alt="product.description"
                class="max-h-full w-full object-contain rounded-xl"
              />
            </div>
          </div>

          <!-- Downloads & Technical Documents Card (Linked to 196-SKU June 2026 PDF Directory) -->
          <ProductTechnicalDocumentsCard :product="product" />
        </div>

        <!-- Right: Product Info, Technical Specs & Conditional Commerce Actions -->
        <div class="lg:col-span-6 space-y-5">
          <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
            <div class="flex flex-wrap items-center gap-2">
              <span class="px-2.5 py-1 rounded-lg bg-[#0B2A4A] text-white text-xs font-extrabold">{{ product.brand }}</span>
              <span class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">
                {{ translateCategory(product.category, ui.language) }}
              </span>
              <span
                :class="[
                  'px-2.5 py-1 rounded-lg text-xs font-bold',
                  priceInfo.isPricePending
                    ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700/70'
                    : product.inStock
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                      : 'bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300',
                ]"
              >
                {{
                  priceInfo.isPricePending
                    ? ui.tx('Wait for Update', 'រង់ចាំការធ្វើបច្ចុប្បន្នភាព')
                    : translateAvailability(product.availability, ui.language)
                }}
              </span>
            </div>

            <div>
              <div class="text-xs font-mono font-extrabold text-sky-600 dark:text-cyan-400">SKU: {{ product.partNumber }}</div>
              <h1 class="text-xl sm:text-2xl font-black text-[#0B2A4A] mt-1 leading-snug">
                {{ product.description }}
              </h1>
            </div>

            <!-- Pricing Box (Shown ONLY in Shop mode when showPrice is enabled) -->
            <div
              v-if="commerce.showPrice"
              data-testid="product-detail-price-box"
              class="p-4 rounded-xl border space-y-1.5"
              :class="
                priceInfo.isPricePending
                  ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-700/60'
                  : 'bg-slate-50 border-slate-200'
              "
            >
              <div class="flex items-center justify-between">
                <span
                  class="text-xs font-extrabold uppercase tracking-wider"
                  :class="
                    priceInfo.isPricePending
                      ? 'text-amber-700 dark:text-amber-300'
                      : priceInfo.isResellerPrice
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-slate-500 dark:text-slate-400'
                  "
                >
                  {{ ui.language === 'KH' ? priceInfo.labelKh : priceInfo.labelEn }}
                </span>
                <span class="text-xs font-bold text-slate-500 dark:text-slate-400">
                  MOQ: {{ product.moq }} {{ translateUnit(product.unit, ui.language) }}
                </span>
              </div>
              <div v-if="priceInfo.isPricePending" class="flex items-baseline gap-2.5">
                <span class="text-2xl font-black text-amber-700 dark:text-amber-300">{{ ui.tx('Wait for Update', 'រង់ចាំការធ្វើបច្ចុប្បន្នភាព') }}</span>
                <span class="text-xs font-bold text-slate-500 dark:text-slate-400">/ {{ translateUnit(product.unit, ui.language) }}</span>
              </div>
              <div v-else class="flex items-baseline gap-2.5">
                <span class="text-3xl font-black text-[#0B2A4A]">{{ formatUSD(priceInfo.activePrice) }}</span>
                <span class="text-xs font-bold text-slate-500">/ {{ translateUnit(product.unit, ui.language) }}</span>
                <span
                  v-if="priceInfo.isResellerPrice && priceInfo.listPrice > priceInfo.activePrice"
                  class="text-xs text-slate-400 line-through"
                >
                  {{ ui.tx('List', 'តម្លៃដើម') }} {{ formatUSD(priceInfo.listPrice) }}
                </span>
              </div>
              <p v-if="priceInfo.isPricePending" class="text-[11px] text-amber-800/90 dark:text-amber-200/90 leading-relaxed">
                {{
                  ui.tx(
                    'Official list pricing for this SKU is currently being prepared. Add to Quotation Cart or click Ask Product to receive immediate project pricing from PLANEC Sales.',
                    'តម្លៃផ្លូវការសម្រាប់ផលិតផលនេះកំពុងត្រូវបានរៀបចំ។ សូមបញ្ចូលក្នុងកន្ត្រកសម្រង់តម្លៃ ឬចុច សាកសួរផលិតផល ដើម្បីទទួលបានតម្លៃគម្រោងភ្លាមៗ។'
                  )
                }}
              </p>
              <p v-else-if="!auth.isReseller" class="text-[11px] text-slate-500">
                {{ ui.tx('Registered Re-sellers unlock exclusive B2B partner pricing across all SKUs.', 'ដៃគូ Re-seller ដែលបានចុះឈ្មោះនឹងទទួលបានតម្លៃពិសេសលើផលិតផលទាំងអស់។') }}
              </p>
            </div>

            <!-- Quantity & Add-to-Cart CTA (Shown ONLY in Shop mode when allowCart is enabled) -->
            <div v-if="commerce.allowCart" data-testid="product-detail-cart-controls" class="flex flex-wrap items-center gap-3">
              <div class="inline-flex items-center rounded-xl border border-slate-200 bg-white overflow-hidden">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  class="px-3.5 py-2.5 text-sm font-black text-slate-700 hover:bg-slate-100 cursor-pointer"
                  @click="qty = Math.max(product.moq, qty - product.moq)"
                >
                  −
                </button>
                <input
                  v-model.number="qty"
                  type="number"
                  :min="product.moq"
                  :step="product.moq"
                  aria-label="Quantity"
                  class="w-16 text-center text-sm font-extrabold border-0 focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Increase quantity"
                  class="px-3.5 py-2.5 text-sm font-black text-slate-700 hover:bg-slate-100 cursor-pointer"
                  @click="qty = qty + product.moq"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                class="flex-1 min-w-[200px] py-3 px-5 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-sm font-extrabold flex items-center justify-center gap-2 whitespace-nowrap shadow-[0_6px_18px_rgba(14,165,233,0.38)] transition cursor-pointer"
                @click="addToQuote($event)"
              >
                <ShoppingCart class="w-4 h-4 shrink-0" />
                <span>{{ ui.tx('Add to Quotation Cart', 'បញ្ចូលកន្ត្រកសម្រង់តម្លៃ') }}</span>
              </button>

              <button
                type="button"
                class="py-3 px-4 rounded-xl bg-[#0B2A4A] hover:bg-[#123c66] text-white text-xs font-extrabold whitespace-nowrap transition cursor-pointer"
                @click="buyNowQuote"
              >
                {{ ui.tx('Quick Quote', 'ស្នើសុំភ្លាមៗ') }}
              </button>

              <button
                type="button"
                data-testid="product-detail-ask-btn"
                class="py-3 px-4 rounded-xl border border-sky-300 bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer"
                @click="askModalOpen = true"
              >
                <MessageSquare class="w-3.5 h-3.5 shrink-0" />
                <span>{{ ui.tx('Ask Product', 'សាកសួរផលិតផល') }}</span>
              </button>
            </div>

            <!-- Product Inquiry / Information CTA (Shown when viewing informational Products or non-cart items) -->
            <div v-else data-testid="product-detail-inquiry-box" class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <p class="text-xs text-slate-600 leading-relaxed">
                {{
                  ui.tx(
                    'Need technical guidance, project compatibility advice, or official availability details for this product? Connect directly with our Phnom Penh engineering team.',
                    'ត្រូវការការណែនាំបច្ចេកទេស ការពិគ្រោះយោបល់លើគម្រោង ឬព័ត៌មានស្តុកផ្លូវការសម្រាប់ផលិតផលនេះ? សូមទាក់ទងក្រុមការងារវិស្វកម្ម PLANEC នៅភ្នំពេញ។'
                  )
                }}
              </p>
              <div class="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  data-testid="product-detail-ask-btn"
                  class="flex-1 min-w-[160px] py-2.5 px-4 rounded-xl bg-[#0B2A4A] hover:bg-[#133b66] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                  @click="askModalOpen = true"
                >
                  <Mail class="w-3.5 h-3.5" />
                  <span>{{ ui.tx('Ask About This Product', 'សាកសួរអំពីផលិតផលនេះ') }}</span>
                </button>
                <a
                  href="https://t.me/Vaakhimm"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="py-2.5 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition"
                >
                  <Send class="w-3.5 h-3.5" />
                  <span>{{ ui.tx('Telegram @Vaakhimm', 'ទាក់ទង @Vaakhimm') }}</span>
                </a>
              </div>
            </div>

            <!-- Technical Specs Table -->
            <div class="pt-3 border-t border-slate-100 space-y-2">
              <h2 class="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                {{ ui.tx('Technical Specifications', 'លក្ខណៈបច្ចេកទេស') }}
              </h2>
              <dl class="divide-y divide-slate-100 text-xs">
                <div class="py-2 flex justify-between gap-4">
                  <dt class="font-semibold text-slate-500">{{ ui.tx('Part Number', 'លេខកូដផលិតផល (SKU)') }}</dt>
                  <dd class="font-mono font-bold text-slate-900">{{ product.partNumber }}</dd>
                </div>
                <div class="py-2 flex justify-between gap-4">
                  <dt class="font-semibold text-slate-500">{{ ui.tx('Brand', 'ម៉ាកផលិតផល') }}</dt>
                  <dd class="font-bold text-slate-900">{{ product.brand }}</dd>
                </div>
                <div class="py-2 flex justify-between gap-4">
                  <dt class="font-semibold text-slate-500">{{ ui.tx('Category', 'ប្រភេទផលិតផល') }}</dt>
                  <dd class="font-bold text-slate-900">{{ translateCategory(product.category, ui.language) }}</dd>
                </div>
                <div v-if="product.subCategory" class="py-2 flex justify-between gap-4">
                  <dt class="font-semibold text-slate-500">{{ ui.tx('Sub-Category', 'ប្រភេទរង') }}</dt>
                  <dd class="font-bold text-slate-900">{{ translateSubcategory(product.subCategory, ui.language) }}</dd>
                </div>
                <div class="py-2 flex justify-between gap-4">
                  <dt class="font-semibold text-slate-500">{{ commerce.allowCart ? ui.tx('Unit / MOQ', 'ឯកតា / កុម្ម៉ង់អប្បបរមា') : ui.tx('Unit', 'ឯកតា') }}</dt>
                  <dd class="font-bold text-slate-900">
                    {{ translateUnit(product.unit, ui.language) }}
                    <template v-if="commerce.allowCart">
                      ({{ ui.tx('Min', 'អប្បបរមា') }} {{ product.moq }})
                    </template>
                  </dd>
                </div>
                <div v-for="(val, key) in visibleSpecs" :key="key" class="py-2 flex justify-between gap-4">
                  <dt class="font-semibold text-slate-500">{{ key }}</dt>
                  <dd class="font-bold text-slate-900 text-right">{{ val }}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>

      <!-- Related Products -->
      <section v-if="relatedProducts.length > 0" class="space-y-4">
        <h2 class="text-xl font-black text-[#0B2A4A]">
          {{ ui.tx('Related Hardware in This Category', 'ផលិតផលពាក់ព័ន្ធក្នុងប្រភេទដូចគ្នា') }}
        </h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <ProductCard v-for="rel in relatedProducts" :key="rel.partNumber" :product="rel" :mode="pageMode" />
        </div>
      </section>

      <ProductAskModal :is-open="askModalOpen" :product="product" @close="askModalOpen = false" />
    </template>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { Mail, MessageSquare, Send, ShoppingCart } from 'lucide-vue-next';
import ProductCard from '../components/ProductCard.vue';
import ProductAskModal from '../components/ProductAskModal.vue';
import ProductTechnicalDocumentsCard from '../components/ProductTechnicalDocumentsCard.vue';
import { useUiStore } from '../stores/ui.js';
import { useAuthStore } from '../stores/auth.js';
import { useCatalogStore } from '../stores/catalog.js';
import { useCartStore } from '../stores/cart.js';
import { getDisplayPriceInfo } from '../utils/pricing.js';
import { formatUSD, validateMOQ } from '../utils/quotation.js';
import { translateAvailability, translateCategory, translateSubcategory, translateUnit } from '../utils/i18n.js';
import { shouldShowCommerceUI } from '../utils/catalogSeparation.js';
import { flyProductToBasket } from '../utils/flyToCart.js';

const route = useRoute();
const ui = useUiStore();
const auth = useAuthStore();
const catalog = useCatalogStore();
const cart = useCartStore();

const pageMode = computed(() =>
  route.meta?.mode === 'catalog' || route.path.startsWith('/product/') ? 'catalog' : 'shop'
);

const product = computed(() => catalog.findByPartNumber(route.params.partNumber));
const qty = ref(1);
const askModalOpen = ref(false);

const visibleSpecs = computed(() => {
  const raw = product.value?.specs;
  if (!raw || typeof raw !== 'object') return {};
  return Object.fromEntries(
    Object.entries(raw).filter(([k, v]) => !/3d/i.test(String(k)) && !/webgl|3d/i.test(String(v)))
  );
});

const commerce = computed(() => shouldShowCommerceUI(product.value, pageMode.value));

const productCategoryObj = computed(() => {
  if (!product.value) return null;
  return catalog.categories.find((c) => c.name === product.value.category) || null;
});

watch(
  product,
  (p) => {
    if (p) {
      qty.value = p.moq || 1;
    }
  },
  { immediate: true }
);

const priceInfo = computed(() =>
  product.value
    ? getDisplayPriceInfo(product.value, auth.user, auth.isAuthenticated)
    : { activePrice: 0, listPrice: 0, isResellerPrice: false, labelEn: '', labelKh: '' }
);

const relatedProducts = computed(() => {
  if (!product.value) return [];
  const pool = pageMode.value === 'catalog' ? catalog.catalogProducts : catalog.shopProducts;
  return pool
    .filter((p) => p.category === product.value.category && p.partNumber !== product.value.partNumber)
    .slice(0, 4);
});

function addToQuote(event) {
  if (!product.value) return;
  const validQty = validateMOQ(qty.value, product.value.moq);
  qty.value = validQty;
  flyProductToBasket({
    sourceEl: event?.currentTarget || null,
    imageUrl: product.value?.image || '',
    label: product.value?.partNumber || '',
  });
  cart.addItem(product.value, validQty);
  ui.showToast(ui.tx(`Added ${validQty} × ${product.value.partNumber} to cart.`, `បានបន្ថែម ${validQty} × ${product.value.partNumber}។`));
}

function buyNowQuote(event) {
  addToQuote(event);
  ui.openCartDrawer();
}
</script>
