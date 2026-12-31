<template>
  <div class="bg-[#F8FAFC] dark:bg-[#071525] text-slate-900 dark:text-slate-100 transition-colors">
    <!-- SECTION 1: CLASSIC 4:1 BANNER -->
    <PageBannerCarousel
      :slides="PAGE_BANNERS.aboutUs"
      aria-label="PLANEC Contact Us Banner"
      sr-heading="Let's Talk About Your Project"
    />

    <!-- COMPACT PAGE HEADER -->
    <section
      data-testid="contact-header"
      class="bg-white dark:bg-[#081627] border-b border-slate-200/80 dark:border-slate-800/80"
    >
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
        <div class="max-w-3xl space-y-2">
          <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#0074C8] dark:text-sky-400">
            <RouterLink to="/about" class="hover:underline">{{ ui.tx('About Us', 'អំពីយើង') }}</RouterLink>
            <span class="text-slate-400">/</span>
            <span>{{ ui.tx('Contact Us', 'ទំនាក់ទំនង') }}</span>
          </div>
          <h1 class="text-2xl sm:text-4xl font-black tracking-tight text-[#0B2A4A] dark:text-white leading-tight">
            {{ ui.tx("Let's Talk About Your Project", 'ពិភាក្សាអំពីគម្រោងរបស់អ្នក') }}
          </h1>
          <p class="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            {{
              ui.tx(
                'Reach out to our team for product inquiries, official quotations, technical documentation, reseller partnerships, or project consultations.',
                'ទាក់ទងក្រុមការងាររបស់យើងសម្រាប់សំណួរផលិតផល សម្រង់តម្លៃផ្លូវការ ឯកសារបច្ចេកទេស ភាពជាដៃគូ ឬការប្រឹក្សាគម្រោង។'
              )
            }}
          </p>
        </div>
      </div>
    </section>

    <!-- SECTION 2 & SECTION 3: VERIFIED CONTACT INFO + INTERACTIVE CONTACT FORM -->
    <section class="py-14 sm:py-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <!-- Left Column: Verified Company Contact Information -->
          <div class="lg:col-span-5 space-y-5" data-testid="contact-info-panel">
            <div class="space-y-1.5">
              <p class="text-xs font-bold uppercase tracking-[0.18em] text-[#0074C8] dark:text-sky-400">
                {{ ui.tx('Direct Information', 'ព័ត៌មានទំនាក់ទំនងផ្ទាល់') }}
              </p>
              <h2 class="text-2xl sm:text-3xl font-black tracking-tight text-[#0B2A4A] dark:text-white">
                {{ about.profile.companyName }}
              </h2>
            </div>

            <div class="rounded-2xl bg-white dark:bg-[#0D2138] border border-slate-200 dark:border-slate-800 divide-y divide-slate-200/80 dark:divide-slate-800">
              <div class="p-5 flex items-start gap-3.5">
                <div class="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-950/60 flex items-center justify-center text-[#0074C8] dark:text-sky-400 shrink-0">
                  <MapPin class="w-4 h-4" />
                </div>
                <div class="text-xs space-y-1">
                  <div class="font-bold text-[#0B2A4A] dark:text-white uppercase tracking-wider">
                    {{ ui.tx('Address', 'អាសយដ្ឋាន') }}
                  </div>
                  <p class="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {{ translateAddress(about.profile.address, ui.language) }}
                  </p>
                  <a
                    :href="about.profile.googleMapsUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-1 font-bold text-[#0074C8] dark:text-sky-400 hover:underline pt-0.5"
                  >
                    <span>{{ ui.tx('Get Directions on Google Maps', 'បើកទិសដៅលើ Google Maps') }}</span>
                    <ExternalLink class="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div class="p-5 flex items-start gap-3.5">
                <div class="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-950/60 flex items-center justify-center text-[#0074C8] dark:text-sky-400 shrink-0">
                  <Phone class="w-4 h-4" />
                </div>
                <div class="text-xs space-y-1">
                  <div class="font-bold text-[#0B2A4A] dark:text-white uppercase tracking-wider">
                    {{ ui.tx('Telephone', 'ទូរស័ព្ទ') }}
                  </div>
                  <div class="space-y-0.5 font-semibold text-slate-700 dark:text-slate-200">
                    <a :href="`tel:${about.profile.phonePrimary.replace(/[^\d+]/g, '')}`" class="block hover:text-[#0074C8]">
                      {{ about.profile.phonePrimary }}
                    </a>
                    <a :href="`tel:${about.profile.phoneSecondary.replace(/[^\d+]/g, '')}`" class="block hover:text-[#0074C8]">
                      {{ about.profile.phoneSecondary }}
                    </a>
                  </div>
                </div>
              </div>

              <div class="p-5 flex items-start gap-3.5">
                <div class="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-950/60 flex items-center justify-center text-[#0074C8] dark:text-sky-400 shrink-0">
                  <Mail class="w-4 h-4" />
                </div>
                <div class="text-xs space-y-1">
                  <div class="font-bold text-[#0B2A4A] dark:text-white uppercase tracking-wider">
                    {{ ui.tx('Email & Website', 'អ៊ីមែល & គេហទំព័រ') }}
                  </div>
                  <div class="space-y-0.5 font-semibold text-slate-700 dark:text-slate-200">
                    <a :href="`mailto:${about.profile.emailSales}`" class="block hover:text-[#0074C8]">
                      {{ about.profile.emailSales }}
                    </a>
                    <a :href="`mailto:${about.profile.emailInfo}`" class="block hover:text-[#0074C8]">
                      {{ about.profile.emailInfo }}
                    </a>
                    <div class="text-slate-500 dark:text-slate-400">{{ about.profile.website }}</div>
                  </div>
                </div>
              </div>

              <div class="p-5 flex items-start gap-3.5">
                <div class="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-950/60 flex items-center justify-center text-[#229ED9] shrink-0">
                  <Send class="w-4 h-4" />
                </div>
                <div class="text-xs space-y-1.5">
                  <div class="font-bold text-[#0B2A4A] dark:text-white uppercase tracking-wider">
                    {{ ui.tx('Official Telegram Sales Desk', 'ក្រុមលក់ Telegram ផ្លូវការ') }}
                  </div>
                  <p class="text-slate-600 dark:text-slate-300">
                    {{ ui.tx('Connect directly with our Phnom Penh sales and quotation desk on Telegram.', 'ភ្ជាប់ផ្ទាល់ជាមួយផ្នែកលក់ និងសម្រង់តម្លៃនៅភ្នំពេញតាម Telegram។') }}
                  </p>
                  <TelegramContactLink
                    data-testid="contact-telegram-btn"
                    class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#229ED9] hover:bg-[#1a8fc6] text-white font-bold text-xs transition cursor-pointer"
                  >
                    <Send class="w-3.5 h-3.5" />
                    <span>{{ ui.tx('Open PLANEC Telegram', 'បើក PLANEC Telegram') }}</span>
                  </TelegramContactLink>
                </div>
              </div>

              <div class="p-5 flex items-start gap-3.5">
                <div class="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-950/60 flex items-center justify-center text-[#0074C8] dark:text-sky-400 shrink-0">
                  <Clock class="w-4 h-4" />
                </div>
                <div class="text-xs space-y-1">
                  <div class="font-bold text-[#0B2A4A] dark:text-white uppercase tracking-wider">
                    {{ ui.tx('Business Hours', 'ម៉ោងធ្វើការ') }}
                  </div>
                  <p class="font-semibold text-slate-700 dark:text-slate-200">
                    {{ translateBusinessHours(about.profile.businessHours, ui.language) }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- Right Column: Contact Form -->
          <div id="inquiry-form" class="lg:col-span-7 scroll-mt-28">
            <div class="rounded-2xl bg-white dark:bg-[#0D2138] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
              <div class="space-y-1.5">
                <h2 class="text-xl sm:text-2xl font-black tracking-tight text-[#0B2A4A] dark:text-white">
                  {{ ui.tx('Send Us an Inquiry', 'ផ្ញើសំណួរមកយើង') }}
                </h2>
                <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  {{ ui.tx('Fields marked with * are required. Your inquiry is stored securely and reviewed by PLANEC staff.', 'ប្រអប់ដែលមានសញ្ញា * ចាំបាច់ត្រូវបំពេញ។') }}
                </p>
              </div>

              <!-- Success Banner -->
              <div
                v-if="submittedRecord"
                data-testid="contact-success-banner"
                class="p-5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 space-y-2"
              >
                <div class="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-extrabold text-sm">
                  <CheckCircle2 class="w-5 h-5 shrink-0" />
                  <span>{{ ui.tx('Inquiry Received Successfully', 'បានទទួលសំណួររបស់អ្នកដោយជោគជ័យ') }}</span>
                </div>
                <p class="text-xs text-emerald-900/90 dark:text-emerald-200 leading-relaxed">
                  {{ ui.tx('Thank you,', 'សូមអរគុណ') }} <strong>{{ submittedRecord.fullName }}</strong>.
                  {{ ui.tx('Your inquiry has been logged under reference', 'សំណួររបស់អ្នកត្រូវបានកត់ត្រាដោយលេខយោង') }}
                  <span class="font-mono font-bold">{{ submittedRecord.referenceCode }}</span>.
                  {{ ui.tx('Our team will follow up via your email or phone.', 'ក្រុមការងារយើងនឹងទាក់ទងទៅវិញតាមអ៊ីមែល ឬទូរស័ព្ទ។') }}
                </p>
                <button
                  type="button"
                  class="text-xs font-bold text-emerald-800 dark:text-emerald-300 underline cursor-pointer"
                  @click="submittedRecord = null"
                >
                  {{ ui.tx('Submit another inquiry', 'ផ្ញើសំណួរថ្មីមួយទៀត') }}
                </button>
              </div>

              <!-- Error Alert -->
              <div
                v-if="submitError"
                data-testid="contact-error-banner"
                class="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-300"
              >
                {{ submitError }}
              </div>

              <form data-testid="contact-inquiry-form" class="space-y-4" novalidate @submit.prevent="handleSubmit">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div class="space-y-1">
                    <label for="contact-full-name" class="block text-xs font-bold text-slate-700 dark:text-slate-200">
                      {{ ui.tx('Full Name', 'ឈ្មោះពេញ') }} *
                    </label>
                    <input
                      id="contact-full-name"
                      ref="fullNameInputRef"
                      v-model="form.fullName"
                      type="text"
                      required
                      :placeholder="ui.tx('e.g. Dara Sok', 'ឧ. សុខ តារា')"
                      class="w-full px-3.5 py-2.5 text-sm rounded-xl border bg-slate-50 dark:bg-[#081728] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0074C8]"
                      :class="fieldErrors.fullName ? 'border-rose-400' : 'border-slate-200 dark:border-slate-700'"
                    />
                    <p v-if="fieldErrors.fullName" class="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                      {{ fieldErrors.fullName }}
                    </p>
                  </div>

                  <div class="space-y-1">
                    <label for="contact-company-name" class="block text-xs font-bold text-slate-700 dark:text-slate-200">
                      {{ ui.tx('Company Name', 'ឈ្មោះក្រុមហ៊ុន') }}
                    </label>
                    <input
                      id="contact-company-name"
                      v-model="form.companyName"
                      type="text"
                      :placeholder="ui.tx('Optional', 'ស្រេចចិត្ត')"
                      class="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#081728] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0074C8]"
                    />
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div class="space-y-1">
                    <label for="contact-email" class="block text-xs font-bold text-slate-700 dark:text-slate-200">
                      {{ ui.tx('Email Address', 'អាសយដ្ឋានអ៊ីមែល') }} *
                    </label>
                    <input
                      id="contact-email"
                      v-model="form.email"
                      type="email"
                      required
                      placeholder="name@company.com.kh"
                      class="w-full px-3.5 py-2.5 text-sm rounded-xl border bg-slate-50 dark:bg-[#081728] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0074C8]"
                      :class="fieldErrors.email ? 'border-rose-400' : 'border-slate-200 dark:border-slate-700'"
                    />
                    <p v-if="fieldErrors.email" class="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                      {{ fieldErrors.email }}
                    </p>
                  </div>

                  <div class="space-y-1">
                    <label for="contact-phone" class="block text-xs font-bold text-slate-700 dark:text-slate-200">
                      {{ ui.tx('Phone Number', 'លេខទូរស័ព្ទ') }}
                    </label>
                    <input
                      id="contact-phone"
                      v-model="form.phone"
                      type="tel"
                      placeholder="+855 12 345 678"
                      class="w-full px-3.5 py-2.5 text-sm rounded-xl border bg-slate-50 dark:bg-[#081728] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0074C8]"
                      :class="fieldErrors.phone ? 'border-rose-400' : 'border-slate-200 dark:border-slate-700'"
                    />
                    <p v-if="fieldErrors.phone" class="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                      {{ fieldErrors.phone }}
                    </p>
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div class="space-y-1">
                    <label for="contact-inquiry-type" class="block text-xs font-bold text-slate-700 dark:text-slate-200">
                      {{ ui.tx('Inquiry Type', 'ប្រភេទសំណួរ') }} *
                    </label>
                    <select
                      id="contact-inquiry-type"
                      v-model="form.inquiryType"
                      class="w-full px-3.5 py-2.5 text-sm rounded-xl border bg-slate-50 dark:bg-[#081728] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0074C8]"
                      :class="fieldErrors.inquiryType ? 'border-rose-400' : 'border-slate-200 dark:border-slate-700'"
                    >
                      <option v-for="t in INQUIRY_TYPES" :key="t" :value="t">
                        {{ translateInquiryType(t, ui.language) }}
                      </option>
                    </select>
                    <p v-if="fieldErrors.inquiryType" class="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                      {{ fieldErrors.inquiryType }}
                    </p>
                  </div>

                  <div class="space-y-1">
                    <label for="contact-part-number" class="block text-xs font-bold text-slate-700 dark:text-slate-200">
                      {{ ui.tx('Related Product / Part Number', 'ផលិតផល / លេខកូដ SKU (ស្រេចចិត្ត)') }}
                    </label>
                    <input
                      id="contact-part-number"
                      v-model="form.relatedPartNumber"
                      type="text"
                      :placeholder="ui.tx('e.g. N100.604, FN-42U-8010', 'ឧ. N100.604, FN-42U-8010')"
                      class="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#081728] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0074C8]"
                    />
                  </div>
                </div>

                <div class="space-y-1">
                  <label for="contact-subject" class="block text-xs font-bold text-slate-700 dark:text-slate-200">
                    {{ ui.tx('Subject', 'ប្រធានបទ') }} *
                  </label>
                  <input
                    id="contact-subject"
                    v-model="form.subject"
                    type="text"
                    required
                    :placeholder="ui.tx('Brief summary of your request', 'សង្ខេបខ្លីអំពីសំណើរបស់អ្នក')"
                    class="w-full px-3.5 py-2.5 text-sm rounded-xl border bg-slate-50 dark:bg-[#081728] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0074C8]"
                    :class="fieldErrors.subject ? 'border-rose-400' : 'border-slate-200 dark:border-slate-700'"
                  />
                  <p v-if="fieldErrors.subject" class="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                    {{ fieldErrors.subject }}
                  </p>
                </div>

                <div class="space-y-1">
                  <label for="contact-message" class="block text-xs font-bold text-slate-700 dark:text-slate-200">
                    {{ ui.tx('Message', 'ខ្លឹមសារសំណួរ') }} *
                  </label>
                  <textarea
                    id="contact-message"
                    v-model="form.message"
                    rows="5"
                    required
                    :placeholder="ui.tx('Share your product requirements, quantities, project site type, or technical question...', 'សូមបញ្ជាក់តម្រូវការផលិតផល ចំនួន ប្រភេទទីតាំងគម្រោង ឬសំណួរបច្ចេកទេស...')"
                    class="w-full px-3.5 py-2.5 text-sm rounded-xl border bg-slate-50 dark:bg-[#081728] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0074C8]"
                    :class="fieldErrors.message ? 'border-rose-400' : 'border-slate-200 dark:border-slate-700'"
                  />
                  <p v-if="fieldErrors.message" class="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                    {{ fieldErrors.message }}
                  </p>
                </div>

                <div class="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    data-testid="contact-submit-btn"
                    :disabled="submitting"
                    class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] disabled:opacity-60 text-white text-sm font-extrabold shadow-[0_6px_18px_rgba(14,165,233,0.35)] transition cursor-pointer whitespace-nowrap"
                  >
                    <Send class="w-4 h-4" />
                    <span>{{ submitting ? ui.tx('Submitting...', 'កំពុងផ្ញើ...') : ui.tx('Submit Inquiry', 'ផ្ញើសំណួរ') }}</span>
                  </button>
                  <button
                    type="button"
                    data-testid="contact-clear-btn"
                    class="px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-bold transition cursor-pointer whitespace-nowrap"
                    @click="clearForm"
                  >
                    {{ ui.tx('Clear Form', 'សម្អាតទម្រង់') }}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 4: CONTACT CHANNELS -->
    <section
      data-testid="contact-channels"
      class="py-14 sm:py-20 bg-white dark:bg-[#0A1A2C] border-y border-slate-200/80 dark:border-slate-800"
    >
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div class="max-w-2xl space-y-2">
          <p class="text-xs font-bold uppercase tracking-[0.18em] text-[#0074C8] dark:text-sky-400">
            {{ ui.tx('Contact Channels', 'បណ្តាញទំនាក់ទំនង') }}
          </p>
          <h2 class="text-2xl sm:text-3xl font-black tracking-tight text-[#0B2A4A] dark:text-white">
            {{ ui.tx('Choose the Right Channel for Your Request', 'ជ្រើសរើសបណ្តាញដែលសមស្របសម្រាប់សំណើរបស់អ្នក') }}
          </h2>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <article
            v-for="ch in contactChannels"
            :key="ch.title"
            class="p-6 rounded-2xl bg-[#F8FAFC] dark:bg-[#0D2138] border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4"
          >
            <div class="space-y-3">
              <div class="w-10 h-10 rounded-xl bg-white dark:bg-[#132C4A] border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#0074C8] dark:text-sky-400">
                <component :is="ch.icon" class="w-5 h-5" />
              </div>
              <h3 class="text-sm sm:text-base font-extrabold text-[#0B2A4A] dark:text-white">
                {{ ch.title }}
              </h3>
              <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {{ ch.description }}
              </p>
            </div>
            <div class="pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-1 text-xs">
              <a :href="`mailto:${ch.email}`" class="block font-bold text-[#0074C8] dark:text-sky-400 hover:underline">
                {{ ch.email }}
              </a>
              <button
                type="button"
                class="text-slate-600 dark:text-slate-300 hover:text-[#0B2A4A] dark:hover:text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                @click="prefillInquiryType(ch.inquiryType)"
              >
                <span>{{ ui.tx('Use Contact Form', 'ប្រើទម្រង់ទំនាក់ទំនង') }}</span>
                <ArrowRight class="w-3 h-3" />
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- SECTION 5: LOCATION MAP -->
    <section data-testid="contact-map-section" class="py-14 sm:py-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div class="space-y-1.5">
            <p class="text-xs font-bold uppercase tracking-[0.18em] text-[#0074C8] dark:text-sky-400">
              {{ ui.tx('Visit Our Office', 'ទីតាំងការិយាល័យ') }}
            </p>
            <h2 class="text-2xl sm:text-3xl font-black tracking-tight text-[#0B2A4A] dark:text-white">
              {{ ui.tx('Phnom Penh Distribution Center', 'មជ្ឈមណ្ឌលចែកចាយភ្នំពេញ') }}
            </h2>
            <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {{ translateAddress(about.profile.address, ui.language) }}
            </p>
          </div>
          <a
            :href="about.profile.googleMapsUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B2A4A] hover:bg-[#133b66] text-white text-xs font-bold transition whitespace-nowrap self-start sm:self-auto"
          >
            <MapPin class="w-4 h-4 text-cyan-400" />
            <span>{{ ui.tx('Get Directions', 'បើកទិសដៅ') }}</span>
            <ExternalLink class="w-3.5 h-3.5" />
          </a>
        </div>

        <div class="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D2138] h-[340px] sm:h-[420px]">
          <iframe
            title="PLANEC Co., Ltd Phnom Penh Location Map"
            :src="about.profile.googleMapsEmbedUrl || 'https://maps.google.com/maps?q=11.4982,104.8812&z=15&output=embed'"
            class="w-full h-full border-0"
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </section>

    <!-- SECTION 6: CONTACT CTA -->
    <section class="pb-16 sm:pb-24">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="rounded-3xl planec-cta-card p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div class="space-y-2 max-w-2xl">
            <h2 class="text-2xl sm:text-3xl font-black tracking-tight planec-surface-title">
              {{ ui.tx('Your Technology Journey Starts Here', 'ដំណើរការបច្ចេកវិទ្យារបស់អ្នកចាប់ផ្តើមពីទីនេះ') }}
            </h2>
            <p class="text-sm planec-surface-body leading-relaxed">
              {{ ui.tx('Have questions about our products, reseller accounts, or solutions? Check our Knowledge Base or send our team an inquiry right away.', 'មានសំណួរអំពីផលិតផល គណនីលក់បន្ត ឬដំណោះស្រាយ? សូមពិនិត្យមជ្ឈមណ្ឌលចំណេះដឹង ឬផ្ញើសំណួរមកយើងភ្លាម។') }}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:via-[#0284c7] hover:to-[#0891b2] text-white text-sm font-extrabold shadow-[0_6px_18px_rgba(14,165,233,0.35)] transition cursor-pointer whitespace-nowrap"
              @click="scrollToForm"
            >
              <span>{{ ui.tx('Send Us Your Inquiry', 'ផ្ញើសំណួរមកយើង') }}</span>
              <ArrowUp class="w-4 h-4" />
            </button>
            <RouterLink
              to="/faq"
              class="inline-flex items-center gap-2 px-5 py-3 rounded-xl planec-secondary-btn text-sm font-bold whitespace-nowrap"
            >
              <span>{{ ui.tx('Browse FAQ', 'មើលសំណួរញឹកញាប់') }}</span>
            </RouterLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import {
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Handshake,
  Headset,
  Mail,
  MapPin,
  Package,
  Phone,
  Send,
} from 'lucide-vue-next';
import PageBannerCarousel from '../components/PageBannerCarousel.vue';
import TelegramContactLink from '../components/TelegramContactLink.vue';
import { PAGE_BANNERS } from '../data/pageBanners.js';
import { useAboutStore } from '../stores/about.js';
import { useAuthStore } from '../stores/auth.js';
import { useNotificationsStore } from '../stores/notifications.js';
import { useUiStore } from '../stores/ui.js';
import { INQUIRY_TYPES } from '../utils/about.js';
import { translateAddress, translateBusinessHours, translateInquiryType } from '../utils/i18n.js';

const about = useAboutStore();
const auth = useAuthStore();
const notificationsStore = useNotificationsStore();
const ui = useUiStore();
const route = useRoute();

const fullNameInputRef = ref(null);
const submitting = ref(false);
const submitError = ref('');
const submittedRecord = ref(null);
const fieldErrors = reactive({});

const form = reactive({
  fullName: '',
  companyName: '',
  email: '',
  phone: '',
  subject: '',
  inquiryType: 'General Inquiry',
  relatedPartNumber: '',
  message: '',
});

const contactChannels = computed(() => [
  {
    title: ui.tx('Sales & Product Inquiry', 'ផ្នែកលក់ & សំណួរផលិតផល'),
    description: ui.tx(
      'Product availability, SKU selection, and official project quotations.',
      'ការពិនិត្យស្តុកផលិតផល ការជ្រើសរើស SKU និងសម្រង់តម្លៃគម្រោងផ្លូវការ។'
    ),
    email: about.profile.emailSales,
    icon: Package,
    inquiryType: 'Product Inquiry',
  },
  {
    title: ui.tx('General Customer Support', 'ជំនួយអតិថិជនទូទៅ'),
    description: ui.tx(
      'General company inquiries, account guidance, and order follow-ups.',
      'សំណួរទូទៅអំពីក្រុមហ៊ុន ការណែនាំគណនី និងការតាមដានការបញ្ជាទិញ។'
    ),
    email: about.profile.emailInfo,
    icon: Headset,
    inquiryType: 'General Inquiry',
  },
  {
    title: ui.tx('Business Partnership', 'ភាពជាដៃគូអាជីវកម្ម'),
    description: ui.tx(
      'B2B reseller registration, system integrator collaboration, and brand distribution.',
      'ការចុះឈ្មោះដៃគូ Reseller B2B កិច្ចសហការអ្នកដំឡើងប្រព័ន្ធ និងការចែកចាយម៉ាកផលិតផល។'
    ),
    email: about.profile.emailSales,
    icon: Handshake,
    inquiryType: 'Business Partnership',
  },
  {
    title: ui.tx('Technical Documentation', 'ឯកសារបច្ចេកទេស'),
    description: ui.tx(
      'Requests for product datasheets, specification sheets, and technical references.',
      'សំណើសន្លឹកទិន្នន័យផលិតផល លក្ខណៈបច្ចេកទេស និងឯកសារយោង។'
    ),
    email: about.profile.emailInfo,
    icon: FileText,
    inquiryType: 'Technical Information',
  },
]);

function resetErrors() {
  Object.keys(fieldErrors).forEach((k) => delete fieldErrors[k]);
  submitError.value = '';
}

function clearForm() {
  form.fullName = '';
  form.companyName = '';
  form.email = '';
  form.phone = '';
  form.subject = '';
  form.inquiryType = 'General Inquiry';
  form.relatedPartNumber = '';
  form.message = '';
  resetErrors();
  submittedRecord.value = null;
}

function scrollToForm() {
  document.getElementById('inquiry-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  setTimeout(() => fullNameInputRef.value?.focus(), 300);
}

function prefillInquiryType(type) {
  if (INQUIRY_TYPES.includes(type)) {
    form.inquiryType = type;
  }
  scrollToForm();
}

async function handleSubmit() {
  resetErrors();
  submitting.value = true;
  try {
    const res = await about.submitContactInquiry({ ...form });
    if (!res.ok) {
      if (res.errors) {
        Object.assign(fieldErrors, res.errors);
        submitError.value = ui.tx(
          'Please review the highlighted fields below.',
          'សូមពិនិត្យមើលប្រអប់ដែលបានសម្គាល់ខាងក្រោមឡើងវិញ។'
        );
      } else {
        submitError.value =
          res.message ||
          ui.tx(
            'Unable to submit inquiry at this moment.',
            'មិនអាចផ្ញើសំណួរនៅពេលនេះបានទេ។ សូមសាកល្បងម្តងទៀត។'
          );
      }
      return;
    }

    submittedRecord.value = res.inquiry;
    notificationsStore.notifyUserInquiry(res.inquiry);
    ui.showToast(
      ui.tx(
        `Inquiry ${res.inquiry.referenceCode} submitted! Ready for Gmail & Telegram.`,
        `បានផ្ញើសំណួរ ${res.inquiry.referenceCode} ដោយជោគជ័យ!`
      )
    );
    form.subject = '';
    form.relatedPartNumber = '';
    form.message = '';
  } finally {
    submitting.value = false;
  }
}

onMounted(() => {
  about.loadPublicAbout();
  document.title = 'Contact Us | PLANEC Co., Ltd — Phnom Penh, Cambodia';

  if (auth.isAuthenticated && auth.user) {
    if (!form.fullName) form.fullName = auth.user.name || '';
    if (!form.email) form.email = auth.user.email || '';
    if (!form.companyName && auth.user.company) form.companyName = auth.user.company;
    if (!form.phone && auth.user.phone) form.phone = auth.user.phone;
  }

  const queryType = String(route.query.type || '');
  if (INQUIRY_TYPES.includes(queryType)) {
    form.inquiryType = queryType;
  }
  if (route.query.sku) {
    form.relatedPartNumber = String(route.query.sku);
  }
  if (route.query.subject) {
    form.subject = String(route.query.subject);
  }
});
</script>
