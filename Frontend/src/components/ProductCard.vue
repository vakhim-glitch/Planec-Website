<template>
  <article
    :data-testid="`product-card-${mode}`"
    class="group rounded-2xl border flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5"
    :class="
      ui.darkMode
        ? 'bg-[#0B1C31] border-slate-700/75 hover:border-cyan-400/70 shadow-sm'
        : 'bg-white border-slate-200 hover:border-sky-400 shadow-xs hover:shadow-md'
    "
  >
    <!-- Top Studio Image Area -->
    <div
      class="relative h-48 px-6 pt-4 pb-3 flex items-center justify-center overflow-hidden"
      :class="ui.darkMode ? 'bg-[#0B1C31]' : 'bg-slate-50'"
    >
      <!-- Centered Crisp White Product Photo Frame -->
      <RouterLink
        :to="detailPath"
        class="product-studio-stage w-full h-full rounded-xl overflow-hidden flex items-center justify-center p-2 border"
        :class="ui.darkMode ? 'border-slate-700/40' : 'border-slate-200/80'"
      >
        <img
          v-if="!imgFailed && product.image"
          :src="product.image"
          :alt="product.description"
          loading="lazy"
          referrerpolicy="no-referrer"
          class="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-300"
          @error="imgFailed = true"
        />
        <div
          v-else
          class="w-full h-full flex flex-col items-center justify-center gap-1.5 text-slate-400 bg-slate-50 rounded-lg"
        >
          <Package class="w-8 h-8 text-slate-300" />
          <span class="font-mono text-[10px] font-bold text-slate-500">{{ product.partNumber }}</span>
        </div>
      </RouterLink>

      <!-- Top-Left Brand Tag -->
      <span
        class="absolute top-2.5 left-3 px-2.5 py-0.5 rounded-md bg-[#09182C]/95 border border-slate-700/80 text-white text-[11px] font-extrabold tracking-wide shadow-xs"
      >
        {{ product.brand }}
      </span>

      <!-- Bottom-Left Stock Availability Tag -->
      <span
        :class="[
          'absolute bottom-2.5 left-3 px-2 py-0.5 rounded-md text-[10px] font-extrabold shadow-xs',
          priceInfo.isPricePending
            ? 'bg-amber-500/95 text-slate-950'
            : product.inStock
              ? 'bg-emerald-500/95 text-white'
              : 'bg-sky-500/95 text-white',
        ]"
      >
        {{
          priceInfo.isPricePending
            ? ui.tx('Wait for Update', 'រង់ចាំតម្លៃ')
            : translateAvailability(product.availability, ui.language)
        }}
      </span>
    </div>

    <!-- Card Body -->
    <div
      class="p-4 flex-1 flex flex-col justify-between gap-4 border-t"
      :class="ui.darkMode ? 'border-slate-700/60' : 'border-slate-100'"
    >
      <!-- SKU & Description -->
      <div>
        <RouterLink
          :to="detailPath"
          class="inline-block font-mono text-xs font-extrabold tracking-tight hover:underline"
          :class="ui.darkMode ? 'text-white' : 'text-[#0B2A4A]'"
        >
          {{ product.partNumber }}
        </RouterLink>

        <RouterLink :to="detailPath" class="block mt-1">
          <h3
            class="text-[13px] font-bold leading-snug line-clamp-2 min-h-[2.35rem] transition-colors"
            :class="
              ui.darkMode
                ? 'text-slate-100 group-hover:text-cyan-300'
                : 'text-slate-900 group-hover:text-[#0074C8]'
            "
          >
            {{ product.description }}
          </h3>
        </RouterLink>

        <div
          v-if="!commerce.showPrice && !commerce.allowCart"
          class="mt-2 flex flex-wrap items-center gap-1.5"
        >
          <span
            class="px-2 py-0.5 rounded-md text-[10px] font-semibold"
            :class="ui.darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'"
          >
            {{ translateCategory(product.category, ui.language) }}
          </span>
          <span
            v-if="product.subCategory"
            class="px-2 py-0.5 rounded-md text-[10px] font-semibold"
            :class="ui.darkMode ? 'bg-sky-950/60 text-sky-300' : 'bg-sky-50 text-sky-700'"
          >
            {{ translateSubcategory(product.subCategory, ui.language) }}
          </span>
        </div>
      </div>

      <!-- CATALOG / INFO-ONLY FOOTER (No Price, No Add to Cart) -->
      <div v-if="!commerce.showPrice && !commerce.allowCart" class="pt-3 border-t flex items-center justify-between gap-2" :class="ui.darkMode ? 'border-slate-700/60' : 'border-slate-100'">
        <span class="text-[11px] font-semibold" :class="ui.darkMode ? 'text-slate-400' : 'text-slate-500'">
          {{ ui.tx('Technical Specs & PDF', 'លក្ខណៈបច្ចេកទេស & PDF') }}
        </span>
        <RouterLink
          :to="detailPath"
          class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-extrabold transition whitespace-nowrap"
          :class="
            ui.darkMode
              ? 'bg-sky-500/20 border border-sky-400/40 hover:bg-sky-500 text-sky-200 hover:text-[#061529]'
              : 'bg-[#0B2A4A] hover:bg-[#133b66] text-white'
          "
        >
          <span>{{ ui.tx('View Details', 'មើលលម្អិត') }}</span>
          <ArrowRight class="w-3.5 h-3.5" />
        </RouterLink>
      </div>

      <!-- SHOP COMMERCE FOOTER (Pricing + Stepper & Add to Cart) -->
      <div v-else class="space-y-3">
        <!-- Pricing Row -->
        <div v-if="commerce.showPrice" class="flex items-end justify-between gap-2">
          <div class="min-w-0">
            <div
              class="text-[11px] font-extrabold"
              :class="
                priceInfo.isPricePending
                  ? ui.darkMode
                    ? 'text-amber-300'
                    : 'text-amber-700'
                  : priceInfo.isResellerPrice
                    ? ui.darkMode
                      ? 'text-emerald-400'
                      : 'text-emerald-700'
                    : ui.darkMode
                      ? 'text-slate-400'
                      : 'text-slate-500'
              "
            >
              {{ ui.language === 'KH' ? priceInfo.labelKh : priceInfo.labelEn }}
            </div>
            <div class="flex items-baseline gap-2 flex-wrap mt-0.5">
              <span
                v-if="priceInfo.isPricePending"
                class="text-base font-black tracking-tight leading-none"
                :class="ui.darkMode ? 'text-amber-300' : 'text-amber-700'"
              >
                {{ ui.tx('Wait for Update', 'រង់ចាំការធ្វើបច្ចុប្បន្នភាព') }}
              </span>
              <span
                v-else
                class="text-xl font-black font-mono tabular-nums leading-none"
                :class="ui.darkMode ? 'text-white' : 'text-[#0B2A4A]'"
              >
                {{ formatUSD(priceInfo.activePrice) }}
              </span>
              <span
                v-if="!priceInfo.isPricePending && priceInfo.isResellerPrice && priceInfo.listPrice > priceInfo.activePrice"
                class="text-xs font-mono tabular-nums line-through"
                :class="ui.darkMode ? 'text-slate-400' : 'text-slate-400'"
              >
                {{ formatUSD(priceInfo.listPrice) }}
              </span>
            </div>
          </div>

          <div class="text-right shrink-0">
            <div
              v-if="priceInfo.isResellerPrice && priceInfo.discountPct > 0"
              class="text-xs font-extrabold font-mono tabular-nums"
              :class="ui.darkMode ? 'text-emerald-400' : 'text-emerald-700'"
            >
              -{{ priceInfo.discountPct }}%
            </div>
            <div
              v-else-if="product.moq > 1"
              class="text-[10px] font-bold font-mono"
              :class="ui.darkMode ? 'text-cyan-300' : 'text-sky-700'"
            >
              {{ ui.tx('MOQ', 'អប្បបរមា') }} {{ product.moq }}
            </div>
            <div class="text-[11px]" :class="ui.darkMode ? 'text-slate-400' : 'text-slate-500'">
              {{ ui.tx('per', 'ក្នុង ១') }} {{ translateUnit(product.unit, ui.language).toLowerCase() }}
            </div>
          </div>
        </div>

        <div
          v-else
          class="text-xs font-bold"
          :class="ui.darkMode ? 'text-sky-300' : 'text-[#0B2A4A]'"
        >
          {{ ui.tx('Price on Request', 'សាកសួរតម្លៃតាមគម្រោង') }}
        </div>

        <!-- Inline Quantity Stepper + Electric Cyan-Blue Add to Cart Button -->
        <div v-if="commerce.allowCart" class="flex items-center gap-2.5">
          <div
            class="inline-flex items-center h-10 rounded-xl border shrink-0 overflow-hidden"
            :class="
              ui.darkMode
                ? 'bg-[#071425] border-slate-700 text-white'
                : 'bg-slate-50 border-slate-300 text-slate-900'
            "
          >
            <button
              type="button"
              :aria-label="`Decrease quantity for ${product.partNumber}`"
              :disabled="qty <= minQty"
              class="w-8 h-full flex items-center justify-center text-sm font-black transition cursor-pointer disabled:opacity-35"
              :class="ui.darkMode ? 'hover:bg-slate-800' : 'hover:bg-slate-200/70'"
              @click="decrementQty"
            >
              −
            </button>
            <span class="w-8 text-center text-xs font-extrabold font-mono tabular-nums select-none">
              {{ qty }}
            </span>
            <button
              type="button"
              :aria-label="`Increase quantity for ${product.partNumber}`"
              class="w-8 h-full flex items-center justify-center text-sm font-black transition cursor-pointer"
              :class="ui.darkMode ? 'hover:bg-slate-800' : 'hover:bg-slate-200/70'"
              @click="incrementQty"
            >
              +
            </button>
          </div>

          <button
            type="button"
            class="flex-1 h-10 px-3 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] active:scale-[0.99] text-white text-xs font-black inline-flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap shadow-[0_4px_14px_rgba(14,165,233,0.35)]"
            @click="addToCart($event)"
          >
            <ShoppingCart class="w-4 h-4 shrink-0" />
            <span>{{ priceInfo.isPricePending ? ui.tx('Request Quote', 'ស្នើសុំតម្លៃ') : ui.tx('Add to Cart', 'បញ្ចូលកន្ត្រក') }}</span>
          </button>
        </div>

        <RouterLink
          v-else
          :to="detailPath"
          class="w-full h-10 px-4 rounded-xl bg-[#0B2A4A] hover:bg-[#133b66] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition"
        >
          <span>{{ ui.tx('View Product Details', 'មើលព័ត៌មានលម្អិត') }}</span>
          <ArrowRight class="w-3.5 h-3.5" />
        </RouterLink>
      </div>
    </div>
  </article>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import { ArrowRight, Package, ShoppingCart } from 'lucide-vue-next';
