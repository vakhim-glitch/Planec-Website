<template>
  <div class="min-h-screen bg-slate-50 dark:bg-[#020E22] text-slate-900 dark:text-slate-100">
    <!-- ADMIN PREVIEW BANNER (When Admin previews an unpublished draft via ?preview=1) -->
    <div
      v-if="project && isPreviewMode"
      data-testid="admin-preview-banner"
      class="bg-gradient-to-r from-[#0284c7] to-[#06b6d4] text-white px-4 py-2.5 border-b border-cyan-400/40"
    >
      <div class="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs font-extrabold">
        <div class="flex items-center gap-2">
          <Eye class="w-4 h-4 shrink-0" />
          <span>
            {{
              ui.tx(
                'ADMIN PREVIEW MODE — This project is currently a DRAFT and is hidden from public visitors.',
                'របៀបមើលជាមុនសម្រាប់អ្នកគ្រប់គ្រង — គម្រោងនេះជាសេចក្តីព្រាង និងត្រូវបានលាក់ពីភ្ញៀវទូទៅ។'
              )
            }}
          </span>
        </div>
        <RouterLink
          to="/admin"
          class="px-3 py-1 rounded-lg bg-[#03142F] text-white hover:bg-[#08244f] transition"
        >
          {{ ui.tx('Back to Admin Editor', 'ត្រឡប់ទៅផ្ទាំងគ្រប់គ្រង') }}
        </RouterLink>
      </div>
    </div>

    <!-- NOT FOUND / UNPUBLISHED GUARD -->
    <div
      v-if="!canView"
      class="max-w-2xl mx-auto px-4 py-24 text-center space-y-4"
    >
      <div
        class="w-14 h-14 rounded-2xl bg-[#03142F] border border-[#16D9F5]/35 flex items-center justify-center mx-auto text-[#16D9F5]"
      >
        <ShieldAlert class="w-7 h-7" />
      </div>
      <h1 class="text-2xl font-black text-[#03142F] dark:text-white">
        {{ ui.tx('Solution Project Unavailable', 'មិនមានគម្រោងដំណោះស្រាយនេះទេ') }}
      </h1>
      <p class="text-sm text-slate-600 dark:text-slate-300">
        {{
          ui.tx(
            'This solution project either does not exist or is currently saved as an internal draft.',
            'គម្រោងដំណោះស្រាយនេះមិនមាន ឬកំពុងត្រូវបានរក្សាទុកជាសេចក្តីព្រាងផ្ទៃក្នុង។'
          )
        }}
      </p>
      <RouterLink
        to="/solutions"
        class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-xs font-black"
      >
        <ArrowLeft class="w-4 h-4" />
        <span>{{ ui.tx('Return to Solutions Showcase', 'ត្រឡប់ទៅទំព័រដំណោះស្រាយ') }}</span>
      </RouterLink>
    </div>

    <!-- MAIN PROJECT DETAIL CONTENT (ALL 9 SECTIONS) -->
    <template v-else>
      <!-- SECTION 1: PROJECT HERO -->
      <section class="planec-hero-surface">
        <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <!-- Breadcrumb -->
          <nav aria-label="Breadcrumb" class="mb-6 flex flex-wrap items-center gap-2 text-xs planec-surface-muted">
            <RouterLink to="/solutions" class="hover:text-[#0284c7] dark:hover:text-[#16D9F5] font-semibold inline-flex items-center gap-1 transition">
              <ArrowLeft class="w-3.5 h-3.5" />
              <span>{{ ui.tx('Solutions Showcase', 'ដំណោះស្រាយគម្រោង') }}</span>
            </RouterLink>
            <span>/</span>
            <RouterLink
              :to="`/solutions?category=${encodeURIComponent(project.categorySlug)}`"
              class="hover:text-[#0284c7] dark:hover:text-[#16D9F5] font-semibold transition"
            >
              {{ translatedProject.categoryName }}
            </RouterLink>
            <span>/</span>
            <span class="planec-surface-title font-bold truncate max-w-xs sm:max-w-md">{{ translatedProject.title }}</span>
          </nav>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div class="lg:col-span-7 space-y-4">
              <div class="flex flex-wrap items-center gap-2.5 text-xs font-extrabold uppercase tracking-wider">
                <span class="planec-surface-eyebrow">{{ translatedProject.categoryName }}</span>
                <span class="planec-surface-muted">·</span>
                <span
                  v-if="project.status === 'demo'"
                  class="px-2.5 py-0.5 rounded bg-sky-500/15 border border-sky-400/45 text-sky-700 dark:text-[#16D9F5] text-[11px]"
                >
                  {{ ui.tx('Demo / Sample Showcase', 'គំរូ / តាំងបង្ហាញបច្ចេកវិទ្យា') }}
                </span>
                <span
                  v-else-if="project.status === 'draft'"
                  class="px-2.5 py-0.5 rounded bg-sky-500/20 border border-cyan-400/50 text-sky-800 dark:text-cyan-200 text-[11px]"
                >
                  {{ ui.tx('Draft Preview', 'មើលជាមុនសេចក្តីព្រាង') }}
                </span>
                <span
                  v-else
                  class="px-2.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-[11px]"
                >
                  {{ ui.tx('Verified PLANEC Solution', 'ដំណោះស្រាយផ្លូវការ PLANEC') }}
                </span>
              </div>

              <h1 class="text-2xl sm:text-4xl font-black tracking-tight planec-surface-title leading-tight">
                {{ translatedProject.title }}
              </h1>

              <p class="text-sm sm:text-base planec-surface-body leading-relaxed max-w-2xl">
                {{ translatedProject.shortDescription }}
              </p>

              <!-- Brand & Technology Metadata -->
              <div class="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs planec-surface-body">
                <span v-if="project.brandName">
                  <strong class="planec-surface-title">{{ ui.tx('Verified Brands:', 'ម៉ាកផលិតផល៖') }}</strong> {{ project.brandName }}
                </span>
                <span v-if="(project.technologyTags || []).length > 0">
                  <strong class="planec-surface-title">{{ ui.tx('Technologies:', 'បច្ចេកវិទ្យា៖') }}</strong> {{ project.technologyTags.join(' · ') }}
                </span>
              </div>

              <!-- Quick Section Jump Links -->
              <div class="pt-3 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-xs font-black shadow-[0_6px_20px_rgba(14,165,233,0.4)] cursor-pointer transition"
                  @click="consultModalOpen = true"
                >
                  <span>{{ ui.tx('Request a Quotation', 'ស្នើសុំសម្រង់តម្លៃ') }}</span>
                </button>
                <a
                  v-if="(project.videos || []).length > 0"
                  href="#project-videos"
                  class="planec-secondary-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold"
                >
                  <PlayCircle class="w-4 h-4 text-sky-600 dark:text-[#16D9F5]" />
                  <span>{{ ui.tx(`Watch Demo (${project.videos.length})`, `មើលវីដេអូ (${project.videos.length})`) }}</span>
                </a>
                <a
                  v-if="(project.documents || []).length > 0"
                  href="#project-documents"
                  class="planec-secondary-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold"
                >
                  <FileText class="w-4 h-4 text-sky-600 dark:text-[#16D9F5]" />
                  <span>{{ ui.tx(`Documentation (${project.documents.length})`, `ឯកសារបច្ចេកទេស (${project.documents.length})`) }}</span>
                </a>
              </div>
            </div>

            <!-- Main Cover Image -->
            <div class="lg:col-span-5">
              <div
                class="rounded-2xl overflow-hidden border border-slate-200/90 dark:border-[#16D9F5]/45 shadow-lg dark:shadow-[0_0_32px_rgba(22,217,245,0.2)] aspect-[16/10] bg-slate-100 dark:bg-[#061C3D]"
              >
                <img
                  :src="project.coverImage || '/assets/solutions/cctv-surveillance.jpg'"
                  :alt="translatedProject.title"
                  class="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- MAIN BODY SECTIONS 2–9 -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-14">
        <!-- SECTION 2: PROJECT OVERVIEW -->
        <section id="project-overview" class="space-y-5">
          <div>
            <h2 class="text-xl font-black text-[#03142F] dark:text-white tracking-tight">
              {{ ui.tx('Project Overview & Engineering Scope', 'ទិដ្ឋភាពទូទៅ និងវិសាលភាពវិស្វកម្មគម្រោង') }}
            </h2>
            <p class="mt-2 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-4xl">
              {{ translatedProject.fullDescription || translatedProject.shortDescription }}
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div
              class="rounded-2xl bg-white dark:bg-[#061C3D] border border-slate-200 dark:border-[#16D9F5]/20 p-5 space-y-2"
            >
              <div class="text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-[#16D9F5]">
                {{ ui.tx('Problem Addressed', 'បញ្ហាដែលត្រូវដោះស្រាយ') }}
              </div>
              <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {{
                  translatedProject.problemStatement ||
                  ui.tx(
                    'Eliminates unstructured cabling, blind spots, and unreliable standalone security devices.',
                    'លុបបំបាត់បញ្ហាខ្សែរញ៉េរញ៉ៃ ចំណុចខ្វាក់ និងឧបករណ៍សុវត្ថិភាពដែលមិនស្ថិតស្ថេរ។'
                  )
                }}
              </p>
            </div>

            <div
              class="rounded-2xl bg-white dark:bg-[#061C3D] border border-slate-200 dark:border-[#16D9F5]/20 p-5 space-y-2"
            >
              <div class="text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-[#16D9F5]">
                {{ ui.tx('How the System Works', 'ដំណើរការរបស់ប្រព័ន្ធ') }}
              </div>
              <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {{
                  translatedProject.howItWorks ||
                  ui.tx(
                    'End-to-end certified infrastructure connects field devices to managed switches and central monitoring software.',
                    'ហេដ្ឋារចនាសម្ព័ន្ធស្តង់ដារភ្ជាប់ឧបករណ៍ទីតាំងទៅស្វីតគ្រប់គ្រង និងកម្មវិធីតាមដានកណ្តាល។'
                  )
                }}
              </p>
            </div>

            <div
              class="rounded-2xl bg-white dark:bg-[#061C3D] border border-slate-200 dark:border-[#16D9F5]/20 p-5 space-y-2"
            >
              <div class="text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-[#16D9F5]">
                {{ ui.tx('Applicable Environments', 'ទីតាំងអាចអនុវត្តបាន') }}
              </div>
              <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {{
                  translatedProject.applicationsText ||
                  ui.tx(
                    'Commercial office buildings, enterprise data centers, factories, warehouses, and retail campuses.',
                    'អគារការិយាល័យពាណិជ្ជកម្ម មជ្ឈមណ្ឌលទិន្នន័យ រោងចក្រ ឃ្លាំងទំនិញ និងបរិវេណក្រុមហ៊ុន។'
                  )
                }}
              </p>
            </div>
          </div>
        </section>

        <!-- SECTION 3: IMAGE GALLERY (Carousel + Lightbox) -->
        <SolutionProjectGallery
          :images="project.images"
          :fallback-image="project.coverImage"
          :project-title="translatedProject.title"
        />

        <!-- SECTION 4: DEMONSTRATION VIDEO -->
        <SolutionVideoPlayer
          :videos="project.videos || []"
          :fallback-thumbnail="project.coverImage"
        />

        <!-- SECTION 5: TECHNICAL DOCUMENTATION -->
        <SolutionDocumentList
          :documents="project.documents || []"
          :brand-name="project.brandName || 'PLANEC'"
        />

        <!-- SECTION 6: SYSTEM ARCHITECTURE DIAGRAM -->
        <SolutionSystemDiagram
          v-if="(project.diagrams || []).length > 0"
          :diagrams="project.diagrams"
        />

        <!-- SECTION 7: PRODUCTS & COMPONENTS (Reusing Existing PLANEC Catalog) -->
        <RelatedProducts
          :part-numbers="project.productPartNumbers || []"
          :api-products="project.products || []"
        />

        <!-- SECTION 8: EXTERNAL RESOURCES & APPLICATIONS -->
        <SolutionExternalLinks
          v-if="(project.links || []).length > 0"
          :links="project.links"
        />

        <!-- SECTION 9: PROJECT INQUIRY CTA -->
        <SolutionInquiryCTA
          :heading="ui.tx('Interested in This Solution?', 'ចាប់អារម្មណ៍លើដំណោះស្រាយនេះមែនទេ?')"
          :subtitle="
            ui.tx(
              `Request an official quotation, product compatibility check, or deployment consultation for ${translatedProject.title}.`,
              `ស្នើសុំសម្រង់តម្លៃផ្លូវការ ការពិនិត្យភាពឆបគ្នារបស់ឧបករណ៍ ឬការប្រឹក្សាដំឡើងសម្រាប់ ${translatedProject.title}។`
            )
          "
          @request-quote="consultModalOpen = true"
        />
      </div>
    </template>

    <SolutionConsultationModal
      :is-open="consultModalOpen"
      :solution-title="translatedProject?.title || ui.tx('Solution Inquiry', 'សំណើប្រឹក្សាដំណោះស្រាយ')"
      @close="consultModalOpen = false"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { ArrowLeft, Eye, ShieldAlert, PlayCircle, FileText } from 'lucide-vue-next';
