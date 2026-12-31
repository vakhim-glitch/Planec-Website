<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-import-modal-title"
      data-testid="shop-import-modal"
      @click.self="handleClose"
    >
      <div class="w-full max-w-5xl max-h-[92vh] rounded-2xl bg-white dark:bg-[#0D1E33] border border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col overflow-hidden">
        <!-- Header -->
        <div class="px-5 py-4 bg-[#0B2A4A] text-white flex items-center justify-between gap-3 shrink-0">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-9 h-9 rounded-xl bg-cyan-400/20 border border-cyan-400/40 text-cyan-300 flex items-center justify-center shrink-0">
              <FileUp class="w-4.5 h-4.5" />
            </div>
            <div class="min-w-0">
              <h2 id="shop-import-modal-title" class="text-sm sm:text-base font-black truncate">
                {{ ui.tx('Import Shop (.xlsx) — Add New Products & Bulk Update', 'នាំចូលហាងទំនិញ (.xlsx) — បន្ថែមផលិតផលថ្មី និងកែសម្រួលស្តុក/តម្លៃ') }}
              </h2>
              <p class="text-[11px] text-sky-200/90 truncate">
                {{
                  ui.tx(
                    'Add new SKUs or update existing stock, prices, brand, category, unit, MOQ & availability from Excel (.xlsx / .csv).',
                    'បន្ថែមផលិតផលថ្មី ឬធ្វើបច្ចុប្បន្នភាពស្តុក តម្លៃ ម៉ាក ប្រភេទ ឯកតា MOQ និងស្ថានភាពពីឯកសារ Excel (.xlsx / .csv)។'
                  )
                }}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close import modal"
            class="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer shrink-0"
            @click="handleClose"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Body -->
        <div class="p-5 overflow-y-auto space-y-4 flex-1">
          <!-- Quick Workflow Guide & Template / Export Helpers -->
          <div class="p-3.5 rounded-xl bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/30 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div class="text-xs text-slate-700 dark:text-sky-100 leading-relaxed space-y-1">
              <div class="font-extrabold text-[#0B2A4A] dark:text-cyan-300">
                {{ ui.tx('Supported Columns (Add New Products & Update Existing SKUs)', 'ជួរឈរដែលគាំទ្រ (បន្ថែមផលិតផលថ្មី និងកែប្រែផលិតផលមានស្រាប់)') }}
              </div>
              <p class="text-[11px]">
                {{
                  ui.tx(
                    'Part Number · Product Description · Brand · Category · Unit · MOQ · Stock Qty · Availability · List Price (USD) · Reseller Price (USD)',
                    'Part Number · Product Description · Brand · Category · Unit · MOQ · Stock Qty · Availability · List Price (USD) · Reseller Price (USD)'
                  )
                }}
              </p>
            </div>
            <div class="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                data-testid="shop-import-blank-template-btn"
                class="px-3 py-2 rounded-xl border border-sky-300 dark:border-cyan-500/40 bg-white dark:bg-[#09182B] hover:bg-sky-100/70 dark:hover:bg-sky-900/40 text-[#0B2A4A] dark:text-cyan-300 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
                @click="$emit('download-blank-template')"
              >
                <FilePlus2 class="w-3.5 h-3.5" />
                <span>{{ ui.tx('New Product Template (.xlsx)', 'ទាញយកគំរូបន្ថែមថ្មី (.xlsx)') }}</span>
              </button>
              <button
                type="button"
                class="px-3 py-2 rounded-xl bg-[#0B2A4A] hover:bg-[#143d6b] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
                @click="$emit('download-template')"
              >
                <Download class="w-3.5 h-3.5 text-cyan-400" />
                <span>{{ ui.tx('Export Current (.xlsx)', 'ទាញយកតារាងបច្ចុប្បន្ន (.xlsx)') }}</span>
              </button>
            </div>
          </div>

          <!-- Upload Dropzone -->
          <div
            class="rounded-2xl border-2 border-dashed p-5 text-center transition"
            :class="
              isDragging
                ? 'border-cyan-400 bg-cyan-50/70 dark:bg-cyan-500/10'
                : 'border-slate-300 dark:border-slate-600 bg-slate-50/70 dark:bg-[#09182B]'
            "
            @dragover.prevent="isDragging = true"
            @dragleave.prevent="isDragging = false"
            @drop.prevent="onFileDrop"
          >
            <input
              ref="fileInputRef"
              type="file"
              accept=".xlsx,.csv"
              data-testid="shop-import-file-input"
              class="sr-only"
              @change="onFileSelected"
            />

            <div class="flex flex-col items-center gap-2">
              <div class="w-11 h-11 rounded-2xl bg-sky-100 dark:bg-sky-500/20 text-sky-600 dark:text-cyan-300 flex items-center justify-center">
                <FileSpreadsheet class="w-5 h-5" />
              </div>
              <div v-if="selectedFileName" class="text-xs font-extrabold text-[#0B2A4A] dark:text-white">
                {{ selectedFileName }}
              </div>
              <div v-else class="text-xs font-bold text-slate-700 dark:text-slate-200">
                {{ ui.tx('Drop your .xlsx or .csv spreadsheet here, or click to browse', 'ទម្លាក់ឯកសារ .xlsx ឬ .csv នៅទីនេះ ឬចុចដើម្បីជ្រើសរើស') }}
              </div>
              <div class="text-[11px] text-slate-500 dark:text-slate-400">
                {{
                  ui.tx(
                    'Existing Part Numbers are updated automatically. New Part Numbers with a Product Description are added as new Shop products.',
                    'លេខកូដ SKU មានស្រាប់នឹងត្រូវកែប្រែដោយស្វ័យប្រវត្តិ។ SKU ថ្មីដែលមានឈ្មោះផលិតផលនឹងត្រូវបន្ថែមជាផលិតផលថ្មី។'
                  )
                }}
              </div>
              <div class="pt-1 flex items-center gap-2">
                <button
                  type="button"
                  data-testid="shop-import-browse-btn"
                  :disabled="parsing"
                  class="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:to-[#0891b2] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-60"
                  @click="triggerFilePicker"
                >
                  <Upload class="w-3.5 h-3.5" />
                  <span>
                    {{
                      parsing
                        ? ui.tx('Reading Spreadsheet...', 'កំពុងអានឯកសារ...')
                        : selectedFileName
                          ? ui.tx('Choose Different File', 'ជ្រើសឯកសារផ្សេង')
                          : ui.tx('Select Excel (.xlsx / .csv)', 'ជ្រើសឯកសារ Excel (.xlsx / .csv)')
                    }}
                  </span>
                </button>
                <button
                  v-if="plan || parseError"
                  type="button"
                  class="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  @click="resetState"
                >
                  {{ ui.tx('Clear', 'សម្អាត') }}
                </button>
              </div>
            </div>
          </div>

          <!-- Parse Error Banner -->
          <div
            v-if="parseError"
            data-testid="shop-import-error"
            class="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/40 text-rose-700 dark:text-rose-200 text-xs font-semibold flex items-start gap-2.5"
          >
            <AlertCircle class="w-4 h-4 shrink-0 mt-0.5" />
            <span>{{ parseError }}</span>
          </div>

          <!-- Parsed Preview & Diff Tables -->
          <template v-if="plan">
            <!-- KPI Summary Row -->
            <div class="grid grid-cols-2 sm:grid-cols-5 gap-2.5" data-testid="shop-import-summary">
              <div class="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/35">
                <div class="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                  {{ ui.tx('New Products', 'ផលិតផលថ្មី') }}
                </div>
                <div class="text-lg font-black font-mono text-emerald-800 dark:text-emerald-200 mt-0.5" data-testid="shop-import-create-count">
                  {{ plan.summary.createCount || 0 }}
                </div>
              </div>
              <div class="p-3 rounded-xl bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-500/35">
                <div class="text-[10px] font-bold uppercase text-sky-700 dark:text-cyan-300">
                  {{ ui.tx('To Update', 'ត្រូវកែប្រែ') }}
                </div>
                <div class="text-lg font-black font-mono text-[#0B2A4A] dark:text-white mt-0.5" data-testid="shop-import-update-count">
                  {{ plan.summary.updateCount }}
                </div>
              </div>
              <div class="p-3 rounded-xl bg-slate-50 dark:bg-[#09182B] border border-slate-200 dark:border-slate-700">
                <div class="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                  {{ ui.tx('Net Stock Change', 'បម្រែបម្រួលស្តុក') }}
                </div>
                <div
                  class="text-lg font-black font-mono mt-0.5"
                  :class="
                    plan.summary.netStockDelta < 0
                      ? 'text-rose-600 dark:text-rose-400'
                      : plan.summary.netStockDelta > 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-700 dark:text-slate-200'
                  "
                >
                  {{ plan.summary.netStockDelta > 0 ? `+${plan.summary.netStockDelta}` : plan.summary.netStockDelta }}
                  <span class="text-[11px] font-bold">{{ ui.tx('units', 'គ្រឿង') }}</span>
                </div>
              </div>
              <div class="p-3 rounded-xl bg-slate-50 dark:bg-[#09182B] border border-slate-200 dark:border-slate-700">
                <div class="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                  {{ ui.tx('Unchanged SKUs', 'មិនផ្លាស់ប្តូរ') }}
                </div>
                <div class="text-lg font-black font-mono text-slate-700 dark:text-slate-200 mt-0.5">
                  {{ plan.unchangedCount }}
                </div>
              </div>
              <div
                class="p-3 rounded-xl border"
                :class="
                  plan.unmatchedRows.length + plan.invalidRows.length > 0
                    ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/35'
                    : 'bg-slate-50 dark:bg-[#09182B] border-slate-200 dark:border-slate-700'
                "
              >
                <div class="text-[10px] font-bold uppercase text-slate-600 dark:text-slate-300">
                  {{ ui.tx('Skipped / Issues', 'រំលង / បញ្ហា') }}
                </div>
                <div class="text-lg font-black font-mono text-slate-900 dark:text-white mt-0.5">
                  {{ plan.unmatchedRows.length + plan.invalidRows.length }}
                </div>
              </div>
            </div>

            <!-- Stock Audit Reason Input -->
            <div v-if="totalActionCount > 0" class="space-y-1">
              <label for="shop-import-reason" class="block text-[11px] font-extrabold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                {{ ui.tx('Import / Stock Adjustment Note (Saved to Audit Log)', 'កំណត់ចំណាំការនាំចូល និងស្តុក (រក្សាទុកក្នុងប្រវត្តិស្តុក)') }}
              </label>
              <input
                id="shop-import-reason"
                v-model="reason"
                type="text"
                data-testid="shop-import-reason-input"
                :placeholder="ui.tx('e.g. New Stock Arrival / Offline Sales Stock Update', 'ឧ. នាំចូលផលិតផលថ្មី / កាត់ស្តុកលក់ក្រៅគេហទំព័រ')"
                class="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#09182B] text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-400"
              />
            </div>

            <!-- New Products Preview Table (All 10 Fields) -->
            <div
              v-if="plan.newProducts && plan.newProducts.length > 0"
              class="rounded-xl border border-emerald-200 dark:border-emerald-500/40 overflow-hidden"
            >
              <div class="px-3.5 py-2 bg-emerald-50 dark:bg-emerald-500/15 border-b border-emerald-200 dark:border-emerald-500/30 flex items-center justify-between gap-2">
                <span class="text-xs font-extrabold text-emerald-800 dark:text-emerald-200 inline-flex items-center gap-1.5">
                  <PlusCircle class="w-4 h-4" />
                  {{ ui.tx(`New Products to Add (${plan.newProducts.length})`, `ផលិតផលថ្មីដែលនឹងបន្ថែម (${plan.newProducts.length})`) }}
                </span>
                <span class="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  {{ ui.tx('Will be published to Shop & Products Catalog', 'នឹងបង្ហាញក្នុងហាងទំនិញ និងកាតាឡុកផលិតផល') }}
                </span>
              </div>
              <div class="overflow-x-auto max-h-60 overflow-y-auto">
                <table class="w-full text-xs text-left" data-testid="shop-import-new-table">
                  <thead class="bg-slate-100 dark:bg-[#123252] text-[10px] font-extrabold uppercase text-slate-600 dark:text-slate-200 sticky top-0 z-10">
                    <tr>
                      <th class="px-3 py-2 whitespace-nowrap">{{ ui.tx('Part Number', 'លេខកូដ SKU') }}</th>
                      <th class="px-3 py-2">{{ ui.tx('Product Description', 'ឈ្មោះផលិតផល') }}</th>
                      <th class="px-3 py-2 whitespace-nowrap">{{ ui.tx('Brand', 'ម៉ាក') }}</th>
                      <th class="px-3 py-2 whitespace-nowrap">{{ ui.tx('Category', 'ប្រភេទ') }}</th>
                      <th class="px-3 py-2 whitespace-nowrap text-center">{{ ui.tx('Unit / MOQ', 'ឯកតា / MOQ') }}</th>
                      <th class="px-3 py-2 whitespace-nowrap text-center">{{ ui.tx('Stock / Availability', 'ស្តុក / ស្ថានភាព') }}</th>
                      <th class="px-3 py-2 whitespace-nowrap text-right">{{ ui.tx('List / Reseller (USD)', 'តម្លៃលក់ / ដៃគូ') }}</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100 dark:divide-slate-700/80">
                    <tr
                      v-for="item in plan.newProducts"
                      :key="item.partNumber"
                      class="bg-white dark:bg-[#0D1E33] hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20"
                    >
                      <td class="px-3 py-2.5 align-top whitespace-nowrap">
                        <div class="flex items-center gap-1.5">
                          <span class="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[9px] font-black uppercase">
                            NEW
                          </span>
                          <span class="font-mono font-extrabold text-[#0B2A4A] dark:text-cyan-300">{{ item.partNumber }}</span>
                        </div>
                        <div class="text-[10px] text-slate-400 mt-0.5">Row {{ item.excelRowNumber }}</div>
                      </td>
                      <td class="px-3 py-2.5 align-top min-w-[180px] max-w-[260px]">
                        <div class="font-bold text-slate-800 dark:text-slate-100 line-clamp-2">{{ item.description }}</div>
                      </td>
                      <td class="px-3 py-2.5 align-top whitespace-nowrap font-semibold text-slate-700 dark:text-slate-200">
                        {{ item.brand }}
                      </td>
                      <td class="px-3 py-2.5 align-top whitespace-nowrap text-slate-600 dark:text-slate-300">
                        {{ item.category }}
                      </td>
                      <td class="px-3 py-2.5 align-top text-center whitespace-nowrap font-mono text-slate-700 dark:text-slate-200">
                        <div>{{ item.unit }}</div>
                        <div class="text-[10px] text-slate-400">MOQ {{ item.moq }}</div>
                      </td>
                      <td class="px-3 py-2.5 align-top text-center whitespace-nowrap">
                        <div class="font-mono font-black text-slate-900 dark:text-white">{{ item.stockQty }}</div>
                        <div class="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">{{ item.availability }}</div>
                      </td>
                      <td class="px-3 py-2.5 align-top text-right whitespace-nowrap font-mono">
                        <div class="font-extrabold text-slate-900 dark:text-white">{{ formatUSD(item.listPrice) }}</div>
                        <div class="text-[10px] font-bold text-sky-600 dark:text-cyan-300">{{ formatUSD(item.resellerPrice) }}</div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Existing Products Diff Preview Table -->
            <div
              v-if="plan.matchedUpdates.length > 0"
              class="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden"
            >
              <div class="px-3.5 py-2 bg-slate-100 dark:bg-[#123252] border-b border-slate-200 dark:border-slate-700 text-xs font-extrabold text-slate-700 dark:text-slate-200">
                {{ ui.tx(`Existing Products to Update (${plan.matchedUpdates.length})`, `ផលិតផលមានស្រាប់ដែលនឹងកែប្រែ (${plan.matchedUpdates.length})`) }}
              </div>
              <div class="overflow-x-auto max-h-60 overflow-y-auto">
                <table class="w-full text-xs text-left" data-testid="shop-import-diff-table">
                  <thead class="bg-slate-50 dark:bg-[#0f2944] text-[10px] font-extrabold uppercase text-slate-600 dark:text-slate-200 sticky top-0 z-10">
                    <tr>
                      <th class="px-3.5 py-2">{{ ui.tx('Part Number', 'លេខកូដ SKU') }}</th>
                      <th class="px-3.5 py-2">{{ ui.tx('Product', 'ផលិតផល') }}</th>
                      <th class="px-3.5 py-2">{{ ui.tx('Field Changes (Old → New)', 'ការផ្លាស់ប្តូរ (ចាស់ → ថ្មី)') }}</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100 dark:divide-slate-700/80">
                    <tr
                      v-for="item in plan.matchedUpdates"
                      :key="item.partNumber"
                      class="bg-white dark:bg-[#0D1E33] hover:bg-slate-50 dark:hover:bg-[#152C49]"
                    >
                      <td class="px-3.5 py-2.5 font-mono font-extrabold text-[#0B2A4A] dark:text-cyan-300 whitespace-nowrap align-top">
                        {{ item.partNumber }}
                        <div class="text-[10px] font-sans font-semibold text-slate-400">
                          Row {{ item.excelRowNumber }}
                        </div>
                      </td>
                      <td class="px-3.5 py-2.5 max-w-[220px] align-top">
                        <div class="font-bold text-slate-800 dark:text-slate-100 line-clamp-2">
                          {{ item.description }}
                        </div>
                        <div class="text-[10px] text-slate-400">{{ item.brand }}</div>
                      </td>
                      <td class="px-3.5 py-2.5 align-top">
                        <div class="flex flex-wrap gap-1.5">
                          <span
                            v-for="ch in item.changes"
                            :key="ch.field"
                            class="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold border"
                            :class="changeBadgeClass(ch)"
                          >
                            <span class="opacity-75">{{ ch.label }}:</span>
                            <span class="font-mono line-through opacity-70">{{ formatChangeValue(ch.field, ch.before) }}</span>
                            <span>→</span>
                            <span class="font-mono font-black">{{ formatChangeValue(ch.field, ch.after) }}</span>
                            <span v-if="ch.field === 'stockQty' && ch.delta !== 0" class="font-mono text-[10px] font-black">
                              ({{ ch.delta > 0 ? `+${ch.delta}` : ch.delta }})
                            </span>
                          </span>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- No Changes State -->
            <div
              v-if="totalActionCount === 0"
              class="p-6 rounded-xl bg-slate-50 dark:bg-[#09182B] border border-slate-200 dark:border-slate-700 text-center space-y-1.5"
            >
              <CheckCircle2 class="w-7 h-7 mx-auto text-emerald-500" />
              <div class="text-xs font-extrabold text-slate-800 dark:text-white">
                {{ ui.tx('No new products or differences detected', 'មិនមានផលិតផលថ្មី ឬការផ្លាស់ប្តូរទេ') }}
              </div>
              <p class="text-[11px] text-slate-500 dark:text-slate-400">
                {{
                  ui.tx(
                    'All matched SKUs in this file already have identical values. Add new rows with Part Number & Product Description to create new products.',
                    'ផលិតផលទាំងអស់ក្នុងឯកសារនេះមានទិន្នន័យដូចគ្នានឹងប្រព័ន្ធបច្ចុប្បន្នរួចហើយ។ បន្ថែមជួរថ្មីដែលមាន Part Number និង Product Description ដើម្បីបន្ថែមផលិតផលថ្មី។'
                  )
                }}
              </p>
            </div>

            <!-- Skipped / Invalid Rows Warning -->
            <div
              v-if="plan.invalidRows.length > 0 || plan.unmatchedRows.length > 0"
              class="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/35 space-y-2"
            >
              <div class="text-xs font-extrabold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                <AlertCircle class="w-4 h-4 shrink-0" />
                <span>
                  {{
                    ui.tx(
                      `${plan.invalidRows.length} invalid row(s) and ${plan.unmatchedRows.length} incomplete SKU row(s) will be skipped`,
                      `ជួរមិនត្រឹមត្រូវ ${plan.invalidRows.length} និងជួរខ្វះព័ត៌មាន ${plan.unmatchedRows.length} នឹងត្រូវរំលង`
                    )
                  }}
                </span>
              </div>
              <ul class="space-y-1 max-h-28 overflow-y-auto text-[11px] text-amber-800 dark:text-amber-200/90 font-mono">
                <li v-for="inv in plan.invalidRows" :key="`inv-${inv.excelRowNumber}-${inv.partNumber}`">
                  Row {{ inv.excelRowNumber }} · {{ inv.partNumber }} — {{ inv.reason }}
                </li>
                <li v-for="unm in plan.unmatchedRows.slice(0, 12)" :key="`unm-${unm.excelRowNumber}-${unm.partNumber}`">
                  Row {{ unm.excelRowNumber }} · {{ unm.partNumber }} — {{ unm.reason }}
                </li>
                <li v-if="plan.unmatchedRows.length > 12" class="italic">
                  …and {{ plan.unmatchedRows.length - 12 }} more incomplete SKU row(s)
                </li>
              </ul>
            </div>
          </template>
        </div>

        <!-- Footer -->
        <div class="px-5 py-3.5 bg-slate-50 dark:bg-[#09182B] border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div class="text-[11px] text-slate-500 dark:text-slate-400">
            <template v-if="plan">
              {{
                ui.tx(
                  `Parsed ${plan.totalDataRows} product row(s) from ${selectedFileName}`,
                  `បានអានទិន្នន័យ ${plan.totalDataRows} ជួរពី ${selectedFileName}`
                )
              }}
            </template>
            <template v-else>
              {{ ui.tx('Supports Excel (.xlsx) & CSV (.csv) with all 10 Shop columns', 'គាំទ្រឯកសារ Excel (.xlsx) និង CSV (.csv) ទាំង ១០ ជួរឈរ') }}
            </template>
          </div>
          <div class="flex items-center gap-2">
            <button
              type="button"
              class="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              @click="handleClose"
            >
              {{ ui.tx('Cancel', 'បោះបង់') }}
            </button>
            <button
              type="button"
              data-testid="shop-import-apply-btn"
              :disabled="!plan || totalActionCount === 0 || applying"
              class="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#06b6d4] hover:from-[#0369a1] hover:to-[#0891b2] disabled:opacity-45 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition"
              @click="applyImport"
            >
              <CheckCircle2 class="w-4 h-4" />
              <span>{{ applyButtonLabel }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FilePlus2,
  FileSpreadsheet,
  FileUp,
  PlusCircle,
  Upload,
  X,
} from 'lucide-vue-next';
import { useUiStore } from '../stores/ui.js';
import { formatUSD } from '../utils/quotation.js';
import { parseShopSpreadsheetFile } from '../utils/shopSpreadsheetImport.js';

