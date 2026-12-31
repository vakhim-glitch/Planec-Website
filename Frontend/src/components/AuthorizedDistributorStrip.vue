<template>
  <section
    :data-testid="isHomepage ? 'homepage-distributor-strip' : 'authorized-distributor-strip'"
    :class="[
      'official-distributor-strip w-full overflow-hidden',
      isHomepage ? 'max-w-7xl mx-auto' : 'py-6 sm:py-9 border-b border-slate-800/90',
    ]"
  >
    <!-- Header Row -->
    <div
      v-if="isHomepage"
      class="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 mb-2.5 sm:mb-4 px-2"
    >
      <p
        class="text-[10px] sm:text-xs uppercase tracking-[0.11em] sm:tracking-[0.12em] font-extrabold text-slate-500 dark:text-slate-300/90 text-center"
      >
        {{ ui.tx('Authorized Brands Distributed & Supported in Cambodia', 'ម៉ាកផលិតផលផ្លូវការដែលចែកចាយ និងគាំទ្រនៅកម្ពុជា') }}
      </p>

      <!-- Admin & Staff Inline Brand Management Controls -->
      <div
        v-if="canManageBrands"
        data-testid="authorized-brands-staff-controls"
        class="inline-flex items-center gap-1.5"
      >
        <button
          type="button"
          data-testid="toggle-edit-brands-btn"
          :aria-pressed="editMode ? 'true' : 'false'"
          class="px-2.5 py-1 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 transition cursor-pointer"
          :class="
            editMode
              ? 'border-sky-500 bg-sky-600 text-white shadow-xs'
              : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-sky-400 hover:text-sky-600'
          "
          @click="editMode = !editMode"
        >
          <Pencil class="w-3 h-3" />
          <span>{{ editMode ? ui.tx('Done Editing', 'បញ្ចប់ការកែ') : ui.tx('Edit Logos', 'កែឡូហ្គោ') }}</span>
        </button>

        <button
          type="button"
          data-testid="add-authorized-brand-btn"
          class="px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#0284c7] to-[#06b6d4] hover:from-[#0369a1] hover:to-[#0891b2] text-white text-[11px] font-extrabold inline-flex items-center gap-1 shadow-xs transition cursor-pointer"
          @click="openAddBrandModal"
        >
          <Plus class="w-3 h-3" />
          <span>{{ ui.tx('Add Brand', 'បន្ថែមម៉ាក') }}</span>
        </button>
      </div>
    </div>

    <h3
      v-else
      class="text-center text-white font-bold text-xs sm:text-lg tracking-wide mb-3 sm:mb-6"
    >
      {{ ui.tx('Authorized Distributor:', 'អ្នកចែកចាយផ្លូវការ៖') }}
    </h3>

    <!-- Slanted Brand Tiles Grid (Single-line compact on Mobile & Tablet, full-size single-line on Desktop) -->
    <div
      data-testid="distributor-grid"
      :style="
        !(editMode && canManageBrands && isHomepage)
          ? { gridTemplateColumns: `repeat(${Math.max(1, distributors.length)}, minmax(0, 1fr))` }
          : undefined
      "
      :class="[
        'grid py-1',
        editMode && canManageBrands && isHomepage
          ? 'grid-cols-4 lg:grid-cols-8 gap-1.5 sm:gap-3 md:gap-3.5 lg:gap-2 xl:gap-3 px-1.5 sm:px-3.5 md:px-4'
          : 'gap-[3px] sm:gap-1.5 md:gap-2 lg:gap-2 xl:gap-3 px-0.5 sm:px-1.5 md:px-2 lg:px-3.5',
      ]"
    >
      <div
        v-for="(brand, idx) in distributors"
        :key="brand.id"
        :data-testid="`distributor-item-${brand.id}`"
        class="relative group/tile min-w-0"
      >
        <button
          type="button"
          :aria-label="
            editMode && canManageBrands && isHomepage
              ? `${ui.tx('Edit Authorized Brand', 'កែម៉ាកផ្លូវការ')}: ${brand.name}`
              : `${ui.tx('Authorized Distributor', 'អ្នកចែកចាយផ្លូវការ')}: ${brand.name}`
          "
          :aria-pressed="activeBrandId === brand.id ? 'true' : 'false'"
          :title="brand.name"
          :class="[
            'distributor-tile group relative h-[24px] sm:h-[36px] md:h-[46px] lg:h-[66px] w-full bg-[#f5f5f5] rounded-[4px] sm:rounded-[6px] md:rounded-[8px] lg:rounded-[9px] border -skew-x-[7deg] sm:-skew-x-[11deg] md:-skew-x-[13deg] lg:-skew-x-[15deg] overflow-hidden flex items-center justify-center pl-[2px] pr-[4px] sm:pl-1 sm:pr-2 md:pl-1.5 md:pr-2.5 lg:pl-2 lg:pr-3 transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer',
            editMode && canManageBrands && isHomepage ? 'ring-2 ring-sky-400/80 border-sky-400' : '',
            isHomepage
              ? 'border-sky-100/95 ring-1 ring-slate-200/75 shadow-[0_2px_5px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.95)] lg:shadow-[0_4px_12px_rgba(15,23,42,0.10),inset_0_1px_0_rgba(255,255,255,0.95)] hover:shadow-[0_10px_24px_rgba(14,165,233,0.22)]'
              : 'border-white/95 shadow-[0_2px_5px_rgba(2,6,23,0.40),inset_0_1px_0_rgba(255,255,255,0.95)] lg:shadow-[0_4px_12px_rgba(2,6,23,0.45),inset_0_1px_0_rgba(255,255,255,0.95)] hover:shadow-[0_10px_24px_rgba(56,189,248,0.32)]',
          ]"
          @click="handleTileClick(brand)"
        >
          <!-- Glossy diagonal right-edge brand accent ribbon -->
          <span
            aria-hidden="true"
            :class="['absolute inset-y-0 right-0 w-[2px] sm:w-[3.5px] md:w-[4.5px] lg:w-[6px] z-20', brand.accentClass]"
          />
          <span
            aria-hidden="true"
            class="pointer-events-none absolute inset-y-0 right-[2px] sm:right-[3.5px] md:right-[4.5px] lg:right-[6px] w-[0.5px] sm:w-[1px] lg:w-[1.5px] bg-white/85 z-20"
          />
          <img
            v-if="brand.logo"
            :src="brand.logo"
            :alt="brand.name"
            :class="[
              'relative z-10 skew-x-[7deg] sm:skew-x-[11deg] md:skew-x-[13deg] lg:skew-x-[15deg] object-contain select-none pointer-events-none mix-blend-multiply transition-transform duration-200 max-h-[17px] sm:max-h-[26px] md:max-h-[34px] lg:max-h-[54px] max-w-[92%] lg:max-w-[90%] w-auto scale-[1.03] md:scale-[1.08] lg:scale-[1.15] group-hover:scale-[1.1] lg:group-hover:scale-[1.2]',
            ]"
          />
          <span
            v-else
            class="relative z-10 skew-x-[7deg] sm:skew-x-[11deg] md:skew-x-[13deg] lg:skew-x-[15deg] text-[7px] sm:text-[9px] md:text-[10px] lg:text-xs font-extrabold text-[#0B2A4A] truncate px-0.5"
          >
            {{ brand.name }}
          </span>
        </button>

        <!-- Admin & Staff Quick Edit Logo Button (top-left of tile, un-skewed) -->
        <button
          v-if="canManageBrands && isHomepage"
          type="button"
          :data-testid="`edit-brand-btn-${brand.id}`"
          :aria-label="`${ui.tx('Edit logo for', 'កែឡូហ្គោសម្រាប់')} ${brand.name}`"
          :title="`${ui.tx('Edit logo & brand details', 'កែឡូហ្គោ និងព័ត៌មានម៉ាក')} (${brand.name})`"
          class="absolute -top-1.5 -left-1 z-30 w-6 h-6 rounded-full bg-[#0B2A4A] hover:bg-sky-600 text-white shadow-md border border-white/80 flex items-center justify-center transition-opacity cursor-pointer"
          :class="editMode ? 'opacity-100' : 'opacity-0 group-hover/tile:opacity-100 focus:opacity-100'"
          @click.stop="openEditBrandModal(brand)"
        >
          <Pencil class="w-3 h-3" />
        </button>

        <!-- Reorder arrows when Edit Mode is ON -->
        <div
          v-if="canManageBrands && isHomepage && editMode"
          class="absolute -bottom-2 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-0.5 rounded-full bg-[#0B2A4A] text-white px-1 py-0.5 shadow-md border border-white/70"
        >
          <button
            type="button"
            :disabled="idx === 0"
            :aria-label="`Move ${brand.name} left`"
            class="p-0.5 hover:text-cyan-300 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
            @click.stop="catalog.reorderAuthorizedBrand(brand.id, 'left')"
          >
            <ChevronLeft class="w-3 h-3" />
          </button>
          <button
            type="button"
            :disabled="idx === distributors.length - 1"
            :aria-label="`Move ${brand.name} right`"
            class="p-0.5 hover:text-cyan-300 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
            @click.stop="catalog.reorderAuthorizedBrand(brand.id, 'right')"
          >
            <ChevronRight class="w-3 h-3" />
          </button>
        </div>
      </div>

      <!-- Dashed "+ Add Brand" Slanted Tile in Edit Mode -->
      <button
        v-if="canManageBrands && isHomepage && editMode"
        type="button"
        data-testid="add-brand-grid-tile"
        class="h-[36px] sm:h-[60px] md:h-[68px] lg:h-[66px] w-full rounded-[6px] sm:rounded-[9px] border-2 border-dashed border-sky-400/80 bg-sky-50/70 dark:bg-sky-950/40 hover:bg-sky-100/80 dark:hover:bg-sky-900/50 -skew-x-[10deg] sm:-skew-x-[14deg] md:-skew-x-[15deg] flex items-center justify-center transition cursor-pointer"
        @click="openAddBrandModal"
      >
        <span class="skew-x-[10deg] sm:skew-x-[14deg] md:skew-x-[15deg] inline-flex items-center gap-1 text-[10px] sm:text-xs font-extrabold text-sky-700 dark:text-sky-300">
          <Plus class="w-3.5 h-3.5" />
          <span>{{ ui.tx('Add Brand', 'បន្ថែម') }}</span>
        </span>
      </button>
    </div>

    <!-- Staff / Admin Brand Editor Modal -->
    <AuthorizedBrandModal
      v-if="canManageBrands && isHomepage"
      :is-open="modalOpen"
      :brand="editingBrand"
      @close="modalOpen = false"
      @save="handleSaveBrand"
      @delete="handleDeleteBrand"
    />
  </section>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ChevronLeft, ChevronRight, Pencil, Plus } from 'lucide-vue-next';