import { useSolutionProjectsStore } from '../stores/solutionProjects.js';
import { useAuthStore } from '../stores/auth.js';
import { useUiStore } from '../stores/ui.js';
import { translateShowcaseProject } from '../utils/i18n.js';
import { canViewSolutionProject } from '../utils/solutionProjects.js';
import SolutionProjectGallery from '../components/solutions/SolutionProjectGallery.vue';
import SolutionVideoPlayer from '../components/solutions/SolutionVideoPlayer.vue';
import SolutionDocumentList from '../components/solutions/SolutionDocumentList.vue';
import SolutionSystemDiagram from '../components/solutions/SolutionSystemDiagram.vue';
import SolutionExternalLinks from '../components/solutions/SolutionExternalLinks.vue';
import RelatedProducts from '../components/solutions/RelatedProducts.vue';
import SolutionInquiryCTA from '../components/solutions/SolutionInquiryCTA.vue';
import SolutionConsultationModal from '../components/solutions/SolutionConsultationModal.vue';

const route = useRoute();
const store = useSolutionProjectsStore();
const auth = useAuthStore();
const ui = useUiStore();

const consultModalOpen = ref(false);

const slug = computed(() => String(route.params.slug || ''));
const isPreviewQuery = computed(() => route.query?.preview === '1' || route.query?.preview === 'true');
const project = computed(() => store.getProjectBySlug(slug.value));
const translatedProject = computed(() =>
  project.value ? translateShowcaseProject(project.value, ui.language) : null
);

const canView = computed(() =>
  canViewSolutionProject(project.value, auth.user, isPreviewQuery.value)
);

const isPreviewMode = computed(
  () => Boolean(project.value && project.value.status === 'draft' && canView.value)
);

async function loadProject() {
  if (!slug.value) return;
  await store.fetchProjectDetail(slug.value, isPreviewQuery.value);
}

watch(slug, loadProject);
onMounted(loadProject);
</script>