const props = defineProps({
  open: { type: Boolean, default: false },
  products: { type: Array, default: () => [] },
  applying: { type: Boolean, default: false },
});

const emit = defineEmits(['close', 'apply', 'download-template', 'download-blank-template']);

const ui = useUiStore();
const fileInputRef = ref(null);
const isDragging = ref(false);
const parsing = ref(false);
const parseError = ref('');
const selectedFileName = ref('');
const plan = ref(null);
const reason = ref('Bulk Excel Import (Add New Products / Stock Update)');

const totalActionCount = computed(
  () => (plan.value?.newProducts?.length || 0) + (plan.value?.matchedUpdates?.length || 0)
);

const applyButtonLabel = computed(() => {
  if (props.applying) {
    return ui.tx('Applying Import...', 'កំពុងអនុវត្តការនាំចូល...');
  }
  const addCount = plan.value?.newProducts?.length || 0;
  const updCount = plan.value?.matchedUpdates?.length || 0;
  if (addCount > 0 && updCount > 0) {
    return ui.tx(
      `Add ${addCount} New & Update ${updCount} Product${updCount > 1 ? 's' : ''}`,
      `បន្ថែមថ្មី ${addCount} & កែប្រែ ${updCount} ផលិតផល`
    );
  }
  if (addCount > 0) {
    return ui.tx(
      `Add ${addCount} New Product${addCount > 1 ? 's' : ''}`,
      `បន្ថែមផលិតផលថ្មី ${addCount}`
    );
  }
  return ui.tx(
    `Apply ${updCount} Product Update${updCount === 1 ? '' : 's'}`,
    `អនុវត្តការកែប្រែ ${updCount} ផលិតផល`
  );
});

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) {
      resetState();
    }
  }
);