import AuthorizedBrandModal from './AuthorizedBrandModal.vue';
import { useAuthStore } from '../stores/auth.js';
import { useCatalogStore } from '../stores/catalog.js';
import { useUiStore } from '../stores/ui.js';

const props = defineProps({
  variant: { type: String, default: 'footer' },
  activeBrandId: { type: String, default: '' },
});

const emit = defineEmits(['select']);
const router = useRouter();
const auth = useAuthStore();
const catalog = useCatalogStore();
const ui = useUiStore();

const isHomepage = computed(() => props.variant === 'homepage');
const canManageBrands = computed(() => auth.isStaff);
const distributors = computed(() => catalog.authorizedBrands);

const editMode = ref(false);
const modalOpen = ref(false);
const editingBrand = ref(null);

function handleTileClick(brand) {
  if (editMode.value && canManageBrands.value && isHomepage.value) {
    openEditBrandModal(brand);
    return;
  }
  emit('select', brand);
  router.push(brand.path);
}

function openAddBrandModal() {
  editingBrand.value = null;
  modalOpen.value = true;
}

function openEditBrandModal(brand) {
  editingBrand.value = { ...brand };
  modalOpen.value = true;
}

function handleSaveBrand(payload) {
  const res = catalog.saveAuthorizedBrand(payload);
  if (!res.ok) {
    ui.showToast(res.error || 'Could not save authorized brand.');
    return;
  }
  modalOpen.value = false;
  ui.showToast(
    editingBrand.value?.id
      ? ui.tx(`Updated "${res.saved.name}" brand logo.`, `បានកែប្រែឡូហ្គោ "${res.saved.name}" រួចរាល់។`)
      : ui.tx(`Added "${res.saved.name}" to Authorized Brands.`, `បានបន្ថែម "${res.saved.name}" ទៅម៉ាកផ្លូវការរួចរាល់។`)
  );
}

function handleDeleteBrand(id) {
  const target = distributors.value.find((b) => String(b.id) === String(id));
  catalog.deleteAuthorizedBrand(id);
  modalOpen.value = false;
  ui.showToast(
    ui.tx(
      `Removed "${target?.name || 'Brand'}" from Authorized Brands.`,
      `បានលុប "${target?.name || 'ម៉ាក'}" ចេញពីម៉ាកផ្លូវការ។`
    )
  );
}
</script>
