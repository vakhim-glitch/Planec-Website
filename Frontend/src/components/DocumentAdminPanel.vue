<template>
  <div
    class="document-management space-y-6"
    :class="{ 'document-management--dark': ui.darkMode }"
    data-testid="document-admin-panel"
  >
    <!-- Top Section Header -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="text-lg font-extrabold text-[#0B2A4A]">
          {{ ui.tx('Admin Document Upload & Management', 'ការគ្រប់គ្រង និងបញ្ចូលឯកសារផលិតផល') }}
        </h2>
        <p class="text-xs text-slate-600 mt-0.5">
          {{ ui.tx('Upload PDF datasheets, manuals, or spec sheets, attach direct vendor PDF links, or bulk import multiple SKUs.', 'បញ្ចូលសន្លឹកទិន្នន័យ PDF សៀវភៅណែនាំ ភ្ជាប់តំណ PDF ពីរោងចក្រ ឬនាំចូលច្រើន SKU ក្នុងពេលតែមួយ។') }}
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-2 text-xs">
        <span class="px-2.5 py-1 rounded-md bg-sky-50 border border-sky-200 text-[#0B2A4A] font-bold">
          {{ docStore.stats.available }} / {{ docStore.stats.total }} {{ ui.tx('PDFs Linked', 'PDF បានភ្ជាប់') }}
        </span>
        <span class="px-2.5 py-1 rounded-md bg-sky-50 border border-sky-200 text-sky-800 font-bold">
          {{ docStore.stats.missing }} {{ ui.tx('Missing', 'ខ្វះឯកសារ') }}
        </span>
        <button
          type="button"
          data-testid="open-doc-import-modal-btn"
          class="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:to-[#0891b2] text-white font-extrabold inline-flex items-center gap-1.5 shadow-xs transition cursor-pointer"
          @click="importModalOpen = true"
        >
          <FileUp class="w-3.5 h-3.5" />
          <span>{{ ui.tx('Import Documents File', 'នាំចូលឯកសារបញ្ជី') }}</span>
        </button>
        <button
          type="button"
          data-testid="export-docs-xlsx-btn"
          class="px-3 py-1.5 rounded-lg bg-[#0B2A4A] hover:bg-[#143d6b] text-white font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
          @click="handleExportCurrentXlsx"
        >
          <Download class="w-3.5 h-3.5 text-cyan-300" />
          <span>{{ ui.tx('Export (.xlsx)', 'ទាញយក (.xlsx)') }}</span>
        </button>
      </div>
    </div>

    <!-- Import Documents Success Feedback Banner -->
    <div
      v-if="importBannerMsg"
      role="status"
      data-testid="doc-import-success-banner"
      class="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-between gap-2"
    >
      <div class="flex items-center gap-2">
        <CheckCircle2 class="w-4 h-4 text-emerald-600 shrink-0" />
        <span>{{ importBannerMsg }}</span>
      </div>
      <button
        type="button"
        class="text-emerald-700 hover:underline text-[11px] font-extrabold cursor-pointer"
        @click="importBannerMsg = ''"
      >
        {{ ui.tx('Dismiss', 'បិទ') }}
      </button>
    </div>

    <!-- Panel Mode Switcher: Single Upload vs Bulk Import -->
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <!-- LEFT / TOP: Single Document Upload / Edit Form -->
      <div
        ref="formCardRef"
        class="xl:col-span-7 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden"
      >
        <div class="bg-[#0B2A4A] text-white px-5 py-3.5 flex items-center justify-between gap-3">
          <div class="flex items-center gap-2">
            <Upload class="w-4 h-4 text-sky-300" />
            <h3 class="text-sm font-bold tracking-wide">
              {{
                editingEntry
                  ? `${ui.tx('Edit Document', 'កែសម្រួលឯកសារ')} — ${editingEntry.partNumber}`
                  : ui.tx('Upload Product Document / Add PDF Link', 'បញ្ចូលឯកសារផលិតផល / បន្ថែមតំណ PDF')
              }}
            </h3>
          </div>
          <button
            v-if="editingEntry"
            type="button"
            class="px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
            @click="resetForm"
          >
            {{ ui.tx('Cancel Edit', 'បោះបង់ការកែ') }}
          </button>
        </div>

        <form class="p-5 space-y-4" @submit.prevent="handleSingleSubmit">
          <!-- Quick-pick Missing SKU helper -->
          <div
            v-if="!editingEntry && missingEntries.length > 0"
            class="p-3 rounded-lg bg-sky-50/80 border border-sky-200/80 flex flex-wrap items-center justify-between gap-2"
          >
            <span class="text-xs font-semibold text-[#0B2A4A]">
              {{ ui.tx('Quick-fill a product currently marked PDF Not Found', 'ជ្រើសផលិតផលដែលមិនទាន់មានឯកសារ PDF') }} ({{ missingEntries.length }}):
            </span>
            <select
              aria-label="Quick select missing SKU"
              class="px-2.5 py-1.5 text-xs rounded-md border border-sky-300 bg-white text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-sky-500"
              @change="quickFillMissing($event)"
            >
              <option value="">-- {{ ui.tx('Select missing Part Number', 'ជ្រើសលេខកូដដែលខ្វះ') }} --</option>
              <option v-for="m in missingEntries" :key="m.id" :value="m.partNumber">
                {{ m.partNumber }} ({{ m.brand }})
              </option>
            </select>
          </div>

          <!-- Row 1: Part Number & Brand -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="doc-part-number" class="block text-xs font-bold text-[#0B2A4A] mb-1">
                {{ ui.tx('Part Number', 'លេខកូដផលិតផល') }} <span class="text-rose-600">*</span>
              </label>
              <input
                id="doc-part-number"
                v-model="form.partNumber"
                list="planec-sku-datalist"
                required
                placeholder="e.g. N100.614 or 9F8LGYTS-4A1.0"
                class="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-[#0074C8] focus:ring-2 focus:ring-sky-500/20"
                @change="autoMatchBrandFromPart"
              />
              <datalist id="planec-sku-datalist">
                <option v-for="pn in docStore.partNumberSuggestions" :key="pn" :value="pn" />
              </datalist>
            </div>

            <div>
              <label for="doc-brand" class="block text-xs font-bold text-[#0B2A4A] mb-1">
                {{ ui.tx('Brand', 'ម៉ាកផលិតផល') }} <span class="text-rose-600">*</span>
              </label>
              <select
                id="doc-brand"
                v-model="form.brand"
                required
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-[#0074C8] focus:ring-2 focus:ring-sky-500/20"
              >
                <option v-for="b in docStore.availableBrands" :key="b" :value="b">
                  {{ b }}
                </option>
              </select>
            </div>
          </div>

          <!-- Row 2: Document Type & Source Mode -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="doc-type" class="block text-xs font-bold text-[#0B2A4A] mb-1">
                {{ ui.tx('Document Type', 'ប្រភេទឯកសារ') }} <span class="text-rose-600">*</span>
              </label>
              <select
                id="doc-type"
                v-model="form.documentType"
                required
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-[#0074C8] focus:ring-2 focus:ring-sky-500/20"
              >
                <option v-for="t in DOCUMENT_TYPES" :key="t" :value="t">
                  {{ t }}
                </option>
              </select>
            </div>

            <div>
              <span class="block text-xs font-bold text-[#0B2A4A] mb-1">{{ ui.tx('Source Method', 'វិធីបញ្ចូល') }}</span>
              <div class="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  class="px-3 py-2 rounded-lg text-xs font-bold border transition cursor-pointer flex items-center justify-center gap-1.5"
                  :class="
                    sourceMode === 'upload'
                      ? 'bg-[#0074C8] text-white border-[#0074C8]'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  "
                  @click="sourceMode = 'upload'"
                >
                  <FileUp class="w-3.5 h-3.5" />
                  <span>{{ ui.tx('PDF File', 'ឯកសារ PDF') }}</span>
                </button>
                <button
                  type="button"
                  class="px-3 py-2 rounded-lg text-xs font-bold border transition cursor-pointer flex items-center justify-center gap-1.5"
                  :class="
                    sourceMode === 'link'
                      ? 'bg-[#0074C8] text-white border-[#0074C8]'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  "
                  @click="sourceMode = 'link'"
                >
                  <Link2 class="w-3.5 h-3.5" />
                  <span>{{ ui.tx('Direct Link', 'តំណផ្ទាល់') }}</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Source Input: PDF File Upload -->
          <div v-if="sourceMode === 'upload'">
            <label for="doc-pdf-file" class="block text-xs font-bold text-[#0B2A4A] mb-1">
              {{ ui.tx('PDF File Upload', 'បញ្ចូលឯកសារ PDF') }} <span class="text-slate-500 font-normal">({{ ui.tx('PDF only, max 15 MB', 'PDF ប៉ុណ្ណោះ អតិបរមា 15 MB') }})</span>
            </label>
            <div
              class="relative border-2 border-dashed rounded-xl p-4 text-center transition"
              :class="
                isDraggingSingle
                  ? 'border-[#0074C8] bg-sky-50'
                  : 'border-slate-300 bg-slate-50/60 hover:border-sky-400'
              "
              @dragover.prevent="isDraggingSingle = true"
              @dragleave.prevent="isDraggingSingle = false"
              @drop.prevent="handleSingleDrop"
            >
              <input
                id="doc-pdf-file"
                ref="singleFileInputRef"
                type="file"
                accept=".pdf,application/pdf"
                class="sr-only"
                @change="handleSingleFileSelect"
              />
              <div v-if="selectedFile" class="flex items-center justify-between gap-3 bg-white px-3 py-2 rounded-lg border border-sky-200">
                <div class="flex items-center gap-2 min-w-0">
                  <FileText class="w-4 h-4 text-[#0074C8] shrink-0" />
                  <span class="text-xs font-bold text-slate-800 truncate">{{ selectedFile.name }}</span>
                  <span class="text-[11px] text-slate-500 shrink-0">({{ formatFileSize(selectedFile.size) }})</span>
                </div>
                <button
                  type="button"
                  class="text-xs font-bold text-rose-600 hover:underline cursor-pointer shrink-0"
                  @click="clearSingleFile"
                >
                  Remove
                </button>
              </div>
              <div v-else class="space-y-1.5">
                <FileUp class="w-6 h-6 text-[#0074C8] mx-auto" />
                <div class="text-xs text-slate-700">
                  {{ ui.tx('Drag & drop a PDF datasheet here, or', 'អូសទម្លាក់ឯកសារ PDF នៅទីនេះ ឬ') }}
                  <button
                    type="button"
                    class="font-bold text-[#0074C8] hover:underline cursor-pointer"
                    @click="singleFileInputRef?.click()"
                  >
                    {{ ui.tx('browse PDF file', 'ជ្រើសឯកសារ PDF') }}
                  </button>
                </div>
                <p class="text-[11px] text-slate-500">
                  {{ ui.tx('Tip: Filename like 9F8LGYTS-4A1.0.pdf auto-fills Part Number.', 'គន្លឹះ៖ ឈ្មោះឯកសារដូចជា 9F8LGYTS-4A1.0.pdf នឹងបំពេញលេខកូដស្វ័យប្រវត្តិ។') }}
                </p>
              </div>
            </div>
          </div>

          <!-- Source Input: Direct PDF Link -->
          <div v-else>
            <label for="doc-pdf-url" class="block text-xs font-bold text-[#0B2A4A] mb-1">
              {{ ui.tx('Direct PDF URL', 'តំណ PDF ផ្ទាល់') }} <span class="text-rose-600">*</span>
            </label>
            <input
              id="doc-pdf-url"
              v-model="form.pdfUrl"
              type="text"
              placeholder="https://vendor.com/datasheets/N100.614.pdf"
              class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-[#0074C8] focus:ring-2 focus:ring-sky-500/20"
            />
            <p class="text-[11px] text-slate-500 mt-1">
              {{ ui.tx('Supports verified https:// vendor links or local /assets/... PDF paths.', 'គាំទ្រតំណ https:// របស់រោងចក្រ ឬផ្លូវឯកសារ /assets/... PDF។') }}
            </p>
          </div>

          <!-- Validation / Status Banner -->
          <div
            v-if="formError"
            role="alert"
            class="px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700"
          >
            {{ formError }}
          </div>
          <div
            v-if="formSuccess"
            role="status"
            class="px-3.5 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800"
          >
            {{ formSuccess }}
          </div>

          <!-- Actions -->
          <div class="flex flex-wrap items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              class="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
              @click="resetForm"
            >
              {{ ui.tx('Clear', 'សម្អាត') }}
            </button>
            <button
              type="submit"
              :disabled="submitting"
              class="px-5 py-2 rounded-lg bg-[#0B2A4A] hover:bg-[#143d6b] disabled:opacity-60 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
            >
              <Save class="w-3.5 h-3.5" />
              <span>{{ submitting ? ui.tx('Saving...', 'កំពុងរក្សាទុក...') : editingEntry ? ui.tx('Update Document', 'ធ្វើបច្ចុប្បន្នភាពឯកសារ') : ui.tx('Save Document', 'រក្សាទុកឯកសារ') }}</span>
            </button>
          </div>
        </form>
      </div>

      <!-- RIGHT / SECOND: Bulk Upload & Bulk Link Import -->
      <div class="xl:col-span-5 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div class="bg-[#0B2A4A] text-white px-5 py-3.5 flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <Layers class="w-4 h-4 text-sky-300" />
            <h3 class="text-sm font-bold tracking-wide">{{ ui.tx('Bulk Upload / Bulk PDF Links', 'បញ្ចូលឯកសារ / តំណ PDF ច្រើន') }}</h3>
          </div>
        </div>

        <div class="p-5 space-y-4">
          <!-- Bulk mode toggle -->
          <div class="grid grid-cols-2 gap-2">
            <button
              type="button"
              class="px-3 py-2 rounded-lg text-xs font-bold border transition cursor-pointer"
              :class="
                bulkMode === 'files'
                  ? 'bg-sky-50 border-[#0074C8] text-[#0B2A4A]'
                  : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
              "
              @click="bulkMode = 'files'"
            >
              {{ ui.tx('Multi-PDF Upload', 'បញ្ចូល PDF ច្រើន') }}
            </button>
            <button
              type="button"
              class="px-3 py-2 rounded-lg text-xs font-bold border transition cursor-pointer"
              :class="
                bulkMode === 'links'
                  ? 'bg-sky-50 border-[#0074C8] text-[#0B2A4A]'
                  : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
              "
              @click="bulkMode = 'links'"
            >
              {{ ui.tx('Bulk Direct Links', 'តំណផ្ទាល់ច្រើន') }}
            </button>
          </div>

          <!-- Default Brand & Type for Bulk -->
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label for="bulk-brand" class="block text-[11px] font-bold text-[#0B2A4A] mb-1">
                {{ ui.tx('Default Brand', 'ម៉ាកលំនាំដើម') }}
              </label>
              <select
                id="bulk-brand"
                v-model="bulkBrand"
                class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-900"
              >
                <option v-for="b in docStore.availableBrands" :key="b" :value="b">{{ b }}</option>
              </select>
            </div>
            <div>
              <label for="bulk-type" class="block text-[11px] font-bold text-[#0B2A4A] mb-1">
                {{ ui.tx('Default Type', 'ប្រភេទលំនាំដើម') }}
              </label>
              <select
                id="bulk-type"
                v-model="bulkType"
                class="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-900"
              >
                <option v-for="t in DOCUMENT_TYPES" :key="t" :value="t">{{ t }}</option>
              </select>
            </div>
          </div>

          <!-- Bulk Mode A: Multi-PDF File Upload -->
          <div v-if="bulkMode === 'files'" class="space-y-3">
            <div class="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center bg-slate-50/60">
              <input
                ref="bulkFileInputRef"
                type="file"
                accept=".pdf,application/pdf"
                multiple
                class="sr-only"
                @change="handleBulkFilesSelect"
              />
              <button
                type="button"
                class="px-4 py-2 rounded-lg bg-[#0074C8] hover:bg-[#005fa3] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                @click="bulkFileInputRef?.click()"
              >
                <FileUp class="w-3.5 h-3.5" />
                <span>{{ ui.tx('Select Multiple PDFs', 'ជ្រើសឯកសារ PDF ច្រើន') }}</span>
              </button>
              <p class="text-[11px] text-slate-500 mt-2">
                {{ ui.tx('Filenames are automatically matched to Part Numbers (e.g. WM6406.pdf).', 'ឈ្មោះឯកសារនឹងផ្គូផ្គងទៅលេខកូដផលិតផលដោយស្វ័យប្រវត្តិ (ឧ. WM6406.pdf)។') }}
              </p>
            </div>

            <div v-if="bulkFiles.length > 0" class="max-h-36 overflow-y-auto divide-y divide-slate-200 border border-slate-200 rounded-lg bg-white text-xs">
              <div
                v-for="(f, i) in bulkFiles"
                :key="`${f.name}-${i}`"
                class="px-3 py-2 flex items-center justify-between gap-2"
              >
                <div class="min-w-0">
                  <div class="font-mono font-bold text-[#0B2A4A] truncate">
                    {{ inferPartNumberFromFilename(f.name) || f.name }}
                  </div>
                  <div class="text-[11px] text-slate-500 truncate">
                    {{ f.name }} · {{ formatFileSize(f.size) }}
                  </div>
                </div>
                <button
                  type="button"
                  class="text-rose-600 font-bold text-[11px] hover:underline cursor-pointer shrink-0"
                  @click="bulkFiles.splice(i, 1)"
                >
                  Remove
                </button>
              </div>
            </div>

            <button
              type="button"
              :disabled="bulkFiles.length === 0 || bulkSubmitting"
              class="w-full py-2.5 rounded-lg bg-[#0B2A4A] hover:bg-[#143d6b] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
              @click="submitBulkFiles"
            >
              {{ bulkSubmitting ? 'Uploading...' : `Upload ${bulkFiles.length} PDF File(s)` }}
            </button>
          </div>

          <!-- Bulk Mode B: Bulk Direct Links Textarea -->
          <div v-else class="space-y-3">
            <div class="flex items-center justify-between">
              <label for="bulk-links-textarea" class="text-[11px] font-bold text-[#0B2A4A]">
                One per line: Part Number, Brand, Type, PDF URL
              </label>
              <button
                type="button"
                class="text-[11px] font-bold text-[#0074C8] hover:underline cursor-pointer"
                @click="loadBulkSample"
              >
                Insert Example
              </button>
            </div>
            <textarea
              id="bulk-links-textarea"
              v-model="bulkLinksText"
              rows="5"
              placeholder="WM6406, Finen, Datasheet, https://example.com/WM6406.pdf&#10;BP-1U, Finen, Spec Sheet, https://example.com/BP-1U.pdf"
              class="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-[#0074C8] focus:ring-2 focus:ring-sky-500/20"
            />
            <div class="flex items-center justify-between text-[11px]">
              <span class="text-slate-600 font-semibold">
                Valid lines detected:
                <strong class="text-[#0074C8]">{{ bulkParsedPreview.rows.length }}</strong>
              </span>
              <span v-if="bulkParsedPreview.errors.length > 0" class="text-rose-600 font-semibold">
                {{ bulkParsedPreview.errors.length }} issue(s)
              </span>
            </div>
            <div
              v-if="bulkParsedPreview.errors.length > 0"
              class="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-[11px] text-rose-700 space-y-0.5 max-h-24 overflow-y-auto"
            >
              <div v-for="(err, idx) in bulkParsedPreview.errors" :key="idx">{{ err }}</div>
            </div>
            <button
              type="button"
              :disabled="bulkParsedPreview.rows.length === 0 || bulkSubmitting"
              class="w-full py-2.5 rounded-lg bg-[#0B2A4A] hover:bg-[#143d6b] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
              @click="submitBulkLinks"
            >
              {{ bulkSubmitting ? 'Importing...' : `Import ${bulkParsedPreview.rows.length} PDF Link(s)` }}
            </button>
          </div>

          <!-- Bulk Feedback Message -->
          <div
            v-if="bulkMessage"
            role="status"
            class="px-3 py-2 rounded-lg text-xs font-semibold border"
            :class="
              bulkMessageError
                ? 'bg-rose-50 border-rose-200 text-rose-700'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
            "
          >
            {{ bulkMessage }}
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Management Table: Edit or Delete Documents -->
    <div class="document-manager-card">
      <div class="document-manager-header">
        <div class="document-manager-heading">
          <div class="document-manager-icon" aria-hidden="true">
            <FileText class="w-5 h-5" />
          </div>
          <div>
            <h3 class="document-manager-title">
              {{ ui.tx('Manage Product Documents', 'គ្រប់គ្រងឯកសារផលិតផល') }}
              ({{ docStore.stats.total }})
            </h3>
            <p class="document-manager-description">
              {{ ui.tx('Edit document links, replace PDFs, or delete a document (catalog SKUs revert to "PDF Not Found").', 'កែសម្រួលតំណឯកសារ ប្តូរ PDF ឬលុបឯកសារ។') }}
            </p>
          </div>
        </div>
        <div class="document-manager-updated" aria-label="Last updated">
          <Clock3 class="w-3.5 h-3.5" />
          <span>{{ ui.tx('Last updated', 'បានធ្វើបច្ចុប្បន្នភាព') }}: {{ lastUpdatedLabel }}</span>
        </div>

        <div class="document-manager-filters">
          <label class="document-search-field">
            <Search class="document-search-icon w-4 h-4" aria-hidden="true" />
            <input
              v-model="manageSearch"
              type="search"
              aria-label="Filter managed documents"
              :placeholder="ui.tx('Search Part Number or Brand...', 'ស្វែងរកលេខកូដ ឬម៉ាក...')"
            />
          </label>
          <select
            v-model="manageBrand"
            aria-label="Filter managed documents by brand"
            class="document-filter-select"
          >
            <option value="ALL">{{ ui.tx('All Brands', 'ម៉ាកទាំងអស់') }}</option>
            <option v-for="b in docStore.directoryBrandOptions" :key="b" :value="b">{{ b }}</option>
          </select>
          <select
            v-model="manageStatus"
            aria-label="Filter managed documents by status"
            class="document-filter-select"
          >
            <option value="all">{{ ui.tx('All Status', 'ស្ថានភាពទាំងអស់') }}</option>
            <option value="available">{{ ui.tx('Has PDF', 'មានឯកសារ PDF') }}</option>
            <option value="missing">{{ ui.tx('PDF Not Found', 'មិនមាន PDF') }}</option>
          </select>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="document-table-head">
              <th class="px-4 py-3">{{ ui.tx('Part Number', 'លេខកូដ') }}</th>
              <th class="px-4 py-3">{{ ui.tx('Brand', 'ម៉ាក') }}</th>
              <th class="px-4 py-3">{{ ui.tx('Type', 'ប្រភេទ') }}</th>
              <th class="px-4 py-3">{{ ui.tx('Document Status', 'ស្ថានភាពឯកសារ') }}</th>
              <th class="px-4 py-3 text-right">{{ ui.tx('Actions', 'សកម្មភាព') }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200">
            <tr
              v-for="row in paginatedManagedRows"
              :key="row.id"
              class="document-table-row"
            >
              <td data-label="Part Number" class="px-4 py-3 font-mono font-bold">
                {{ row.partNumber }}
              </td>
              <td data-label="Brand" class="px-4 py-3 font-medium">
                {{ row.brand }}
              </td>
              <td data-label="Type" class="px-4 py-3">
                <span class="document-type-badge">
                  {{ row.documentType }}
                </span>
              </td>
              <td data-label="Document Status" class="px-4 py-3">
                <span
                  v-if="row.pdfUrl && isSafeDocumentUrl(row.pdfUrl)"
                  class="document-status document-status--available"
                >
                  <CheckCircle2 class="w-4 h-4 shrink-0" />
                  <span>{{ row.sourceKind === 'upload' ? ui.tx('Uploaded PDF', 'PDF បានបញ្ចូល') : ui.tx('Direct PDF Link', 'តំណ PDF ផ្ទាល់') }}</span>
                </span>
                <span v-else class="document-status document-status--missing">{{ ui.tx('PDF Not Found', 'មិនមាន PDF') }}</span>
              </td>
              <td data-label="Actions" class="document-actions px-4 py-3 text-right whitespace-nowrap">
                <a
                  v-if="row.pdfUrl && isSafeDocumentUrl(row.pdfUrl)"
                  :href="row.pdfUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  :aria-label="`Read PDF for ${row.partNumber}`"
                  class="document-action document-action--read"
                >
                  <ExternalLink class="w-3.5 h-3.5" />
                  {{ ui.tx('Read PDF', 'អាន PDF') }}
                </a>
                <button
                  type="button"
                  :aria-label="`Edit document for ${row.partNumber}`"
                  class="document-action document-action--edit"
                  @click="startEdit(row)"
                >
                  <Pencil class="w-3.5 h-3.5" />
                  {{ row.pdfUrl ? ui.tx('Edit', 'កែ') : ui.tx('Attach PDF', 'ភ្ជាប់ PDF') }}
                </button>
                <button
                  v-if="row.pdfUrl || !row.isCatalogSku"
                  type="button"
                  :aria-label="`Delete document for ${row.partNumber}`"
                  class="document-action document-action--delete"
                  @click="handleDelete(row)"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                  {{ ui.tx('Delete', 'លុប') }}
                </button>
              </td>
            </tr>
            <tr v-if="filteredManagedRows.length === 0">
              <td colspan="5" class="document-empty-state px-4 py-8 text-center">
                {{ ui.tx('No product documents match your filter.', 'មិនមានឯកសារផលិតផលត្រូវនឹងតម្រងទេ។') }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination Footer -->
      <div
        v-if="filteredManagedRows.length > managePageSize"
        class="document-pagination px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
      >
        <span>
          {{ ui.tx(`Showing ${(managePage - 1) * managePageSize + 1}–${Math.min(managePage * managePageSize, filteredManagedRows.length)} of ${filteredManagedRows.length}`, `បង្ហាញ ${(managePage - 1) * managePageSize + 1}–${Math.min(managePage * managePageSize, filteredManagedRows.length)} ក្នុងចំណោម ${filteredManagedRows.length}`) }}
        </span>
        <div class="flex items-center gap-1.5">
          <button
            type="button"
            :disabled="managePage <= 1"
            class="px-3 py-1 rounded-md border border-slate-300 bg-white disabled:opacity-40 font-semibold cursor-pointer"
            @click="managePage -= 1"
          >
            {{ ui.tx('Previous', 'មុន') }}
          </button>
          <span class="px-2 font-bold text-[#0B2A4A]">{{ ui.tx(`Page ${managePage} / ${manageTotalPages}`, `ទំព័រ ${managePage} / ${manageTotalPages}`) }}</span>
          <button
            type="button"
            :disabled="managePage >= manageTotalPages"
            class="px-3 py-1 rounded-md border border-slate-300 bg-white disabled:opacity-40 font-semibold cursor-pointer"
            @click="managePage += 1"
          >
            {{ ui.tx('Next', 'បន្ទាប់') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Import Documents File Modal (.pdf / .xlsx / .csv / .json) -->
    <DocumentImportModal
      :open="importModalOpen"
      :existing-docs="docStore.entries"
      :existing-products="catalogStore.products"
      :applying="applyingFileImport"
      @close="importModalOpen = false"
      @apply="handleApplyDocumentFileImport"
      @download-template-xlsx="handleDownloadTemplateXlsx"
      @download-template-csv="handleDownloadTemplateCsv"
      @export-current-xlsx="handleExportCurrentXlsx"
    />
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import {
  CheckCircle2,
  Clock3,
  Download,
  ExternalLink,
  FileText,
  FileUp,
  Layers,
  Link2,
  Pencil,
  Save,
  Search,
  Trash2,
  Upload,
} from 'lucide-vue-next';
import DocumentImportModal from './DocumentImportModal.vue';
import { useDocumentsStore } from '../stores/documents.js';
import { useCatalogStore } from '../stores/catalog.js';
import { useUiStore } from '../stores/ui.js';
import {
  DOCUMENT_TYPES,
  filterDocumentDirectory,
  formatFileSize,
  inferPartNumberFromFilename,
  isSafeDocumentUrl,
  parseBulkDocumentLinks,
  validatePdfFile,
} from '../utils/documents.js';
import {
  buildDocumentsExportReportConfig,
  buildDocumentsTemplateReportConfig,
} from '../utils/documentFileImport.js';
import { exportBrandedCsv, exportStyledXlsx } from '../utils/styledSpreadsheetExport.js';

const docStore = useDocumentsStore();
const catalogStore = useCatalogStore();
const ui = useUiStore();

const importModalOpen = ref(false);
const applyingFileImport = ref(false);
const importBannerMsg = ref('');

const formCardRef = ref(null);
const singleFileInputRef = ref(null);
const bulkFileInputRef = ref(null);

const editingEntry = ref(null);
const sourceMode = ref('upload'); // 'upload' | 'link'
const selectedFile = ref(null);
const isDraggingSingle = ref(false);
const submitting = ref(false);
const formError = ref('');
const formSuccess = ref('');

const form = reactive({
  partNumber: '',
  brand: 'Siemon',
  documentType: 'Datasheet',
  pdfUrl: '',
});

// Bulk state
const bulkMode = ref('files'); // 'files' | 'links'
const bulkBrand = ref('Finen');
const bulkType = ref('Datasheet');
const bulkFiles = ref([]);
const bulkLinksText = ref('');
const bulkSubmitting = ref(false);
const bulkMessage = ref('');
const bulkMessageError = ref(false);

// Manage table state
const manageSearch = ref('');
const manageBrand = ref('ALL');
const manageStatus = ref('all');
const managePage = ref(1);
const managePageSize = 15;

function formatLastUpdated(date) {
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

const lastUpdatedLabel = ref(formatLastUpdated(new Date()));

const missingEntries = computed(() =>
  docStore.entries.filter((e) => !e.pdfUrl || !isSafeDocumentUrl(e.pdfUrl))
);

const bulkParsedPreview = computed(() =>
  parseBulkDocumentLinks(bulkLinksText.value, bulkBrand.value, bulkType.value)
);

const filteredManagedRows = computed(() =>
  filterDocumentDirectory(docStore.entries, {
    search: manageSearch.value,
    brand: manageBrand.value,
    status: manageStatus.value,
  })
);

const manageTotalPages = computed(() =>
  Math.max(1, Math.ceil(filteredManagedRows.value.length / managePageSize))
);

const paginatedManagedRows = computed(() => {
  const start = (managePage.value - 1) * managePageSize;
  return filteredManagedRows.value.slice(start, start + managePageSize);
});

watch([manageSearch, manageBrand, manageStatus], () => {
  managePage.value = 1;
});

watch(
  () => docStore.entries,
  () => {
    lastUpdatedLabel.value = formatLastUpdated(new Date());
  },
  { deep: true }
);

function quickFillMissing(event) {
  const pn = event.target.value;
  if (!pn) return;
  const match = docStore.entries.find((e) => e.partNumber === pn);
  if (match) {
    form.partNumber = match.partNumber;
    form.brand = match.brand;
    form.documentType = match.documentType || 'Datasheet';
    formError.value = '';
    formSuccess.value = '';
  }
  event.target.value = '';
}

function autoMatchBrandFromPart() {
  const clean = form.partNumber.trim().toLowerCase();
  if (!clean) return;
  const match = docStore.entries.find((e) => e.partNumber.toLowerCase() === clean);
  if (match?.brand) {
    form.brand = match.brand;
  }
}

function applySingleFile(file) {
  formError.value = '';
  const check = validatePdfFile(file);
  if (!check.valid) {
    formError.value = check.error;
    selectedFile.value = null;
    return;
  }
  selectedFile.value = file;
  if (!form.partNumber.trim()) {
    const inferred = inferPartNumberFromFilename(file.name);
    if (inferred) {
      form.partNumber = inferred;
      autoMatchBrandFromPart();
    }
  }
}

function handleSingleFileSelect(event) {
  const file = event.target.files?.[0];
  if (file) applySingleFile(file);
}

function handleSingleDrop(event) {
  isDraggingSingle.value = false;
  const file = event.dataTransfer?.files?.[0];
  if (file) applySingleFile(file);
}

function clearSingleFile() {
  selectedFile.value = null;
  if (singleFileInputRef.value) singleFileInputRef.value.value = '';
}

function resetForm() {
  editingEntry.value = null;
  form.partNumber = '';
  form.brand = 'Siemon';
  form.documentType = 'Datasheet';
  form.pdfUrl = '';
  clearSingleFile();
  formError.value = '';
  formSuccess.value = '';
}

function startEdit(row) {
  editingEntry.value = row;
  form.partNumber = row.partNumber;
  form.brand = row.brand;
  form.documentType = row.documentType || 'Datasheet';
  form.pdfUrl = row.pdfUrl && !row.pdfUrl.startsWith('blob:') ? row.pdfUrl : '';
  sourceMode.value = row.pdfUrl ? 'link' : 'upload';
  clearSingleFile();
  formError.value = '';
  formSuccess.value = '';
  formCardRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function handleSingleSubmit() {
  formError.value = '';
  formSuccess.value = '';

  if (!form.partNumber.trim()) {
    formError.value = 'Part Number is required.';
    return;
  }
  if (sourceMode.value === 'upload' && !selectedFile.value) {
    formError.value = 'Please choose a PDF file to upload, or switch to Direct Link.';
    return;
  }
  if (sourceMode.value === 'link' && !isSafeDocumentUrl(form.pdfUrl)) {
    formError.value = 'Please enter a valid https:// PDF URL (or /assets/... path).';
    return;
  }

  submitting.value = true;
  try {
    const saved = await docStore.saveDocument({
      partNumber: form.partNumber.trim(),
      brand: form.brand,
      documentType: form.documentType,
      file: sourceMode.value === 'upload' ? selectedFile.value : null,
      pdfUrl: sourceMode.value === 'link' ? form.pdfUrl.trim() : '',
      editingId: editingEntry.value?.id || null,
    });
    const actionLabel = editingEntry.value ? 'updated' : 'saved';
    resetForm();
    formSuccess.value = `Document for ${saved.partNumber} (${saved.brand} · ${saved.documentType}) ${actionLabel} successfully.`;
  } catch (err) {
    formError.value = err?.message || 'Unable to save document. Please check your inputs.';
  } finally {
    submitting.value = false;
  }
}

function handleBulkFilesSelect(event) {
  bulkMessage.value = '';
  bulkMessageError.value = false;
  const incoming = Array.from(event.target.files || []);
  const invalid = [];
  for (const f of incoming) {
    const check = validatePdfFile(f);
    if (check.valid) {
      bulkFiles.value.push(f);
    } else {
      invalid.push(`${f.name}: ${check.error}`);
    }
  }
  if (invalid.length > 0) {
    bulkMessage.value = invalid.join(' | ');
    bulkMessageError.value = true;
  }
  if (bulkFileInputRef.value) bulkFileInputRef.value.value = '';
}

async function submitBulkFiles() {
  if (bulkFiles.value.length === 0) return;
  bulkSubmitting.value = true;
  bulkMessage.value = '';
  bulkMessageError.value = false;
  try {
    const { imported, errors } = await docStore.bulkUploadPdfFiles(bulkFiles.value, {
      brand: bulkBrand.value,
      documentType: bulkType.value,
    });
    bulkFiles.value = [];
    bulkMessage.value =
      errors.length > 0
        ? `Uploaded ${imported.length} PDF(s) with ${errors.length} skipped file(s).`
        : `Successfully uploaded ${imported.length} PDF document(s) to the directory.`;
    bulkMessageError.value = imported.length === 0 && errors.length > 0;
  } finally {
    bulkSubmitting.value = false;
  }
}

function loadBulkSample() {
  bulkLinksText.value = [
    'WM6406, Finen, Datasheet, /assets/aistudio/PLANEC_Product_Documentation_Directory_updated_f712abd2.pdf',
    'BP-1U, Finen, Spec Sheet, /assets/aistudio/PLANEC_Product_Documentation_Directory_updated_f712abd2.pdf',
  ].join('\n');
}

async function submitBulkLinks() {
  const { rows } = bulkParsedPreview.value;
  if (rows.length === 0) return;
  bulkSubmitting.value = true;
  bulkMessage.value = '';
  bulkMessageError.value = false;
  try {
    const { imported } = await docStore.bulkImportLinks(rows);
    bulkLinksText.value = '';
    bulkMessage.value = `Successfully imported ${imported.length} PDF link(s) into the directory.`;
  } finally {
    bulkSubmitting.value = false;
  }
}

async function handleApplyDocumentFileImport({ rows, syncCatalog, fileName }) {
  if (!Array.isArray(rows) || rows.length === 0) return;
  applyingFileImport.value = true;
  try {
    const { imported, createdCatalogSkus } = await docStore.bulkImportDirectoryRows(rows, {
      syncCatalog,
      catalogStore,
    });
    importModalOpen.value = false;
    const skuNote =
      createdCatalogSkus.length > 0
        ? ` and added ${createdCatalogSkus.length} new SKU(s) to the Shop Catalog (Wait for Update)`
        : '';
    importBannerMsg.value = `Imported ${imported.length} product document(s) from ${fileName || 'file'}${skuNote}.`;
  } finally {
    applyingFileImport.value = false;
  }
}

async function handleExportCurrentXlsx() {
  const config = buildDocumentsExportReportConfig(docStore.entries);
  await exportStyledXlsx(config);
}

async function handleDownloadTemplateXlsx() {
  const config = buildDocumentsTemplateReportConfig();
  await exportStyledXlsx(config);
}

function handleDownloadTemplateCsv() {
  const config = buildDocumentsTemplateReportConfig();
  exportBrandedCsv(config);
}

async function handleDelete(row) {
  await docStore.deleteDocument(row.id);
  if (editingEntry.value?.id === row.id) {
    resetForm();
  }
  formSuccess.value = row.isCatalogSku
    ? `Removed PDF for ${row.partNumber}. It now displays "PDF Not Found".`
    : `Deleted document record for ${row.partNumber}.`;
}
</script>

<style scoped>
.document-management {
  --dm-page-bg: #f8fafc;
  --dm-card: #ffffff;
  --dm-card-border: #dbe3ec;
  --dm-header: #eef5fb;
  --dm-header-border: #d7e2ec;
  --dm-heading: #0b2a4a;
  --dm-text: #1e293b;
  --dm-muted: #64748b;
  --dm-row: #ffffff;
  --dm-row-alt: #f7fafd;
  --dm-row-hover: #edf6ff;
  --dm-table-head: #e8f2fb;
  --dm-table-head-text: #0b2a4a;
  --dm-input: #ffffff;
  --dm-input-border: #cbd5e1;
  --dm-badge: #edf2f7;
  --dm-badge-border: #d9e2ec;
  --dm-badge-text: #334155;
  --dm-shadow: 0 12px 32px rgba(15, 42, 74, 0.08);
  --dm-blue: #0074c8;
  --dm-green: #059669;
  --dm-red: #dc2626;
}

.document-management.document-management--dark {
  --dm-page-bg: #071629;
  --dm-card: #0d1e35;
  --dm-card-border: #1e3554;
  --dm-header: #0f2948;
  --dm-header-border: #294767;
  --dm-heading: #ffffff;
  --dm-text: #f8fafc;
  --dm-muted: #a7b5c6;
  --dm-row: #0d1e35;
  --dm-row-alt: #10243e;
  --dm-row-hover: #153452;
  --dm-table-head: #102d50;
  --dm-table-head-text: #ffffff;
  --dm-input: #09182b;
  --dm-input-border: #294767;
  --dm-badge: #173454;
  --dm-badge-border: #2a4a69;
  --dm-badge-text: #dbeafe;
  --dm-shadow: 0 16px 36px rgba(2, 8, 23, 0.28);
  --dm-blue: #38aef5;
  --dm-green: #4ade80;
  --dm-red: #fb7185;
}

.document-manager-card {
  overflow: hidden;
  border: 1px solid var(--dm-card-border);
  border-radius: 14px;
  background: var(--dm-card);
  box-shadow: var(--dm-shadow);
  transition: background-color 240ms ease, border-color 240ms ease, box-shadow 240ms ease;
}

.document-manager-header {
  display: grid;
  grid-template-columns: minmax(260px, 1fr) auto;
  align-items: center;
  gap: 14px 24px;
  padding: 18px 20px 16px;
  border-bottom: 1px solid var(--dm-header-border);
  background: var(--dm-header);
  transition: background-color 240ms ease, border-color 240ms ease;
}

.document-manager-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.document-manager-icon {
  display: grid;
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
  place-items: center;
  border: 1px solid color-mix(in srgb, var(--dm-blue) 35%, transparent);
  border-radius: 10px;
  color: var(--dm-blue);
  background: color-mix(in srgb, var(--dm-blue) 10%, transparent);
}

.document-manager-title {
  margin: 0;
  color: var(--dm-heading);
  font-size: 17px;
  line-height: 1.25;
  font-weight: 800;
  letter-spacing: -0.01em;
}

.document-manager-description {
  margin: 4px 0 0;
  color: var(--dm-muted);
  font-size: 12px;
  line-height: 1.5;
}

.document-manager-updated {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  justify-self: end;
  color: var(--dm-muted);
  font-size: 11px;
  white-space: nowrap;
}

.document-manager-filters {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  gap: 10px;
}

.document-search-field {
  position: relative;
  width: 290px;
  max-width: 100%;
}

.document-search-field input,
.document-filter-select {
  height: 40px;
  border: 1px solid var(--dm-input-border);
  border-radius: 8px;
  background: var(--dm-input);
  color: var(--dm-text);
  font-size: 12px;
  outline: none;
  transition: border-color 180ms ease, box-shadow 180ms ease, background-color 240ms ease;
}

.document-search-field input {
  width: 100%;
  padding: 0 12px 0 38px;
}

.document-search-icon {
  position: absolute;
  left: 13px;
  top: 50%;
  z-index: 1;
  transform: translateY(-50%);
  color: var(--dm-muted);
}

.document-filter-select {
  min-width: 150px;
  padding: 0 34px 0 12px;
  cursor: pointer;
}

.document-search-field input:focus,
.document-filter-select:focus {
  border-color: var(--dm-blue);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dm-blue) 18%, transparent);
}

.document-table-head {
  height: 48px;
  background: var(--dm-table-head);
  color: var(--dm-table-head-text);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.055em;
  text-transform: uppercase;
}

.document-table-row {
  background: var(--dm-row);
  color: var(--dm-text);
  border-bottom: 1px solid var(--dm-card-border);
  transition: background-color 150ms ease, color 240ms ease;
}

.document-table-row:nth-child(even) {
  background: var(--dm-row-alt);
}

.document-table-row:hover {
  background: var(--dm-row-hover);
}

.document-type-badge {
  display: inline-flex;
  min-height: 26px;
  align-items: center;
  border: 1px solid var(--dm-badge-border);
  border-radius: 6px;
  background: var(--dm-badge);
  padding: 3px 9px;
  color: var(--dm-badge-text);
  font-size: 11px;
  font-weight: 700;
}

.document-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 700;
}

.document-status--available {
  color: var(--dm-green);
}

.document-status--missing {
  color: var(--dm-muted);
  font-style: italic;
  font-weight: 600;
}

.document-actions {
  display: table-cell;
}

.document-action {
  display: inline-flex;
  height: 34px;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-left: 7px;
  border-radius: 7px;
  padding: 0 11px;
  font-size: 12px;
  font-weight: 800;
  text-decoration: none;
  cursor: pointer;
  transition: transform 150ms ease, background-color 150ms ease, border-color 150ms ease, color 150ms ease, box-shadow 150ms ease;
}

.document-action:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dm-blue) 25%, transparent);
}

.document-action:active {
  transform: translateY(1px);
}

.document-action--read {
  border: 1px solid var(--dm-blue);
  background: var(--dm-blue);
  color: #ffffff;
}

.document-action--read:hover {
  filter: brightness(1.08);
  box-shadow: 0 5px 14px color-mix(in srgb, var(--dm-blue) 24%, transparent);
}

.document-action--edit {
  border: 1px solid var(--dm-blue);
  background: transparent;
  color: var(--dm-blue);
}

.document-action--edit:hover {
  background: color-mix(in srgb, var(--dm-blue) 12%, transparent);
}

.document-action--delete {
  border: 1px solid var(--dm-red);
  background: transparent;
  color: var(--dm-red);
}

.document-action--delete:hover {
  background: color-mix(in srgb, var(--dm-red) 12%, transparent);
}

.document-empty-state {
  color: var(--dm-muted);
  background: var(--dm-row);
}

.document-pagination {
  border-top: 1px solid var(--dm-card-border);
  background: var(--dm-row-alt);
  color: var(--dm-muted);
  transition: background-color 240ms ease, border-color 240ms ease;
}

.document-pagination button {
  border-color: var(--dm-input-border) !important;
  background: var(--dm-input) !important;
  color: var(--dm-text) !important;
  transition: background-color 150ms ease, border-color 150ms ease;
}

.document-pagination button:not(:disabled):hover {
  border-color: var(--dm-blue) !important;
}

.document-pagination span {
  color: var(--dm-text);
}

@media (max-width: 900px) {
  .document-manager-header {
    grid-template-columns: 1fr;
  }

  .document-manager-updated {
    justify-self: start;
  }

  .document-manager-filters {
    flex-wrap: wrap;
  }

  .document-search-field {
    width: 100%;
  }

  .document-filter-select {
    flex: 1 1 180px;
  }
}

@media (max-width: 640px) {
  .document-manager-header {
    padding: 16px;
  }

  .document-manager-heading {
    align-items: flex-start;
  }

  .document-manager-icon {
    width: 36px;
    height: 36px;
    flex-basis: 36px;
  }

  .document-filter-select {
    width: 100%;
  }

  .document-manager-card table,
  .document-manager-card tbody,
  .document-manager-card tr,
  .document-manager-card td {
    display: block;
  }

  .document-manager-card thead {
    display: none;
  }

  .document-table-row {
    padding: 10px 16px;
  }

  .document-table-row td {
    display: flex;
    min-height: 42px;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 0;
    text-align: right;
  }

  .document-table-row td::before {
    content: attr(data-label);
    color: var(--dm-muted);
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }

  .document-actions {
    flex-wrap: wrap;
  }

  .document-action {
    margin: 4px 0 4px 6px;
  }
}
</style>