function resetState() {
  isDragging.value = false;
  parsing.value = false;
  parseError.value = '';
  selectedFileName.value = '';
  plan.value = null;
  if (fileInputRef.value) fileInputRef.value.value = '';
}

function handleClose() {
  if (props.applying) return;
  emit('close');
}

function triggerFilePicker() {
  fileInputRef.value?.click();
}

function onFileDrop(event) {
  isDragging.value = false;
  const file = event.dataTransfer?.files?.[0];
  if (file) processFile(file);
}

function onFileSelected(event) {
  const file = event.target?.files?.[0];
  if (file) processFile(file);
}

async function processFile(file) {
  parsing.value = true;
  parseError.value = '';
  plan.value = null;
  selectedFileName.value = file.name || 'shop-import.xlsx';

  try {
    const buffer = await file.arrayBuffer();
    const result = await parseShopSpreadsheetFile(buffer, file.name, props.products);
    plan.value = result;
  } catch (err) {
    parseError.value = err?.message || 'Failed to read spreadsheet file. Please upload a valid .xlsx or .csv file.';
  } finally {
    parsing.value = false;
  }
}

function formatChangeValue(field, val) {
  if (field === 'listPrice' || field === 'resellerPrice') {
    return formatUSD(Number(val) || 0);
  }
  return String(val ?? '');
}

function changeBadgeClass(ch) {
  if (ch.field === 'stockQty') {
    if (ch.delta < 0) {
      return 'bg-rose-50 dark:bg-rose-500/15 border-rose-200 dark:border-rose-500/40 text-rose-700 dark:text-rose-200';
    }
    return 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-200';
  }
  if (ch.field === 'listPrice' || ch.field === 'resellerPrice') {
    return 'bg-sky-50 dark:bg-sky-500/15 border-sky-200 dark:border-sky-500/40 text-sky-800 dark:text-cyan-200';
  }
  return 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200';
}

function applyImport() {
  if (!plan.value || totalActionCount.value === 0 || props.applying) return;
  emit('apply', {
    updates: plan.value.matchedUpdates,
    newProducts: plan.value.newProducts || [],
    reason: reason.value,
    fileName: selectedFileName.value,
  });
}
</script>
