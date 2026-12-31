<template>
  <section class="space-y-5" data-testid="admin-about-panel">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="text-lg font-extrabold text-slate-900">
          {{ ui.tx('About Us & Knowledge Base Management', 'ការគ្រប់គ្រងអំពីក្រុមហ៊ុន និងមជ្ឈមណ្ឌលចំណេះដឹង FAQ') }}
        </h2>
        <p class="text-xs text-slate-500">
          {{ ui.tx('Manage Overview & milestones, values, strengths, verified contact info, and FAQ articles.', 'គ្រប់គ្រងទិដ្ឋភាពទូទៅ និងដំណើររឿង គុណតម្លៃ ចំណុចខ្លាំង ព័ត៌មានទំនាក់ទំនង និងអត្ថបទ FAQ។') }}
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <RouterLink
          to="/about"
          target="_blank"
          class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-[#0B2A4A]"
        >
          {{ ui.tx('View /about →', 'មើលទំព័រអំពីយើង →') }}
        </RouterLink>
        <RouterLink
          to="/faq"
          target="_blank"
          class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-[#0B2A4A]"
        >
          {{ ui.tx('View /faq →', 'មើលទំព័រ FAQ →') }}
        </RouterLink>
      </div>
    </div>

    <!-- Sub-Navigation Tabs -->
    <div class="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-white border border-slate-200">
      <button
        v-for="tab in subTabs"
        :key="tab.id"
        type="button"
        :data-testid="`about-cms-tab-${tab.id}`"
        class="px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap"
        :class="
          activeSubTab === tab.id
            ? 'bg-[#0B2A4A] text-white'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
        "
        @click="activeSubTab = tab.id"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- SUBTAB 1: COMPANY OVERVIEW, VISION & MISSION, CONTACT INFO -->
    <form
      v-if="activeSubTab === 'profile'"
      class="admin-surface-card p-6 rounded-2xl bg-white border border-slate-200 space-y-6"
      @submit.prevent="saveProfileChanges"
    >
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="space-y-1">
          <label class="block text-xs font-bold text-slate-700">{{ ui.tx('Company Name', 'ឈ្មោះក្រុមហ៊ុន') }}</label>
          <input v-model="profileDraft.companyName" required class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200" />
        </div>
        <div class="space-y-1">
          <label class="block text-xs font-bold text-slate-700">{{ ui.tx('Founded Year', 'ឆ្នាំបង្កើត') }}</label>
          <input v-model="profileDraft.foundedYear" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200" />
        </div>
        <div class="space-y-1 md:col-span-2">
          <label class="block text-xs font-bold text-slate-700">{{ ui.tx('Hero Headline', 'ចំណងជើងធំ Hero') }}</label>
          <input v-model="profileDraft.heroTitle" required class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200" />
        </div>
        <div class="space-y-1 md:col-span-2">
          <label class="block text-xs font-bold text-slate-700">{{ ui.tx('Hero Description', 'ការពិពណ៌នា Hero') }}</label>
          <textarea v-model="profileDraft.heroDescription" rows="2" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200" />
        </div>
        <div class="space-y-1 md:col-span-2">
          <label class="block text-xs font-bold text-slate-700">{{ ui.tx('Hero Supporting Line', 'អត្ថបទជំនួយ Hero') }}</label>
          <input v-model="profileDraft.heroSupportingText" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200" />
        </div>
      </div>

      <div class="border-t border-slate-200 pt-5 space-y-4">
        <h3 class="text-sm font-extrabold text-[#0B2A4A]">{{ ui.tx('Company Overview', 'ទិដ្ឋភាពទូទៅនៃក្រុមហ៊ុន') }}</h3>
        <div class="space-y-1">
          <label class="block text-xs font-bold text-slate-700">{{ ui.tx('Overview Section Title', 'ចំណងជើងផ្នែកទិដ្ឋភាពទូទៅ') }}</label>
          <input v-model="profileDraft.overviewTitle" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200" />
        </div>
        <div class="space-y-1">
          <label class="block text-xs font-bold text-slate-700">{{ ui.tx('Introduction', 'សេចក្តីណែនាំ') }}</label>
          <textarea v-model="profileDraft.overviewIntro" rows="3" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200" />
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="space-y-1">
            <label class="block text-xs font-bold text-slate-700">{{ ui.tx('Business Focus', 'វិស័យផ្តោតអាជីវកម្ម') }}</label>
            <textarea v-model="profileDraft.overviewFocus" rows="3" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200" />
          </div>
          <div class="space-y-1">
            <label class="block text-xs font-bold text-slate-700">{{ ui.tx('Technology Expertise', 'ជំនាញបច្ចេកវិទ្យា') }}</label>
            <textarea v-model="profileDraft.overviewExpertise" rows="3" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200" />
          </div>
        </div>
        <div class="space-y-1">
          <label class="block text-xs font-bold text-slate-700">{{ ui.tx('Customer Commitment', 'ការប្តេជ្ញាចិត្តចំពោះអតិថិជន') }}</label>
          <textarea v-model="profileDraft.overviewCommitment" rows="2" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200" />
        </div>

        <!-- Overview Main Photo Upload & Live Preview -->
        <div class="grid grid-cols-1 md:grid-cols-12 gap-4 pt-2">
          <div class="md:col-span-5">
            <div class="aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              <img
                :src="profileDraft.overviewImage || '/assets/about/about-office.jpg'"
                alt="About Us overview preview"
                class="w-full h-full object-cover"
              />
            </div>
          </div>
          <div class="md:col-span-7 space-y-2.5 flex flex-col justify-center">
            <label class="block text-xs font-bold text-slate-700">
              {{ ui.tx('Overview Main Image', 'រូបភាពធំទិដ្ឋភាពទូទៅ') }}
            </label>
            <div class="flex flex-wrap items-center gap-2">
              <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B2A4A] hover:bg-[#143b66] text-white text-[11px] font-bold cursor-pointer">
                <Upload class="w-3.5 h-3.5 text-cyan-300" />
                <span>{{ ui.tx('Upload Photo', 'បញ្ចូលរូបភាព') }}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  class="hidden"
                  @change="onOverviewImageUpload"
                />
              </label>
              <select
                aria-label="Choose overview image preset"
                class="flex-1 min-w-[160px] px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700"
                @change="onSelectOverviewPreset"
              >
                <option value="">{{ ui.tx('Choose from PLANEC gallery...', 'ជ្រើសរូបភាពពីបណ្ណាល័យ...') }}</option>
                <option v-for="preset in CMS_IMAGE_PRESETS" :key="preset.url" :value="preset.url">
                  {{ preset.label }}
                </option>
              </select>
            </div>
            <input
              v-model="profileDraft.overviewImage"
              data-testid="about-overview-image-input"
              :placeholder="ui.tx('/assets/about/about-office.jpg or https://...', '/assets/about/about-office.jpg')"
              class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
            />
          </div>
        </div>
      </div>

      <div class="border-t border-slate-200 pt-5 space-y-4">
        <h3 class="text-sm font-extrabold text-[#0B2A4A]">{{ ui.tx('Verified Contact Information', 'ព័ត៌មានទំនាក់ទំនងផ្លូវការ') }}</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="space-y-1 md:col-span-2">
            <label class="block text-xs font-bold text-slate-700">{{ ui.tx('Office Address', 'អាសយដ្ឋានការិយាល័យ') }}</label>
            <input v-model="profileDraft.address" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200" />
          </div>
          <div class="space-y-1">
            <label class="block text-xs font-bold text-slate-700">{{ ui.tx('Primary Phone', 'លេខទូរស័ព្ទចម្បង') }}</label>
            <input v-model="profileDraft.phonePrimary" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200" />
          </div>
          <div class="space-y-1">
            <label class="block text-xs font-bold text-slate-700">{{ ui.tx('Secondary Phone', 'លេខទូរស័ព្ទបន្ទាប់បន្សំ') }}</label>
            <input v-model="profileDraft.phoneSecondary" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200" />
          </div>
          <div class="space-y-1">
            <label class="block text-xs font-bold text-slate-700">{{ ui.tx('Sales Email', 'អ៊ីមែលផ្នែកលក់') }}</label>
            <input v-model="profileDraft.emailSales" type="email" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200" />
          </div>
          <div class="space-y-1">
            <label class="block text-xs font-bold text-slate-700">{{ ui.tx('General Info Email', 'អ៊ីមែលព័ត៌មានទូទៅ') }}</label>
            <input v-model="profileDraft.emailInfo" type="email" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200" />
          </div>
          <div class="space-y-1">
            <label class="block text-xs font-bold text-slate-700">{{ ui.tx('Business Hours', 'ម៉ោងធ្វើការ') }}</label>
            <input v-model="profileDraft.businessHours" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200" />
          </div>
          <div class="space-y-1">
            <label class="block text-xs font-bold text-slate-700">{{ ui.tx('Google Maps Link', 'តំណភ្ជាប់ Google Maps') }}</label>
            <input v-model="profileDraft.googleMapsUrl" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200" />
          </div>
        </div>
      </div>

      <div class="flex items-center justify-between pt-2 border-t border-slate-200">
        <p class="text-[11px] text-slate-500">
          {{ ui.tx('Changes update the public About Us and Contact Us pages immediately.', 'ការកែប្រែនឹងធ្វើបច្ចុប្បន្នភាពលើទំព័រអំពីយើង និងទំនាក់ទំនងភ្លាមៗ។') }}
        </p>
        <button
          type="submit"
          data-testid="about-cms-save-profile-btn"
          class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-xs font-extrabold cursor-pointer"
        >
          {{ ui.tx('Save About Us & Contact Settings', 'រក្សាទុកការកំណត់អំពីយើង និងទំនាក់ទំនង') }}
        </button>
      </div>
    </form>

    <!-- SUBTAB 2: OUR STORY MILESTONES -->
    <div v-if="activeSubTab === 'story'" class="space-y-4">
      <form
        data-testid="about-milestone-form"
        class="admin-surface-card p-5 rounded-2xl bg-white border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-3"
        @submit.prevent="saveMilestone"
      >
        <input v-model="milestoneForm.label" data-testid="about-milestone-label-input" required :placeholder="ui.tx('Label (e.g. Founded 2016) *', 'ស្លាក (ឧ. បង្កើតឆ្នាំ 2016) *')" class="md:col-span-3 px-3 py-2 text-xs rounded-xl border border-slate-200" />
        <input v-model="milestoneForm.title" data-testid="about-milestone-title-input" required :placeholder="ui.tx('Milestone Title *', 'ចំណងជើងព្រឹត្តិការណ៍ *')" class="md:col-span-7 px-3 py-2 text-xs rounded-xl border border-slate-200" />
        <input v-model.number="milestoneForm.sortOrder" type="number" min="1" :placeholder="ui.tx('Order', 'លំដាប់')" class="md:col-span-2 px-3 py-2 text-xs rounded-xl border border-slate-200" />

        <div class="md:col-span-12 flex flex-wrap items-center gap-2.5">
          <div v-if="milestoneForm.imageUrl" class="w-16 h-11 rounded-lg overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
            <img :src="milestoneForm.imageUrl" alt="Milestone preview" class="w-full h-full object-cover" />
          </div>
          <label class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0B2A4A] hover:bg-[#143b66] text-white text-[11px] font-bold cursor-pointer shrink-0">
            <Upload class="w-3.5 h-3.5 text-cyan-300" />
            <span>{{ ui.tx('Upload Photo', 'បញ្ចូលរូបភាព') }}</span>
            <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" class="hidden" @change="onMilestoneImageUpload" />
          </label>
          <select
            aria-label="Milestone image preset"
            class="px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-[11px] font-semibold text-slate-700"
            @change="onSelectMilestonePreset"
          >
            <option value="">{{ ui.tx('Gallery preset...', 'ជ្រើសរូបភាព...') }}</option>
            <option v-for="preset in CMS_IMAGE_PRESETS" :key="preset.url" :value="preset.url">{{ preset.label }}</option>
          </select>
          <input
            v-model="milestoneForm.imageUrl"
            :placeholder="ui.tx('Image URL (/assets/...)', 'តំណរូបភាព (/assets/...)')"
            class="flex-1 min-w-[180px] px-3 py-2 text-xs rounded-xl border border-slate-200"
          />
        </div>

        <textarea v-model="milestoneForm.description" data-testid="about-milestone-desc-input" required rows="2" :placeholder="ui.tx('Verified milestone description *', 'ការពិពណ៌នាព្រឹត្តិការណ៍ *')" class="md:col-span-12 px-3 py-2 text-xs rounded-xl border border-slate-200" />
        <div class="md:col-span-12 flex items-center gap-2">
          <button type="submit" data-testid="about-milestone-save-btn" class="px-4 py-2 rounded-xl bg-[#0B2A4A] text-white text-xs font-extrabold cursor-pointer">
            {{ milestoneForm.id ? ui.tx('Update Milestone', 'កែប្រែព្រឹត្តិការណ៍') : ui.tx('+ Add Milestone', '+ បន្ថែមព្រឹត្តិការណ៍') }}
          </button>
          <button v-if="milestoneForm.id" type="button" class="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer" @click="resetMilestoneForm">
            {{ ui.tx('Cancel Edit', 'បោះបង់ការកែ') }}
          </button>
        </div>
      </form>

      <div class="admin-surface-card rounded-2xl bg-white border border-slate-200 divide-y divide-slate-200">
        <div
          v-for="m in about.milestones"
          :key="m.id"
          class="p-4 flex flex-wrap items-start justify-between gap-4"
        >
          <div class="flex items-start gap-3.5 max-w-2xl min-w-0">
            <div v-if="m.imageUrl" class="w-16 h-12 rounded-lg overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
              <img :src="m.imageUrl" :alt="m.title" class="w-full h-full object-cover" />
            </div>
            <div class="space-y-1 min-w-0">
              <div class="text-[11px] font-bold uppercase text-[#0074C8]">#{{ m.sortOrder }} · {{ translateAboutMilestone(m, ui.language).label }}</div>
              <div class="text-sm font-extrabold text-[#0B2A4A]">{{ translateAboutMilestone(m, ui.language).title }}</div>
              <p class="text-xs text-slate-600">{{ translateAboutMilestone(m, ui.language).description }}</p>
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button type="button" class="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer" @click="editMilestone(m)">{{ ui.tx('Edit', 'កែ') }}</button>
            <template v-if="confirmDeleteKey !== `milestone-${m.id}`">
              <button
                type="button"
                :data-testid="`delete-milestone-${m.id}`"
                class="px-3 py-1.5 rounded-lg bg-rose-50 text-xs font-bold text-rose-700 cursor-pointer"
                @click="confirmDeleteKey = `milestone-${m.id}`"
              >
                {{ ui.tx('Delete', 'លុប') }}
              </button>
            </template>
            <template v-else>
              <button
                type="button"
                :data-testid="`confirm-delete-milestone-${m.id}`"
                class="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-extrabold cursor-pointer"
                @click="deleteMilestoneConfirmed(m.id)"
              >
                {{ ui.tx('Confirm', 'បញ្ជាក់') }}
              </button>
              <button type="button" class="px-2 py-1.5 rounded-lg border border-slate-200 text-xs font-bold cursor-pointer" @click="confirmDeleteKey = ''">
                {{ ui.tx('Cancel', 'បោះបង់') }}
              </button>
            </template>
          </div>
        </div>
      </div>
    </div>

    <!-- SUBTAB 3: OUR VALUES & STRENGTHS -->
    <div v-if="activeSubTab === 'values-strengths'" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Values -->
      <div class="space-y-4">
        <h3 class="text-sm font-extrabold text-[#0B2A4A]">{{ ui.tx('Company Values', 'គុណតម្លៃក្រុមហ៊ុន') }} ({{ about.values.length }})</h3>
        <form class="admin-surface-card p-4 rounded-2xl bg-white border border-slate-200 space-y-2.5" @submit.prevent="saveValue">
          <div class="grid grid-cols-2 gap-2.5">
            <input v-model="valueForm.title" required :placeholder="ui.tx('Value Title *', 'ចំណងជើងគុណតម្លៃ *')" class="px-3 py-2 text-xs rounded-xl border border-slate-200" />
            <select v-model="valueForm.icon" class="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white">
              <option v-for="ic in iconOptions" :key="ic" :value="ic">{{ ic }}</option>
            </select>
          </div>
          <textarea v-model="valueForm.description" required rows="2" :placeholder="ui.tx('Description *', 'ការពិពណ៌នា *')" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200" />
          <div class="flex items-center gap-2">
            <button type="submit" class="px-4 py-2 rounded-xl bg-[#0B2A4A] text-white text-xs font-extrabold cursor-pointer">
              {{ valueForm.id ? ui.tx('Update Value', 'កែប្រែគុណតម្លៃ') : ui.tx('+ Add Value', '+ បន្ថែមគុណតម្លៃ') }}
            </button>
            <button v-if="valueForm.id" type="button" class="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer" @click="resetValueForm">{{ ui.tx('Cancel', 'បោះបង់') }}</button>
          </div>
        </form>

        <div class="admin-surface-card rounded-2xl bg-white border border-slate-200 divide-y divide-slate-200">
          <div v-for="v in about.values" :key="v.id" class="p-3.5 flex items-start justify-between gap-3">
            <div>
              <div class="text-xs font-extrabold text-[#0B2A4A]">{{ translateAboutValue(v, ui.language).title }}</div>
              <p class="text-[11px] text-slate-600 mt-0.5">{{ translateAboutValue(v, ui.language).description }}</p>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button type="button" class="px-2.5 py-1 rounded-lg bg-slate-100 text-[11px] font-bold cursor-pointer" @click="editValue(v)">{{ ui.tx('Edit', 'កែ') }}</button>
              <button type="button" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-[11px] font-bold cursor-pointer" @click="about.deleteValue(v.id)">{{ ui.tx('Delete', 'លុប') }}</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Strengths -->
      <div class="space-y-4">
        <h3 class="text-sm font-extrabold text-[#0B2A4A]">{{ ui.tx('Business Strengths', 'ចំណុចខ្លាំងអាជីវកម្ម') }} ({{ about.strengths.length }})</h3>
        <form class="admin-surface-card p-4 rounded-2xl bg-white border border-slate-200 space-y-2.5" @submit.prevent="saveStrength">
          <div class="grid grid-cols-2 gap-2.5">
            <input v-model="strengthForm.title" required :placeholder="ui.tx('Strength Title *', 'ចំណងជើងចំណុចខ្លាំង *')" class="px-3 py-2 text-xs rounded-xl border border-slate-200" />
            <select v-model="strengthForm.icon" class="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white">
              <option v-for="ic in iconOptions" :key="ic" :value="ic">{{ ic }}</option>
            </select>
          </div>
          <textarea v-model="strengthForm.description" required rows="2" :placeholder="ui.tx('Description *', 'ការពិពណ៌នា *')" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200" />
          <div class="flex items-center gap-2">
            <button type="submit" class="px-4 py-2 rounded-xl bg-[#0B2A4A] text-white text-xs font-extrabold cursor-pointer">
              {{ strengthForm.id ? ui.tx('Update Strength', 'កែប្រែចំណុចខ្លាំង') : ui.tx('+ Add Strength', '+ បន្ថែមចំណុចខ្លាំង') }}
            </button>
            <button v-if="strengthForm.id" type="button" class="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer" @click="resetStrengthForm">{{ ui.tx('Cancel', 'បោះបង់') }}</button>
          </div>
        </form>

        <div class="admin-surface-card rounded-2xl bg-white border border-slate-200 divide-y divide-slate-200">
          <div v-for="s in about.strengths" :key="s.id" class="p-3.5 flex items-start justify-between gap-3">
            <div>
              <div class="text-xs font-extrabold text-[#0B2A4A]">{{ translateAboutStrength(s, ui.language).title }}</div>
              <p class="text-[11px] text-slate-600 mt-0.5">{{ translateAboutStrength(s, ui.language).description }}</p>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button type="button" class="px-2.5 py-1 rounded-lg bg-slate-100 text-[11px] font-bold cursor-pointer" @click="editStrength(s)">{{ ui.tx('Edit', 'កែ') }}</button>
              <button type="button" class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-[11px] font-bold cursor-pointer" @click="about.deleteStrength(s.id)">{{ ui.tx('Delete', 'លុប') }}</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- SUBTAB 4: FAQ MANAGEMENT -->
    <div v-if="activeSubTab === 'faqs'" class="space-y-4">
      <form
        data-testid="admin-faq-form"
        class="admin-surface-card p-5 rounded-2xl bg-white border border-slate-200 space-y-3"
        @submit.prevent="saveFaq"
      >
        <h3 class="text-sm font-extrabold text-[#0B2A4A]">
          {{ faqForm.id ? ui.tx('Edit FAQ Entry', 'កែប្រែអត្ថបទ FAQ') : ui.tx('Create FAQ Entry', 'បង្កើតអត្ថបទ FAQ ថ្មី') }}
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-12 gap-3">
          <select v-model="faqForm.categorySlug" class="md:col-span-4 px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-bold">
            <option v-for="c in about.faqCategories" :key="c.slug" :value="c.slug">{{ translateFaqCategory(c, ui.language).name }}</option>
          </select>
          <input v-model="faqForm.question" required :placeholder="ui.tx('FAQ Question *', 'សំណួរ FAQ *')" class="md:col-span-6 px-3 py-2 text-xs rounded-xl border border-slate-200" />
          <input v-model.number="faqForm.sortOrder" type="number" min="1" :placeholder="ui.tx('Order', 'លំដាប់')" class="md:col-span-2 px-3 py-2 text-xs rounded-xl border border-slate-200" />
        </div>
        <textarea v-model="faqForm.answer" required rows="3" :placeholder="ui.tx('Verified FAQ Answer *', 'ចម្លើយ FAQ *')" class="w-full px-3 py-2 text-xs rounded-xl border border-slate-200" />
        <div class="flex flex-wrap items-center justify-between gap-3">
          <label class="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
            <input v-model="faqForm.isPublished" type="checkbox" class="rounded" />
            <span>{{ ui.tx('Published on /faq', 'ផ្សព្វផ្សាយលើ /faq') }}</span>
          </label>
          <div class="flex items-center gap-2">
            <button v-if="faqForm.id" type="button" class="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer" @click="resetFaqForm">
              {{ ui.tx('Cancel', 'បោះបង់') }}
            </button>
            <button type="submit" data-testid="admin-faq-save-btn" class="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-xs font-extrabold cursor-pointer">
              {{ faqForm.id ? ui.tx('Update FAQ', 'កែប្រែ FAQ') : ui.tx('+ Add FAQ', '+ បន្ថែម FAQ') }}
            </button>
          </div>
        </div>
      </form>

      <!-- FAQ Filter Bar -->
      <div class="admin-surface-card p-3.5 rounded-2xl bg-white border border-slate-200 flex flex-wrap items-center gap-2.5">
        <input
          v-model="faqSearch"
          type="search"
          :placeholder="ui.tx('Search FAQ questions or answers...', 'ស្វែងរកសំណួរ ឬចម្លើយ FAQ...')"
          class="flex-1 min-w-[200px] px-3 py-2 text-xs rounded-xl border border-slate-200"
        />
        <select v-model="faqCatFilter" class="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-bold">
          <option value="all">{{ ui.tx('All Categories', 'ប្រភេទទាំងអស់') }} ({{ about.faqs.length }})</option>
          <option v-for="c in about.faqCategories" :key="c.slug" :value="c.slug">{{ translateFaqCategory(c, ui.language).name }}</option>
        </select>
      </div>

      <!-- FAQ List -->
      <div class="admin-surface-card rounded-2xl bg-white border border-slate-200 divide-y divide-slate-200">
        <div
          v-for="f in filteredAdminFaqs"
          :key="f.id"
          class="p-4 flex flex-wrap items-start justify-between gap-4"
        >
          <div class="space-y-1 max-w-3xl">
            <div class="flex items-center gap-2 text-[11px] font-bold">
              <span class="text-[#0074C8] uppercase">{{ translateFaqCategoryName(f.categoryName, ui.language) }}</span>
              <span class="text-slate-400">·</span>
              <span :class="f.isPublished !== false ? 'text-emerald-700' : 'text-sky-700'">
                {{ f.isPublished !== false ? ui.tx('Published', 'បានផ្សព្វផ្សាយ') : ui.tx('Draft', 'សេចក្តីព្រាង') }}
              </span>
            </div>
            <div class="text-xs sm:text-sm font-extrabold text-[#0B2A4A]">{{ translateFaqItem(f, ui.language).question }}</div>
            <p class="text-xs text-slate-600 line-clamp-2">{{ translateFaqItem(f, ui.language).answer }}</p>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold cursor-pointer"
              @click="toggleFaqPublish(f)"
            >
              {{ f.isPublished !== false ? ui.tx('Unpublish', 'លាក់ទុក') : ui.tx('Publish', 'ផ្សព្វផ្សាយ') }}
            </button>
            <button
              type="button"
              class="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 text-xs font-bold cursor-pointer"
              @click="editFaq(f)"
            >
              {{ ui.tx('Edit', 'កែ') }}
            </button>
            <button
              type="button"
              class="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-bold cursor-pointer"
              @click="about.deleteFaq(f.id)"
            >
              {{ ui.tx('Delete', 'លុប') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { Upload } from 'lucide-vue-next';
import { useAboutStore } from '../../stores/about.js';
import { useUiStore } from '../../stores/ui.js';
import { filterFaqs } from '../../utils/about.js';
import { CMS_IMAGE_PRESETS, compressUploadedImage } from '../../utils/pageCms.js';
import {
  translateAboutMilestone,
  translateAboutStrength,
  translateAboutValue,
  translateFaqCategory,
  translateFaqCategoryName,
  translateFaqItem,
} from '../../utils/i18n.js';

const about = useAboutStore();
const ui = useUiStore();

const activeSubTab = ref('profile');
const confirmDeleteKey = ref('');
const subTabs = computed(() => [
  { id: 'profile', label: ui.tx('Overview & Contact', 'ទិដ្ឋភាពទូទៅ និងទំនាក់ទំនង') },
  { id: 'story', label: ui.tx('Story Milestones', 'ដំណើររឿង និងព្រឹត្តិការណ៍') },
  { id: 'values-strengths', label: ui.tx('Values & Strengths', 'គុណតម្លៃ និងចំណុចខ្លាំង') },
  { id: 'faqs', label: ui.tx('FAQ Management', 'ការគ្រប់គ្រង FAQ') },
]);

const iconOptions = [
  'ShieldCheck',
  'HeartHandshake',
  'Lightbulb',
  'Users',
  'Award',
  'Package',
  'Network',
  'Handshake',
  'Server',
  'Building2',
  'Factory',
  'BookOpen',
  'Headset',
];

const profileDraft = reactive({ ...about.profile });

async function onOverviewImageUpload(event) {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  try {
    profileDraft.overviewImage = await compressUploadedImage(file, 1400);
    ui.showToast(ui.tx('Overview photo uploaded.', 'បានបញ្ចូលរូបភាពទិដ្ឋភាពទូទៅ។'));
  } catch (err) {
    ui.showToast(err?.message || 'Image upload failed.', 'error');
  }
}

function onSelectOverviewPreset(event) {
  const val = event.target.value;
  if (val) {
    profileDraft.overviewImage = val;
    event.target.value = '';
  }
}

async function saveProfileChanges() {
  await about.saveProfile({ ...profileDraft });
  ui.showToast(ui.tx('About Us & Contact settings updated.', 'បានកែប្រែការកំណត់អំពីយើង និងទំនាក់ទំនង។'));
}

// Milestones
const milestoneForm = reactive({ id: null, label: '', title: '', description: '', imageUrl: '', sortOrder: 5 });
function resetMilestoneForm() {
  Object.assign(milestoneForm, { id: null, label: '', title: '', description: '', imageUrl: '', sortOrder: about.milestones.length + 1 });
}
function editMilestone(m) {
  Object.assign(milestoneForm, { ...m });
}
async function onMilestoneImageUpload(event) {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  try {
    milestoneForm.imageUrl = await compressUploadedImage(file, 1200);
    ui.showToast(ui.tx('Milestone photo uploaded.', 'បានបញ្ចូលរូបភាពព្រឹត្តិការណ៍។'));
  } catch (err) {
    ui.showToast(err?.message || 'Image upload failed.', 'error');
  }
}
function onSelectMilestonePreset(event) {
  const val = event.target.value;
  if (val) {
    milestoneForm.imageUrl = val;
    event.target.value = '';
  }
}
async function saveMilestone() {
  await about.upsertMilestone({ ...milestoneForm });
  ui.showToast(
    milestoneForm.id
      ? ui.tx('Milestone updated.', 'បានកែប្រែព្រឹត្តិការណ៍។')
      : ui.tx('Milestone added.', 'បានបន្ថែមព្រឹត្តិការណ៍។')
  );
  resetMilestoneForm();
}
async function deleteMilestoneConfirmed(id) {
  confirmDeleteKey.value = '';
  await about.deleteMilestone(id);
  ui.showToast(ui.tx('Milestone deleted.', 'បានលុបព្រឹត្តិការណ៍។'));
}

// Values
const valueForm = reactive({ id: null, title: '', description: '', icon: 'ShieldCheck', sortOrder: 6 });
function resetValueForm() {
  Object.assign(valueForm, { id: null, title: '', description: '', icon: 'ShieldCheck', sortOrder: about.values.length + 1 });
}
function editValue(v) {
  Object.assign(valueForm, { ...v });
}
async function saveValue() {
  await about.upsertValue({ ...valueForm });
  ui.showToast(
    valueForm.id
      ? ui.tx('Value updated.', 'បានកែប្រែគុណតម្លៃ។')
      : ui.tx('Value added.', 'បានបន្ថែមគុណតម្លៃ។')
  );
  resetValueForm();
}

// Strengths
const strengthForm = reactive({ id: null, title: '', description: '', icon: 'Package', sortOrder: 9 });
function resetStrengthForm() {
  Object.assign(strengthForm, { id: null, title: '', description: '', icon: 'Package', sortOrder: about.strengths.length + 1 });
}
function editStrength(s) {
  Object.assign(strengthForm, { ...s });
}
async function saveStrength() {
  await about.upsertStrength({ ...strengthForm });
  ui.showToast(
    strengthForm.id
      ? ui.tx('Strength updated.', 'បានកែប្រែចំណុចខ្លាំង។')
      : ui.tx('Strength added.', 'បានបន្ថែមចំណុចខ្លាំង។')
  );
  resetStrengthForm();
}

// FAQs
const faqSearch = ref('');
const faqCatFilter = ref('all');
const faqForm = reactive({
  id: null,
  categorySlug: 'general',
  question: '',
  answer: '',
  sortOrder: 30,
  isPublished: true,
});

const filteredAdminFaqs = computed(() =>
  filterFaqs(about.faqs, {
    category: faqCatFilter.value,
    search: faqSearch.value,
    includeUnpublished: true,
  })
);

function resetFaqForm() {
  Object.assign(faqForm, {
    id: null,
    categorySlug: 'general',
    question: '',
    answer: '',
    sortOrder: about.faqs.length + 1,
    isPublished: true,
  });
}

function editFaq(f) {
  Object.assign(faqForm, {
    id: f.id,
    categorySlug: f.categorySlug,
    question: f.question,
    answer: f.answer,
    sortOrder: f.sortOrder,
    isPublished: f.isPublished !== false,
  });
}

async function saveFaq() {
  await about.upsertFaq({ ...faqForm });
  ui.showToast(
    faqForm.id
      ? ui.tx('FAQ article updated.', 'បានកែប្រែអត្ថបទ FAQ។')
      : ui.tx('FAQ article created.', 'បានបង្កើតអត្ថបទ FAQ។')
  );
  resetFaqForm();
}

async function toggleFaqPublish(f) {
  await about.upsertFaq({ ...f, isPublished: f.isPublished === false });
  ui.showToast(
    f.isPublished === false
      ? ui.tx('FAQ published.', 'បានផ្សព្វផ្សាយ FAQ។')
      : ui.tx('FAQ unpublished.', 'បានលាក់អត្ថបទ FAQ។')
  );
}

onMounted(async () => {
  await about.loadPublicAbout();
  Object.assign(profileDraft, about.profile);
});
</script>