import { useUiStore } from '../stores/ui.js';
import { useAuthStore } from '../stores/auth.js';
import { useCartStore } from '../stores/cart.js';
import { getDisplayPriceInfo } from '../utils/pricing.js';
import { formatUSD } from '../utils/quotation.js';
import { translateAvailability, translateCategory, translateSubcategory, translateUnit } from '../utils/i18n.js';
import { getProductDetailPath, shouldShowCommerceUI } from '../utils/catalogSeparation.js';
import { flyProductToBasket } from '../utils/flyToCart.js';

const props = defineProps({
  product: { type: Object, required: true },
  mode: { type: String, default: 'shop' }, // 'shop' | 'catalog'
});

const ui = useUiStore();
const auth = useAuthStore();
const cart = useCartStore();

const imgFailed = ref(false);
const minQty = computed(() => Math.max(1, Number(props.product?.moq) || 1));
const qty = ref(minQty.value);

watch(
  () => props.product?.partNumber,
  () => {
    imgFailed.value = false;
    qty.value = minQty.value;
  }
);

const commerce = computed(() => shouldShowCommerceUI(props.product, props.mode));
const detailPath = computed(() => getProductDetailPath(props.product, props.mode));

const priceInfo = computed(() =>
  getDisplayPriceInfo(props.product, auth.user, auth.isAuthenticated)
);

function decrementQty() {
  qty.value = Math.max(minQty.value, qty.value - minQty.value);
}

function incrementQty() {
  qty.value = qty.value + minQty.value;
}

function addToCart(event) {
  flyProductToBasket({
    sourceEl: event?.currentTarget || null,
    imageUrl: !imgFailed.value ? props.product?.image || '' : '',
    label: props.product?.partNumber || '',
  });
  cart.addItem(props.product, qty.value);
  ui.showToast(
    ui.tx(
      `Added ${qty.value} × ${props.product.partNumber} to quotation cart.`,
      `បានបន្ថែម ${qty.value} × ${props.product.partNumber} ទៅក្នុងកន្ត្រកសម្រង់តម្លៃ។`
    )
  );
}
</script>
