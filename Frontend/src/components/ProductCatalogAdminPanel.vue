<template>
  <section data-testid="admin-products-showcase-panel" class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="text-lg font-extrabold text-slate-900">
          {{ ui.tx('Products Showcase Management', 'ការគ្រប់គ្រងទំព័រផលិតផល (Products Showcase)') }}
          ({{ catalog.catalogProducts.length }} {{ ui.tx('Items', 'ម៉ូដែល') }})
        </h2>
        <p class="text-xs text-slate-500">
          {{
            ui.tx(
              'Manage informational products displayed under /products (photos, technical details & PDFs) without requiring prices or Add to Cart.',
              'គ្រប់គ្រងផលិតផលបង្ហាញព័ត៌មានលើ /products (រូបភាព លក្ខណៈបច្ចេកទេស និង PDF) ដោយមិនចាំបាច់បង្ហាញតម្លៃ ឬប៊ូតុងកន្ត្រក។'
            )
          }}
        </p>
      </div>
      <button
        type="button"
        class="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:to-[#0891b2] text-white text-xs font-extrabold cursor-pointer shadow-sm"
        @click="$emit('create')"
      >
        {{ ui.tx('+ Add Product (Info Only)', '+ បន្ថែមផលិតផល (ព័ត៌មាន)') }}
      </button>
    </div>

    <!-- Search & Filter Bar -->
    <div class="admin-surface-card p-3.5 rounded-2xl bg-white border border-slate-200 flex flex-wrap items-center gap-2.5">
      <input
        v-model="search"
        type="search"
        :placeholder="ui.tx('Search SKU, product name, or brand...', 'ស្វែងរក SKU ឈ្មោះផលិតផល ឬម៉ាក...')"
        aria-label="Search showcase products"
        class="flex-1 min-w-[200px] px-3.5 py-2 text-xs rounded-xl border border-slate-200"
        @input="page = 1"
      />
      <select
        v-model="channelFilter"
        aria-label="Filter by channel"
        class="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-bold text-slate-700"
        @change="page = 1"
      >
        <option value="all">{{ ui.tx('All Showcase Products', 'ផលិតផលបង្ហាញទាំងអស់') }}</option>
        <option value="products_only">{{ ui.tx('Products Only (Hidden from Shop)', 'តែក្នុង Products (មិនបង្ហាញក្នុង Shop)') }}</option>
        <option value="also_shop">{{ ui.tx('Also Listed in Shop', 'ក៏មានក្នុង Shop ដែរ') }}</option>
      </select>
      <select
        v-model="categoryFilter"
        aria-label="Filter showcase by category"
        class="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-bold text-slate-700 max-w-[220px]"
        @change="page = 1"
      >
        <option value="All">{{ ui.tx('All Categories', 'ប្រភេទទាំងអស់') }}</option>
        <option v-for="c in catalog.categories" :key="c.name" :value="c.name">
          {{ translateCategory(c.name, ui.language) }} ({{ c.count }})
        </option>
      </select>
      <span class="text-[11px] font-bold text-slate-500 ml-auto">
        {{ ui.tx(`Showing ${pagedItems.length} of ${filteredItems.length}`, `បង្ហាញ ${pagedItems.length} នៃ ${filteredItems.length}`) }}
      </span>
    </div>

    <!-- Products Showcase Table -->
    <div class="admin-surface-card rounded-2xl bg-white border border-slate-200 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="admin-data-table w-full text-left border-collapse text-xs">
          <thead>
            <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase text-slate-600">
              <th class="px-4 py-3 w-[76px]">{{ ui.tx('Photo', 'រូបភាព') }}</th>
              <th class="px-4 py-3">{{ ui.tx('Part Number', 'លេខកូដ') }}</th>
              <th class="px-4 py-3">{{ ui.tx('Product Details', 'ព័ត៌មានផលិតផល') }}</th>
              <th class="px-4 py-3">{{ ui.tx('Availability', 'ស្ថានភាព') }}</th>
              <th class="px-4 py-3">{{ ui.tx('Shop Listing', 'ការដាក់លក់ក្នុងហាង') }}</th>
              <th class="px-4 py-3 text-right">{{ ui.tx('Actions', 'សកម្មភាព') }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200">
            <tr v-for="p in pagedItems" :key="p.partNumber" class="hover:bg-slate-50/70">
              <td class="px-4 py-2.5">
                <button
                  type="button"
                  :aria-label="`Upload image for ${p.partNumber}`"
                  class="group relative w-12 h-12 rounded-xl bg-white border border-slate-200 p-1 flex items-center justify-center overflow-hidden hover:border-sky-400 transition cursor-pointer"
                  @click="$emit('quick-image', p)"
                >
                  <img :src="p.image" :alt="p.partNumber" class="max-w-full max-h-full object-contain" />
                  <span class="absolute inset-0 bg-[#0B2A4A]/70 text-white opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                    <Camera class="w-4 h-4" />
                  </span>
                </button>
              </td>
              <td class="px-4 py-3 font-mono font-bold text-[#0B2A4A]">
                <RouterLink :to="`/product/${encodeURIComponent(p.partNumber)}`" class="hover:underline">
                  {{ p.partNumber }}
                </RouterLink>
              </td>
              <td class="px-4 py-3 max-w-sm">
                <div class="font-bold line-clamp-1 text-slate-900">{{ p.description }}</div>
                <div class="text-[11px] text-slate-500">{{ p.brand }} · {{ translateCategory(p.category, ui.language) }}</div>
              </td>
              <td class="px-4 py-3">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                  {{ translateAvailability(p.availability, ui.language) }}
                </span>
              </td>
              <td class="px-4 py-3">
                <button
                  type="button"
                  class="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer"
                  :class="
                    p.showInShop
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-sky-50 hover:border-sky-300 hover:text-sky-800'
                  "
                  @click="toggleShopListing(p)"
                >
                  {{ p.showInShop ? ui.tx('Listed in Shop ✓', 'មានក្នុងហាង ✓') : ui.tx('Products Only · + Add to Shop', 'តែក្នុង Products · + ដាក់ចូលហាង') }}
                </button>
              </td>
              <td class="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                <button
                  type="button"
                  class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                  @click="$emit('edit', p)"
                >
                  {{ ui.tx('Edit', 'កែ') }}
                </button>
                <button
                  type="button"
                  class="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 font-bold cursor-pointer"
                  @click="hideFromProducts(p)"
                >
                  {{ ui.tx('Hide', 'លាក់') }}
                </button>
                <button
                  type="button"
                  class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold cursor-pointer"
                  @click="$emit('delete', p)"
                >
                  {{ ui.tx('Delete', 'លុប') }}
                </button>
              </td>
            </tr>
            <tr v-if="pagedItems.length === 0">
              <td colspan="6" class="px-4 py-10 text-center text-slate-500">
                {{ ui.tx('No showcase products match your filters.', 'មិនមានផលិតផលត្រូវនឹងការច្រោះទេ។') }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="px-4 py-3 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span class="text-slate-600 font-semibold">
          {{ ui.tx(`Page ${page} of ${totalPages}`, `ទំព័រ ${page} នៃ ${totalPages}`) }}
        </span>
        <div class="flex items-center gap-1.5">
          <button
            type="button"
            :disabled="page <= 1"
            class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
            @click="page = Math.max(1, page - 1)"
          >
            &lsaquo; {{ ui.tx('Previous', 'មុន') }}
          </button>
          <button
            type="button"
            :disabled="page >= totalPages"
            class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
            @click="page = Math.min(totalPages, page + 1)"
          >
            {{ ui.tx('Next', 'បន្ទាប់') }} &rsaquo;
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { Camera } from 'lucide-vue-next';
import { useCatalogStore } from '../stores/catalog.js';
import { useUiStore } from '../stores/ui.js';
import { translateAvailability, translateCategory } from '../utils/i18n.js';

defineEmits(['create', 'edit', 'delete', 'quick-image']);

const catalog = useCatalogStore();
const ui = useUiStore();

const search = ref('');
const categoryFilter = ref('All');
const channelFilter = ref('all');
const page = ref(1);
const PAGE_SIZE = 20;

const filteredItems = computed(() => {
  const q = search.value.trim().toLowerCase();
  return catalog.catalogProducts.filter((p) => {
    if (categoryFilter.value !== 'All' && p.category !== categoryFilter.value) return false;
    if (channelFilter.value === 'products_only' && p.showInShop) return false;
    if (channelFilter.value === 'also_shop' && !p.showInShop) return false;
    if (!q) return true;
    return (
      String(p.partNumber || '').toLowerCase().includes(q) ||
      String(p.description || '').toLowerCase().includes(q) ||
      String(p.brand || '').toLowerCase().includes(q)
    );
  });
});

const totalPages = computed(() => Math.max(1, Math.ceil(filteredItems.value.length / PAGE_SIZE)));
const pagedItems = computed(() => {
  const safe = Math.min(page.value, totalPages.value);
  const start = (safe - 1) * PAGE_SIZE;
  return filteredItems.value.slice(start, start + PAGE_SIZE);
});

async function toggleShopListing(p) {
  const nextShop = !p.showInShop;
  await catalog.setProductChannels(p.id || p.partNumber, {
    showInShop: nextShop,
    showPrice: nextShop ? true : p.showPrice,
    allowCart: nextShop ? true : p.allowCart,
  });
  ui.showToast(
    nextShop
      ? ui.tx(`Added ${p.partNumber} to Shop storefront.`, `បានដាក់ ${p.partNumber} ចូលក្នុងហាងទំនិញ។`)
      : ui.tx(`Removed ${p.partNumber} from Shop (kept in Products).`, `បានដក ${p.partNumber} ចេញពីហាង (រក្សាទុកក្នុង Products)។`)
  );
}

async function hideFromProducts(p) {
  await catalog.setProductChannels(p.id || p.partNumber, { showInProducts: false });
  ui.showToast(ui.tx(`Hidden ${p.partNumber} from Products showcase.`, `បានលាក់ ${p.partNumber} ពីទំព័រ Products។`));
}
</script>
