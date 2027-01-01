<template>
  <div class="space-y-4">
    <!-- Header -->
    <div
      class="flex flex-col md:flex-row md:items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-4 bg-white dark:bg-[#18181b] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm"
    >
      <div class="flex items-center gap-3 min-w-0">
        <div
          class="w-10 h-10 rounded-xl bg-[#FEBF01] text-gray-950 flex items-center justify-center font-black shadow-md shrink-0"
        >
          <span class="material-icons text-xl">how_to_reg</span>
        </div>
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <h1 class="text-lg sm:text-xl font-black text-gray-900 dark:text-white tracking-tight break-words">
              {{ t('taifa.admin.applicationsTitle') }}
            </h1>
            <span
              class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400 text-xs font-bold border border-amber-200 dark:border-amber-800"
            >
              {{ t('taifa.admin.feeBadge') }}
            </span>
          </div>
          <p class="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {{ t('taifa.admin.subtitle') }}
          </p>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="flex w-full flex-col gap-2 md:w-auto md:items-end">
        <!-- Primary actions -->
        <div class="flex flex-wrap items-center gap-2 md:justify-end">
          <button
            type="button"
            class="px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-sm flex-1 sm:flex-none"
            :class="
              applicationsStore.applicationsOpen
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-red-600 hover:bg-red-700 text-white'
            "
            :disabled="togglingOpen"
            @click="toggleApplicationsOpen"
          >
            <span v-if="togglingOpen" class="material-icons text-base animate-spin">sync</span>
            <span v-else class="material-icons text-base">{{
              applicationsStore.applicationsOpen ? 'lock_open' : 'lock'
            }}</span>
            <span>{{
              applicationsStore.applicationsOpen
                ? t('taifa.admin.applicationsOpenBtn')
                : t('taifa.admin.applicationsClosedBtn')
            }}</span>
          </button>
          <button
            type="button"
            class="px-4 py-2 rounded-xl border border-gray-200 dark:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-800 text-gray-700 dark:text-gray-300 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors flex-1 sm:flex-none"
            @click="showExportModal = true"
          >
            <span class="material-icons text-base">download</span>
            <span>{{ t('taifa.admin.exportBtn') }}</span>
          </button>
          <button
            type="button"
            class="px-4 py-2 rounded-xl border border-gray-200 dark:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-800 text-gray-700 dark:text-gray-300 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors flex-1 sm:flex-none"
            @click="applicationsStore.fetchApplicationsFromBackend()"
          >
            <span class="material-icons text-base">refresh</span>
            <span>{{ t('taifa.admin.refreshBtn') }}</span>
          </button>
        </div>

        <!-- Fee settings -->
        <div class="flex flex-col gap-2 sm:flex-row sm:items-center md:justify-end">
          <div
            class="flex items-center gap-1.5 pl-3 pr-1 py-1 rounded-xl border border-gray-200 dark:border-zinc-700 w-full sm:w-auto"
            :title="t('taifa.admin.voteFeeLabel')"
          >
            <span class="text-[11px] font-bold text-gray-500 shrink-0">{{ t('taifa.admin.voteFeeLabel') }}</span>
            <input
              v-model.number="voteFeeInput"
              type="number"
              min="100"
              step="100"
              class="flex-1 min-w-0 sm:w-20 sm:flex-none px-2 py-1.5 rounded-lg bg-gray-50 dark:bg-zinc-800 text-xs font-bold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FEBF01]"
            />
            <button
              type="button"
              class="px-2.5 py-1.5 rounded-lg bg-[#FEBF01] hover:bg-[#E5AC00] disabled:opacity-40 text-gray-950 text-[11px] font-black"
              :disabled="savingFee || voteFeeInput === applicationsStore.voteFee || voteFeeInput < 100"
              @click="saveVoteFee"
            >
              {{ t('taifa.admin.saveBtn') }}
            </button>
          </div>
          <div
            class="flex items-center gap-1.5 pl-3 pr-1 py-1 rounded-xl border border-gray-200 dark:border-zinc-700 w-full sm:w-auto"
            :title="t('taifa.admin.appFeeLabel')"
          >
            <span class="text-[11px] font-bold text-gray-500 shrink-0">{{ t('taifa.admin.appFeeLabel') }}</span>
            <input
              v-model.number="appFeeInput"
              type="number"
              min="100"
              step="100"
              class="flex-1 min-w-0 sm:w-24 sm:flex-none px-2 py-1.5 rounded-lg bg-gray-50 dark:bg-zinc-800 text-xs font-bold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FEBF01]"
            />
            <button
              type="button"
              class="px-2.5 py-1.5 rounded-lg bg-[#FEBF01] hover:bg-[#E5AC00] disabled:opacity-40 text-gray-950 text-[11px] font-black"
              :disabled="savingAppFee || appFeeInput === applicationsStore.applicationFee || appFeeInput < 100"
              @click="saveAppFee"
            >
              {{ t('taifa.admin.saveBtn') }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Stat Summary Cards -->
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      <!-- Total Applications -->
      <div
        class="p-3 sm:p-4 rounded-2xl bg-white dark:bg-[#18181b] border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden"
      >
        <div class="flex items-center justify-between text-gray-400 mb-1">
          <span class="text-xs font-bold uppercase tracking-wider">{{ t('taifa.admin.totalApps') }}</span>
          <span class="material-icons text-blue-500">assignment</span>
        </div>
        <div class="text-lg sm:text-2xl font-black break-words text-gray-900 dark:text-white">
          {{ applicationsStore.totalApplications }}
        </div>
        <span class="text-[11px] text-gray-500">{{ t('taifa.admin.totalAppsDesc') }}</span>
      </div>

      <!-- Paid & Pending Review -->
      <div
        class="p-3 sm:p-4 rounded-2xl bg-white dark:bg-[#18181b] border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden"
      >
        <div class="flex items-center justify-between text-gray-400 mb-1">
          <span class="text-xs font-bold uppercase tracking-wider">{{ t('taifa.admin.pendingApproval') }}</span>
          <span class="material-icons text-amber-500">pending_actions</span>
        </div>
        <div class="text-lg sm:text-2xl font-black break-words text-amber-600 dark:text-amber-400">
          {{ applicationsStore.pendingReviewCount }}
        </div>
        <span class="text-[11px] text-gray-500">{{ t('taifa.admin.pendingPaidDesc') }}</span>
      </div>

      <!-- Paid Applications -->
      <div
        class="p-3 sm:p-4 rounded-2xl bg-white dark:bg-[#18181b] border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden"
      >
        <div class="flex items-center justify-between text-gray-400 mb-1">
          <span class="text-xs font-bold uppercase tracking-wider">{{ t('taifa.admin.paidApps') }}</span>
          <span class="material-icons text-emerald-500">paid</span>
        </div>
        <div class="text-lg sm:text-2xl font-black break-words text-emerald-600 dark:text-emerald-400">
          {{ applicationsStore.paidCount }}
        </div>
        <span class="text-[11px] text-gray-500">{{ t('taifa.admin.paidAppsDesc') }}</span>
      </div>

      <!-- Approved Comedians -->
      <div
        class="p-3 sm:p-4 rounded-2xl bg-white dark:bg-[#18181b] border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden"
      >
        <div class="flex items-center justify-between text-gray-400 mb-1">
          <span class="text-xs font-bold uppercase tracking-wider">{{ t('taifa.admin.confirmedApps') }}</span>
          <span class="material-icons text-emerald-500">check_circle</span>
        </div>
        <div class="text-lg sm:text-2xl font-black break-words text-emerald-600 dark:text-emerald-400">
          {{ applicationsStore.approvedCount }}
        </div>
        <span class="text-[11px] text-gray-500">{{ t('taifa.admin.confirmedDesc') }}</span>
      </div>

      <!-- Total Fee Revenue Collected -->
      <div
        class="p-3 sm:p-4 rounded-2xl bg-white dark:bg-[#18181b] border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden"
      >
        <div class="flex items-center justify-between text-gray-400 mb-1">
          <span class="text-xs font-bold uppercase tracking-wider">{{ t('taifa.admin.feeRevenueTitle') }}</span>
          <span class="material-icons text-[#FEBF01]">payments</span>
        </div>
        <div class="text-base sm:text-xl font-black break-words text-gray-900 dark:text-white">
          TSh {{ applicationsStore.totalFeeRevenue.toLocaleString() }}
        </div>
        <span class="text-[11px] text-gray-500">{{ t('taifa.admin.feeRevenueDesc') }}</span>
      </div>
    </div>

    <!-- Flow Hint -->
    <div
      class="flex items-start gap-2 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-amber-900 dark:text-amber-300"
    >
      <span class="material-icons text-base shrink-0 mt-px">route</span>
      <p class="text-[11px] font-medium leading-relaxed">
        {{ t('taifa.admin.flowHint') }}
      </p>
    </div>

    <!-- Filter Tabs & Search -->
    <div
      class="sticky top-0 z-20 flex flex-col gap-2 rounded-2xl border border-gray-200 bg-white p-2.5 shadow-sm dark:border-gray-800 dark:bg-[#18181b] sm:flex-row sm:items-center sm:justify-between"
    >
      <div class="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
        <button
          v-for="tab in filterTabs"
          :key="tab.id"
          type="button"
          class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer"
          :class="
            currentFilter === tab.id
              ? 'bg-[#FEBF01] text-gray-950 shadow-sm'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-zinc-800'
          "
          @click="currentFilter = tab.id"
        >
          <span>{{ tab.label }}</span>
          <span
            class="ml-1.5 px-1.5 py-0.2 rounded-full text-[10px]"
            :class="currentFilter === tab.id ? 'bg-black/15' : 'bg-gray-200 dark:bg-zinc-700'"
          >
            {{ tab.count }}
          </span>
        </button>
      </div>

      <!-- Search Input -->
      <div class="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
        <div class="relative w-full sm:w-64">
          <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 pointer-events-none">
            <span class="material-icons text-sm">search</span>
          </span>
          <input
            v-model="searchQuery"
            type="text"
            :placeholder="t('taifa.admin.searchPlaceholder')"
            class="w-full rounded-xl border border-gray-200 bg-gray-50 py-1.5 pl-8 pr-3 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FEBF01] dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-white"
          />
        </div>
        <div class="w-full sm:w-60">
          <label class="sr-only" for="application-batch-filter">
            {{ t('taifa.admin.batches.filterLabel') }}
          </label>
          <select
            id="application-batch-filter"
            :value="batchFilter"
            class="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#FEBF01] dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-gray-200"
            @change="setBatchFilter"
          >
            <option value="all">{{ t('taifa.admin.batches.filterAll') }}</option>
            <option v-for="batch in votingBatchesStore.batches" :key="batch.id" :value="batch.id">
              {{ batch.title }} ({{ t('taifa.admin.batches.levelValue', { level: batch.level }) }}){{
                batch.votingOpen ? ` ${t('taifa.admin.batches.openSuffix')}` : ''
              }}
            </option>
            <option value="none">{{ t('taifa.admin.batches.filterNone') }}</option>
          </select>
        </div>
        <div class="relative w-full sm:w-64">
          <label class="sr-only" for="application-university-filter">
            {{ t('taifa.admin.filterUniversityLabel') }}
          </label>
          <button
            id="application-university-filter"
            type="button"
            class="flex w-full items-center justify-between gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 text-left text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#FEBF01] dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-gray-200"
            @click="uniDropdownOpen = !uniDropdownOpen"
          >
            <span class="truncate">
              {{ universityFilter === 'all' ? t('taifa.admin.allUniversities') : universityFilter }}
            </span>
            <span class="material-icons text-base text-gray-400">expand_more</span>
          </button>
          <div v-if="uniDropdownOpen" class="fixed inset-0 z-40" @click="uniDropdownOpen = false"></div>
          <div
            v-if="uniDropdownOpen"
            class="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-zinc-700 dark:bg-zinc-800"
          >
            <div class="border-b border-gray-100 p-2 dark:border-zinc-700">
              <input
                v-model="uniSearch"
                type="text"
                :placeholder="t('taifa.admin.filterUniversityLabel')"
                class="w-full rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#FEBF01] dark:border-zinc-600 dark:bg-zinc-900 dark:text-white"
              />
            </div>
            <ul class="max-h-56 overflow-y-auto" @scroll="onUniScroll">
              <li>
                <button
                  type="button"
                  class="w-full px-3 py-2 text-left text-xs font-semibold hover:bg-gray-50 dark:hover:bg-zinc-700"
                  :class="
                    universityFilter === 'all'
                      ? 'text-[#8A6800] dark:text-[#FEBF01]'
                      : 'text-gray-800 dark:text-gray-200'
                  "
                  @click="pickUniversity('all')"
                >
                  {{ t('taifa.admin.allUniversities') }}
                </button>
              </li>
              <li v-for="u in uniVisibleOptions" :key="u">
                <button
                  type="button"
                  class="w-full truncate px-3 py-2 text-left text-xs font-semibold hover:bg-gray-50 dark:hover:bg-zinc-700"
                  :class="
                    universityFilter === u ? 'text-[#8A6800] dark:text-[#FEBF01]' : 'text-gray-800 dark:text-gray-200'
                  "
                  :title="u"
                  @click="pickUniversity(u)"
                >
                  {{ u }}
                </button>
              </li>
              <li v-if="!uniFilteredOptions.length" class="px-3 py-3 text-center text-[11px] text-gray-400">—</li>
            </ul>
          </div>
        </div>
        <div class="w-full sm:w-40">
          <label class="sr-only" for="application-season-filter">
            {{ t('taifa.profile.auditionSeason') }}
          </label>
          <select
            id="application-season-filter"
            v-model="seasonFilter"
            class="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#FEBF01] dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-gray-200"
          >
            <option value="all">{{ t('taifa.admin.allSeasons') }}</option>
            <option v-for="y in seasonOptions" :key="y" :value="y">{{ y }}</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Bulk Level Bar -->
    <div
      v-if="selectedAppIds.length > 0"
      class="flex flex-wrap items-center gap-3 px-4 py-3 rounded-2xl bg-[#FEBF01]/10 border border-[#FEBF01]/50 shadow-sm"
    >
      <span class="text-xs font-black text-gray-900 dark:text-white">
        {{ t('taifa.admin.bulkSelected', { n: selectedAppIds.length }) }}
      </span>
      <span class="text-[11px] text-gray-500 dark:text-gray-400">
        {{ t('taifa.admin.bulkHint') }}
      </span>
      <div class="flex flex-wrap items-center gap-2 ml-auto">
        <select
          v-model.number="bulkLevel"
          class="px-3 py-2 rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs font-bold text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-[#FEBF01]"
        >
          <option v-for="n in 4" :key="n" :value="n">{{ t('taifa.admin.levelLabel', { n }) }}</option>
        </select>
        <button
          type="button"
          class="px-4 py-2 rounded-xl bg-[#FEBF01] hover:bg-[#E5AC00] text-gray-950 text-xs font-black shadow-sm transition-colors"
          :disabled="bulkUpdating"
          @click="applyBulkLevel"
        >
          <span v-if="bulkUpdating" class="material-icons text-sm animate-spin align-middle">sync</span>
          {{ bulkUpdating ? t('taifa.admin.bulkUpdating') : t('taifa.admin.bulkApply') }}
        </button>
        <div class="flex flex-wrap items-center gap-2">
          <select
            v-model="batchTarget"
            :aria-label="t('taifa.admin.batches.selectBatch')"
            class="max-w-56 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#FEBF01] dark:border-zinc-700 dark:bg-zinc-800 dark:text-gray-200"
          >
            <option value="">{{ t('taifa.admin.batches.selectBatch') }}</option>
            <option v-for="batch in votingBatchesStore.batches" :key="batch.id" :value="batch.id">
              {{ batch.title }} ({{ t('taifa.admin.batches.levelValue', { level: batch.level }) }})
            </option>
            <option value="new">{{ t('taifa.admin.batches.newOption') }}</option>
          </select>
          <template v-if="batchTarget === 'new'">
            <label class="sr-only" for="bulk-new-batch-title">
              {{ t('taifa.admin.batches.newBatchTitle') }}
            </label>
            <input
              id="bulk-new-batch-title"
              v-model="newBatchTitle"
              maxlength="120"
              :placeholder="t('taifa.admin.batches.newBatchTitlePlaceholder')"
              class="w-40 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#FEBF01] dark:border-zinc-700 dark:bg-zinc-800 dark:text-gray-200"
            />
            <label class="sr-only" for="bulk-new-batch-level">
              {{ t('taifa.admin.batches.newBatchLevel') }}
            </label>
            <select
              id="bulk-new-batch-level"
              v-model.number="newBatchLevel"
              class="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#FEBF01] dark:border-zinc-700 dark:bg-zinc-800 dark:text-gray-200"
            >
              <option v-for="level in [2, 3, 4]" :key="level" :value="level">
                {{ t('taifa.admin.batches.levelValue', { level }) }}
              </option>
            </select>
          </template>
          <button
            type="button"
            class="rounded-xl bg-[#1B2A4A] px-4 py-2 text-xs font-black text-white shadow-sm transition-colors hover:bg-[#263B68] disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="addingToBatch || !validBatchTarget"
            @click="addSelectedToBatch"
          >
            <span v-if="addingToBatch" class="material-icons align-middle text-sm animate-spin">sync</span>
            {{ addingToBatch ? t('taifa.admin.batches.adding') : t('taifa.admin.batches.addToBatch') }}
          </button>
        </div>
        <button
          type="button"
          class="px-3 py-2 rounded-xl bg-[#1B2A4A] text-white text-xs font-black shadow-sm transition-colors hover:bg-[#263B68] disabled:opacity-50 inline-flex items-center gap-1.5"
          :disabled="!campaignRecipients.length"
          @click="doShowCampaignModal = true"
        >
          <span class="material-icons text-sm">campaign</span>
          {{ t('taifa.misc.users.campaign.addToCampaign') }}
        </button>
        <button
          type="button"
          class="px-3 py-2 rounded-xl border border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-gray-400 text-xs font-bold hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
          @click="selectedAppIds = []"
        >
          {{ t('taifa.admin.bulkClear') }}
        </button>
      </div>
    </div>

    <!-- Applications Table -->
    <div
      class="bg-white dark:bg-[#18181b] rounded-3xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden"
    >
      <!-- Pagination (top) -->
      <div
        v-if="filteredApplications.length"
        class="flex flex-col-reverse items-center justify-between gap-3 border-b border-gray-100 px-4 py-3 sm:flex-row dark:border-zinc-800"
      >
        <p class="text-xs text-gray-500 dark:text-gray-400">
          {{
            t('taifa.admin.paginationShowing', {
              start: pageRangeStart,
              end: pageRangeEnd,
              total: filteredApplications.length,
            })
          }}
        </p>
        <div class="flex flex-wrap items-center justify-center gap-3">
          <label class="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
            {{ t('taifa.admin.paginationRows') }}
            <select
              v-model.number="perPage"
              class="rounded-lg border border-gray-200 bg-white px-2 py-1 text-xs font-bold text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#FEBF01] dark:border-zinc-700 dark:bg-zinc-800 dark:text-gray-200"
            >
              <option v-for="n in perPageOptions" :key="n" :value="n">{{ n }}</option>
            </select>
          </label>
          <VaPagination
            v-model="currentPage"
            buttons-preset="secondary"
            :pages="totalPages"
            :visible-pages="5"
            boundary-links
            direction-links
            size="small"
          />
        </div>
      </div>

      <div class="overflow-x-auto">
        <VaDataTable
          v-model:current-page="currentPage"
          v-model="selectedAppIds"
          class="applications-table"
          :columns="appColumns"
          :items="filteredApplications"
          :per-page="perPage"
          items-track-by="id"
          selectable
          select-mode="multiple"
          style="--va-data-table-cell-padding: 0.35rem 0.6rem"
        >
          <!-- Name & Username -->
          <template #cell(applicant)="{ rowData: app }">
            <div class="flex items-center gap-2.5">
              <div
                class="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400 font-black flex items-center justify-center text-xs shadow-sm shrink-0"
              >
                {{ (app.firstName || app.displayName || app.username).charAt(0) }}{{ (app.lastName || '').charAt(0) }}
              </div>
              <div>
                <div class="font-black text-gray-900 dark:text-white text-sm">
                  {{ `${app.firstName} ${app.lastName}`.trim() || app.displayName || '—' }}
                </div>
                <div class="text-[11px] text-gray-400">
                  @{{ app.username }}
                  <span
                    v-if="app.participantCode"
                    class="ml-1.5 px-1.5 py-0.5 rounded bg-[#1B2A4A]/5 text-[#1B2A4A] dark:bg-[#FEBF01]/10 dark:text-[#FEBF01] font-mono font-black tracking-wide"
                    :title="t('taifa.profile.participantCode')"
                    >{{ app.participantCode }}</span
                  >
                </div>
                <select
                  :value="app.auditionYear || currentSeason"
                  :disabled="seasonUpdating === app.id"
                  :title="t('taifa.profile.auditionSeason')"
                  class="mt-1 pl-1.5 pr-5 py-0.5 rounded bg-gray-100 text-gray-600 dark:bg-zinc-800 dark:text-gray-400 border-0 font-bold text-[10px] focus:outline-none focus:ring-1 focus:ring-[#FEBF01] cursor-pointer disabled:opacity-50 appearance-none bg-no-repeat"
                  :style="{
                    backgroundImage:
                      'url(\'data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2210%22 height=%226%22 viewBox=%220 0 10 6%22><path d=%22M1 1l4 4 4-4%22 stroke=%22%23999%22 stroke-width=%221.5%22 fill=%22none%22/></svg>\')',
                    backgroundPosition: 'right 4px center',
                  }"
                  @change="changeSeason(app, ($event.target as HTMLSelectElement).value, $event)"
                >
                  <option v-for="y in seasonOptions" :key="y" :value="y">{{ y }}</option>
                </select>
              </div>
            </div>
          </template>

          <!-- University + Category -->
          <template #cell(university)="{ rowData: app }">
            <div class="font-semibold text-gray-800 dark:text-gray-200 text-xs">
              {{ app.university }}
            </div>
            <span
              v-if="app.entertainmentType"
              class="mt-1 px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-400 font-bold text-[10px] inline-flex items-center gap-1"
            >
              <span class="material-icons text-xs">theater_comedy</span>
              {{ app.entertainmentType }}
            </span>
          </template>

          <!-- Phone & Date -->
          <template #cell(phone)="{ rowData: app }">
            <div class="font-mono text-gray-800 dark:text-gray-200 text-xs">
              {{ app.phone }}
            </div>
            <div class="text-[11px] text-gray-400">
              {{ app.appliedAt }}
            </div>
          </template>

          <!-- Application status badge + payment state -->
          <template #cell(status)="{ rowData: app }">
            <div class="flex flex-col items-start gap-1">
              <span
                v-if="app.status === 'approved'"
                class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 font-bold text-[11px] inline-flex items-center gap-1"
              >
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                {{ t('taifa.dashboard.statusApproved') }}
              </span>
              <span
                v-else-if="app.status === 'pending' || app.status === 'paid_pending_review'"
                class="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400 font-bold text-[11px] inline-flex items-center gap-1"
              >
                <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                {{ t('taifa.admin.statusPendingAdmin') }}
              </span>
              <span
                v-else-if="app.status === 'pending_payment'"
                class="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 font-bold text-[11px]"
              >
                {{ t('taifa.admin.statusPendingFee') }}
              </span>
              <span
                v-else-if="app.status === 'rejected'"
                class="px-2.5 py-1 rounded-full bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-400 font-bold text-[11px]"
              >
                {{ t('taifa.admin.statusRejected') }}
              </span>

              <span
                v-if="app.paymentStatus === 'paid'"
                class="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold text-[11px]"
                :title="`${app.paymentMethod} • ${app.paymentRef}`"
              >
                <span class="material-icons text-xs">check_circle</span>
                {{ t('taifa.admin.feePaidLabel', { amount: app.amountPaid.toLocaleString() }) }}
              </span>
              <span
                v-else-if="app.paymentStatus === 'underpaid'"
                class="inline-flex items-center gap-1 text-red-600 dark:text-red-400 font-bold text-[11px]"
                :title="`${app.paymentMethod} • ${app.paymentRef}`"
              >
                <span class="material-icons text-xs">error</span>
                {{
                  t('taifa.admin.feeUnderpaidLabel', {
                    amount: app.amountPaid.toLocaleString(),
                    fee: app.feeAmount.toLocaleString(),
                  })
                }}
              </span>
              <span
                v-else-if="app.paymentStatus === 'processing'"
                class="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold text-[11px]"
                :title="app.paymentRef"
              >
                <span class="material-icons text-xs animate-spin">sync</span>
                {{ t('taifa.admin.feeProcessingLabel') }}
              </span>
              <span
                v-else
                class="inline-flex items-center gap-1 text-gray-400 font-bold text-[11px]"
                :title="`TSh ${app.feeAmount.toLocaleString()}`"
              >
                <span class="material-icons text-xs">schedule</span>
                {{ t('taifa.admin.feePendingLabel') }}
              </span>
            </div>
          </template>

          <!-- Audition Level + Votes -->
          <template #cell(level)="{ rowData: app }">
            <div class="flex flex-col items-start gap-1.5">
              <div class="flex items-center gap-2">
                <select
                  :value="app.auditionLevel"
                  :disabled="levelUpdating === app.id || app.status !== 'approved'"
                  :title="app.status !== 'approved' ? t('taifa.admin.levelNeedsApproval') : ''"
                  class="px-2 py-1.5 rounded-lg border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-xs font-bold text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-[#FEBF01] disabled:opacity-40 disabled:cursor-not-allowed"
                  @change="changeLevel(app, ($event.target as HTMLSelectElement).value, $event)"
                >
                  <option v-for="n in 4" :key="n" :value="n">
                    {{ t('taifa.admin.levelLabel', { n }) }}
                  </option>
                </select>
                <span
                  v-if="app.auditionLevel >= 2"
                  class="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400"
                >
                  <span class="material-icons text-xs">how_to_vote</span>
                  {{ app.voteCount }}
                </span>
                <span
                  v-else
                  class="inline-flex items-center gap-0.5 text-[10px] font-bold text-gray-400"
                  :title="t('taifa.admin.notOnVoteList')"
                >
                  <span class="material-icons text-xs">visibility_off</span>
                </span>
              </div>
              <span
                v-if="app.batchTitle"
                class="block max-w-[12rem] truncate rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                :title="app.batchTitle"
              >
                {{ app.batchTitle }}
              </span>
              <span
                v-else-if="app.auditionLevel >= 2"
                class="text-[10px] font-semibold text-gray-400 dark:text-gray-500"
              >
                {{ t('taifa.admin.batches.noBatchVoteList') }}
              </span>
            </div>
          </template>

          <!-- Actions — single ⋮ menu keeps the row compact -->
          <template #cell(actions)="{ rowData: app }">
            <div class="flex items-center justify-end">
              <button
                type="button"
                class="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 dark:hover:text-gray-200 dark:hover:bg-zinc-800 transition-colors"
                :title="t('taifa.admin.actionsTh')"
                :aria-label="t('taifa.admin.actionsTh')"
                aria-haspopup="menu"
                :aria-expanded="actionsMenuFor === app.id"
                @click="toggleActionsMenu(app.id, $event)"
              >
                <span class="material-icons text-xl">more_vert</span>
              </button>
            </div>

            <!-- Fixed position: escapes the table's overflow-x-auto clipping -->
            <Teleport to="body">
              <div v-if="actionsMenuFor === app.id" class="fixed inset-0 z-40" @click="actionsMenuFor = null"></div>
              <div
                v-if="actionsMenuFor === app.id"
                role="menu"
                class="fixed z-50 w-48 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-xl dark:border-zinc-700 dark:bg-zinc-900"
                :style="actionsMenuStyle"
              >
                <button
                  v-if="app.status !== 'approved'"
                  type="button"
                  role="menuitem"
                  class="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-xs font-bold text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/30 transition-colors"
                  @click="runRowAction(() => confirmApp(app.id))"
                >
                  <span class="material-icons text-base">verified</span>
                  {{ t('taifa.admin.approveBtn') }}
                </button>

                <button
                  v-if="app.status !== 'rejected'"
                  type="button"
                  role="menuitem"
                  class="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30 transition-colors"
                  @click="runRowAction(() => rejectApp(app.id))"
                >
                  <span class="material-icons text-base">cancel</span>
                  {{ t('taifa.admin.rejectBtn') }}
                </button>

                <button
                  v-if="app.paymentStatus !== 'paid' && app.status !== 'rejected'"
                  type="button"
                  role="menuitem"
                  class="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-xs font-bold text-amber-700 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/30 transition-colors"
                  @click="copyPaymentLink(app)"
                >
                  <span class="material-icons text-base">{{ copiedPaymentLinkId === app.id ? 'check' : 'link' }}</span>
                  {{
                    copiedPaymentLinkId === app.id
                      ? t('taifa.admin.paymentLinkCopiedBtn')
                      : t('taifa.admin.copyPaymentLinkBtn')
                  }}
                </button>

                <button
                  v-if="app.userId && app.paymentStatus === 'paid' && app.status !== 'rejected'"
                  type="button"
                  role="menuitem"
                  :disabled="sendingCredentials === app.id"
                  class="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-xs font-bold text-sky-700 hover:bg-sky-50 dark:text-sky-400 dark:hover:bg-sky-950/30 transition-colors disabled:opacity-50"
                  @click="runRowAction(() => sendCredentials(app))"
                >
                  <span class="material-icons text-base" :class="{ 'animate-spin': sendingCredentials === app.id }">{{
                    sendingCredentials === app.id ? 'sync' : 'send'
                  }}</span>
                  {{ t('taifa.admin.sendCredentialsBtn') }}
                </button>

                <button
                  type="button"
                  role="menuitem"
                  class="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30 transition-colors"
                  @click="runRowAction(() => deleteApp(app.id))"
                >
                  <span class="material-icons text-base">delete_outline</span>
                  {{ t('taifa.admin.deleteBtn') }}
                </button>
              </div>
            </Teleport>
          </template>

          <!-- Empty State -->
          <template #no-data>
            <div class="py-12 text-center text-gray-400">
              <span class="material-icons text-4xl mb-2 text-gray-300">inbox</span>
              <p class="font-bold text-sm">{{ t('taifa.admin.emptyTitle') }}</p>
              <p class="text-xs text-gray-400">{{ t('taifa.admin.emptyDesc') }}</p>
            </div>
          </template>
        </VaDataTable>
      </div>

      <!-- Pagination -->
      <div
        v-if="filteredApplications.length"
        class="flex flex-col-reverse items-center justify-between gap-3 border-t border-gray-100 px-4 py-3 sm:flex-row dark:border-zinc-800"
      >
        <p class="text-xs text-gray-500 dark:text-gray-400">
          {{
            t('taifa.admin.paginationShowing', {
              start: pageRangeStart,
              end: pageRangeEnd,
              total: filteredApplications.length,
            })
          }}
        </p>
        <div class="flex flex-wrap items-center justify-center gap-3">
          <label class="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
            {{ t('taifa.admin.paginationRows') }}
            <select
              v-model.number="perPage"
              class="rounded-lg border border-gray-200 bg-white px-2 py-1 text-xs font-bold text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#FEBF01] dark:border-zinc-700 dark:bg-zinc-800 dark:text-gray-200"
            >
              <option v-for="n in perPageOptions" :key="n" :value="n">{{ n }}</option>
            </select>
          </label>
          <VaPagination
            v-model="currentPage"
            buttons-preset="secondary"
            :pages="totalPages"
            :visible-pages="5"
            boundary-links
            direction-links
            size="small"
          />
        </div>
      </div>
    </div>

    <!-- Export Modal -->
    <VaModal v-model="showExportModal" hide-default-actions max-width="480px">
      <h3 class="text-lg font-black text-gray-900 dark:text-white">{{ t('taifa.admin.exportTitle') }}</h3>
      <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">{{ t('taifa.admin.exportDesc') }}</p>

      <div class="mt-4 space-y-4">
        <div>
          <span class="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
            {{ t('taifa.admin.exportFormat') }}
          </span>
          <div class="grid grid-cols-2 gap-2">
            <button
              v-for="opt in exportFormats"
              :key="opt.value"
              type="button"
              class="flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors"
              :class="
                exportFormat === opt.value
                  ? 'border-[#FEBF01] bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                  : 'border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-zinc-700 dark:text-gray-300 dark:hover:bg-zinc-800'
              "
              @click="exportFormat = opt.value"
            >
              <span class="material-icons text-base">{{ opt.icon }}</span>
              {{ opt.label }}
            </button>
          </div>
        </div>

        <label class="block">
          <span class="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
            {{ t('taifa.admin.exportStatus') }}
          </span>
          <select
            v-model="exportStatus"
            class="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#FEBF01] dark:border-zinc-700 dark:bg-zinc-800 dark:text-gray-200"
          >
            <option value="all">{{ t('taifa.admin.exportAllStatuses') }}</option>
            <option value="pending_review">{{ t('taifa.admin.filterPending') }}</option>
            <option value="approved">{{ t('taifa.admin.filterApproved') }}</option>
            <option value="unpaid">{{ t('taifa.admin.filterUnpaid') }}</option>
            <option value="rejected">{{ t('taifa.admin.filterRejected') }}</option>
          </select>
        </label>

        <div>
          <span class="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
            {{ t('taifa.admin.exportUniversity') }}
          </span>
          <VaSelect
            v-model="exportUniversity"
            :options="exportUniOptions"
            value-by="value"
            text-by="text"
            searchable
            highlight-matched-text
            :loading="universitiesStore.isLoading"
            :search-placeholder-text="t('taifa.register.searchUniversity')"
            :no-options-text="t('taifa.register.noUniversityFound')"
            :max-height="'280px'"
            class="w-full"
          >
            <template #prependInner>
              <span class="material-icons text-lg text-gray-400 mr-1">school</span>
            </template>
          </VaSelect>
        </div>

        <label class="block">
          <span class="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
            {{ t('taifa.admin.exportRegion') }}
          </span>
          <select
            v-model="exportRegion"
            class="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#FEBF01] dark:border-zinc-700 dark:bg-zinc-800 dark:text-gray-200"
          >
            <option value="all">{{ t('taifa.admin.exportAllRegions') }}</option>
            <option v-for="r in exportRegionOptions" :key="r.region" :value="r.region">
              {{ r.region }} ({{ r.count }})
            </option>
          </select>
        </label>

        <label class="flex items-center gap-2 cursor-pointer select-none">
          <input
            v-model="exportGrouped"
            type="checkbox"
            class="w-4 h-4 rounded border-gray-300 text-[#FEBF01] focus:ring-[#FEBF01]"
          />
          <span class="text-xs font-bold text-gray-700 dark:text-gray-300">
            {{ t('taifa.admin.exportGroupByCategory') }}
          </span>
        </label>

        <label class="block">
          <span class="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
            {{ t('taifa.admin.exportBatch') }}
          </span>
          <select
            v-model="exportBatch"
            class="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#FEBF01] dark:border-zinc-700 dark:bg-zinc-800 dark:text-gray-200"
          >
            <option value="all">{{ t('taifa.admin.batches.filterAll') }}</option>
            <option value="none">{{ t('taifa.admin.batches.filterNone') }}</option>
            <option v-for="batch in votingBatchesStore.batches" :key="batch.id" :value="String(batch.id)">
              {{ batch.title }} ({{ t('taifa.admin.batches.levelValue', { level: batch.level }) }})
            </option>
          </select>
        </label>

        <label class="block">
          <span class="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5">
            {{ t('taifa.admin.exportSearch') }}
          </span>
          <input
            v-model="exportSearch"
            type="text"
            :placeholder="t('taifa.admin.searchPlaceholder')"
            class="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#FEBF01] dark:border-zinc-700 dark:bg-zinc-800 dark:text-gray-200"
          />
        </label>

        <p v-if="exportError" class="text-xs font-bold text-red-600 dark:text-red-400">{{ exportError }}</p>
      </div>

      <div class="mt-5 flex justify-end gap-2">
        <button
          type="button"
          class="px-4 py-2 rounded-xl border border-gray-200 dark:border-zinc-700 text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
          @click="showExportModal = false"
        >
          {{ t('taifa.admin.cancelBtn') }}
        </button>
        <button
          type="button"
          class="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1B2A4A] text-xs font-black text-white shadow-sm transition-colors hover:bg-[#263B68] disabled:cursor-not-allowed disabled:opacity-50"
          :disabled="exporting"
          @click="runExport"
        >
          <span v-if="exporting" class="material-icons text-sm animate-spin">sync</span>
          <span v-else class="material-icons text-sm">download</span>
          {{ exporting ? t('taifa.admin.exportWorking') : t('taifa.admin.exportDownload') }}
        </button>
      </div>
    </VaModal>

    <EmailCampaignModal
      v-model="doShowCampaignModal"
      :recipients="campaignRecipients"
      :pool="campaignPool"
      @added="onCampaignAdded"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { defineVaDataTableColumns } from 'vuestic-ui'
import { useComedianApplicationsStore } from '../../../stores/comedian-applications'
import type { ComedianApplication } from '../../../stores/comedian-applications'
import EmailCampaignModal, { type CampaignRecipient } from '../../../components/EmailCampaignModal.vue'
import { useVotingBatchesStore } from '../../../stores/voting-batches'
import type { VotingBatch } from '../../../stores/voting-batches'
import { useUniversitiesStore } from '../../../stores/universities'

const { t } = useI18n()
const router = useRouter()
const applicationsStore = useComedianApplicationsStore()
const votingBatchesStore = useVotingBatchesStore()
const universitiesStore = useUniversitiesStore()
const batchFilter = ref<'all' | 'none' | number>('all')
const batchFilterStorageKey = 'taifa.admin.applications.batchFilter'

const appColumns = computed(() =>
  defineVaDataTableColumns([
    { label: t('taifa.admin.applicantTh'), key: 'applicant' },
    {
      label: t('taifa.admin.universityTh'),
      key: 'university',
      thClass: 'hidden sm:table-cell',
      tdClass: 'hidden sm:table-cell',
    },
    { label: t('taifa.admin.phoneTh'), key: 'phone', thClass: 'hidden sm:table-cell', tdClass: 'hidden sm:table-cell' },
    { label: t('taifa.admin.statusTh'), key: 'status' },
    { label: t('taifa.admin.levelTh'), key: 'level' },
    { label: ' ', key: 'actions', width: '3rem', thAlign: 'right', tdAlign: 'right' },
  ]),
)

const voteFeeInput = ref(applicationsStore.voteFee)
const appFeeInput = ref(applicationsStore.applicationFee)
const savingFee = ref(false)
const savingAppFee = ref(false)

onMounted(async () => {
  applicationsStore.fetchApplicationsFromBackend()
  await votingBatchesStore.fetchBatches()
  restoreBatchFilter()
  await applicationsStore.fetchConfig()
  voteFeeInput.value = applicationsStore.voteFee
  appFeeInput.value = applicationsStore.applicationFee
})

const saveVoteFee = async () => {
  savingFee.value = true
  try {
    await applicationsStore.setVoteFee(voteFeeInput.value)
  } finally {
    voteFeeInput.value = applicationsStore.voteFee
    savingFee.value = false
  }
}

const saveAppFee = async () => {
  savingAppFee.value = true
  try {
    await applicationsStore.setApplicationFee(appFeeInput.value)
  } finally {
    appFeeInput.value = applicationsStore.applicationFee
    savingAppFee.value = false
  }
}

const togglingOpen = ref(false)
const levelUpdating = ref<string | null>(null)

// ── Audition season override ──────────────────────────────────
const seasonUpdating = ref<string | null>(null)
const seasonFilter = ref<string>('all')

// Seasons run Sept→Aug: in Sep 2026–Aug 2027 the current season is '2026-2027'.
const currentSeason = (() => {
  const now = new Date()
  const startYear = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1
  return `${startYear}-${startYear + 1}`
})()

// Progressive list: earliest season in use (or current) through current + 4.
const seasonOptions = computed(() => {
  const firstOf = (s?: string) => (s ? parseInt(s.split('-')[0], 10) : NaN)
  const starts = applicationsStore.applications.map((a) => firstOf(a.auditionYear)).filter((n) => !isNaN(n))
  const currentStart = firstOf(currentSeason)
  const first = starts.length ? Math.min(currentStart, ...starts) : currentStart
  const options: string[] = []
  for (let y = first; y <= currentStart + 4; y++) {
    options.push(`${y}-${y + 1}`)
  }
  return options
})

const changeSeason = async (app: ComedianApplication, year: string, event: Event) => {
  if (year === app.auditionYear) return
  seasonUpdating.value = app.id
  try {
    await applicationsStore.setAuditionYear(app.id, year)
  } catch {
    ;(event.target as HTMLSelectElement).value = app.auditionYear || currentSeason
    await applicationsStore.fetchApplicationsFromBackend()
  } finally {
    seasonUpdating.value = null
  }
}

const toggleApplicationsOpen = async () => {
  togglingOpen.value = true
  try {
    await applicationsStore.setApplicationsOpen(!applicationsStore.applicationsOpen)
  } finally {
    togglingOpen.value = false
  }
}

const changeLevel = async (app: ComedianApplication, level: string, event: Event) => {
  if (app.status !== 'approved') {
    alert(t('taifa.admin.levelNeedsApproval'))
    return
  }
  const newLevel = Number(level)
  if (app.batchId && newLevel !== app.auditionLevel) {
    const confirmed = window.confirm(t('taifa.admin.batches.levelChangeConfirm', { title: app.batchTitle || '' }))
    if (!confirmed) {
      const select = event.target as HTMLSelectElement
      select.value = String(app.auditionLevel)
      return
    }
  }
  levelUpdating.value = app.id
  try {
    await applicationsStore.setAuditionLevel(app.id, newLevel)
  } catch {
    await applicationsStore.fetchApplicationsFromBackend()
  } finally {
    levelUpdating.value = null
  }
}

// ── Bulk audition level ───────────────────────────────────────
const selectedAppIds = ref<string[]>([])
const selectedApps = computed(() => applicationsStore.applications.filter((a) => selectedAppIds.value.includes(a.id)))
const bulkLevel = ref(2)
const bulkUpdating = ref(false)
const batchTarget = ref<number | 'new' | ''>('')
const newBatchTitle = ref('')
const newBatchLevel = ref(2)
const addingToBatch = ref(false)

const validBatchTarget = computed(
  () =>
    selectedAppIds.value.length > 0 &&
    (batchTarget.value === 'new' ? newBatchTitle.value.trim().length > 0 : typeof batchTarget.value === 'number'),
)

const onCampaignAdded = () => {
  selectedAppIds.value = []
  router.push({ name: 'admin-campaigns' })
}

// ── Email campaign ────────────────────────────────────────────
const doShowCampaignModal = ref(false)
const campaignRecipients = computed<CampaignRecipient[]>(() =>
  selectedApps.value
    .filter((a) => a.userId)
    .map((a) => ({ id: a.userId as string, label: a.displayName || a.email || a.username })),
)
const campaignPool = computed<CampaignRecipient[]>(() => {
  const seen = new Set<string>()
  const pool: CampaignRecipient[] = []
  for (const a of applicationsStore.applications) {
    if (!a.userId || seen.has(a.userId)) continue
    seen.add(a.userId)
    pool.push({ id: a.userId, label: a.displayName || a.email || a.username })
  }
  return pool
})

const applyBulkLevel = async () => {
  bulkUpdating.value = true
  try {
    const { skipped } = await applicationsStore.bulkSetAuditionLevel(selectedAppIds.value, bulkLevel.value)
    if (skipped.length > 0) {
      alert(t('taifa.admin.bulkSkipped', { n: skipped.length }))
    }
    selectedAppIds.value = []
  } finally {
    bulkUpdating.value = false
  }
}

const addSelectedToBatch = async () => {
  if (!validBatchTarget.value) return
  addingToBatch.value = true
  try {
    let batchId: number
    let existingBatch: VotingBatch | undefined
    if (batchTarget.value === 'new') {
      const createdBatch = await votingBatchesStore.createBatch({
        title: newBatchTitle.value.trim(),
        level: newBatchLevel.value,
        votingOpen: true,
      })
      batchId = createdBatch.id
    } else if (typeof batchTarget.value === 'number') {
      batchId = batchTarget.value
      existingBatch = votingBatchesStore.batches.find((batch) => batch.id === batchId)
    } else {
      return
    }

    const { skipped } = await votingBatchesStore.addApplicants(batchId, selectedAppIds.value)
    if (skipped.length) {
      window.alert(t('taifa.admin.batches.skipped', { count: skipped.length }))
    }
    if (
      existingBatch &&
      !existingBatch.votingOpen &&
      window.confirm(t('taifa.admin.batches.openVotingNowConfirm', { title: existingBatch.title }))
    ) {
      await votingBatchesStore.updateBatch(batchId, { votingOpen: true })
    }
    await Promise.all([applicationsStore.fetchApplicationsFromBackend(), votingBatchesStore.fetchBatches()])
    selectedAppIds.value = []
    batchTarget.value = ''
    newBatchTitle.value = ''
    newBatchLevel.value = 2
  } finally {
    addingToBatch.value = false
  }
}

const currentFilter = ref<'all' | 'pending_review' | 'approved' | 'unpaid' | 'rejected'>('all')
const searchQuery = ref('')
const currentPage = ref(1)
const perPage = ref(20)
const perPageOptions = [10, 20, 50, 100]

const restoreBatchFilter = () => {
  const storedValue = window.localStorage.getItem(batchFilterStorageKey)
  if (storedValue === 'all' || storedValue === 'none') {
    batchFilter.value = storedValue
  } else {
    const storedBatchId = storedValue ? Number(storedValue) : Number.NaN
    const storedBatchExists =
      Number.isSafeInteger(storedBatchId) && votingBatchesStore.batches.some((batch) => batch.id === storedBatchId)

    if (storedBatchExists) {
      batchFilter.value = storedBatchId
    } else {
      const newestOpenBatch = [...votingBatchesStore.batches]
        .filter((batch) => batch.votingOpen)
        .sort((first, second) => Date.parse(second.createdAt) - Date.parse(first.createdAt))[0]
      batchFilter.value = newestOpenBatch?.id ?? 'all'
    }
  }
  window.localStorage.setItem(batchFilterStorageKey, String(batchFilter.value))
}

const setBatchFilter = (event: Event) => {
  const value = (event.target as HTMLSelectElement).value
  batchFilter.value = value === 'all' || value === 'none' ? value : Number(value)
  window.localStorage.setItem(batchFilterStorageKey, String(batchFilter.value))
}

watch(
  () => votingBatchesStore.batches.map((batch) => batch.id),
  (batchIds) => {
    if (typeof batchFilter.value === 'number' && !batchIds.includes(batchFilter.value)) {
      batchFilter.value = 'all'
      window.localStorage.setItem(batchFilterStorageKey, 'all')
    }
  },
)

const batchFilteredApplications = computed(() =>
  applicationsStore.applications.filter((app) => {
    if (batchFilter.value === 'none') return app.batchId === null
    if (typeof batchFilter.value === 'number') return app.batchId === batchFilter.value
    return true
  }),
)

const universityFilter = ref<string>('all')
const uniDropdownOpen = ref(false)
const uniSearch = ref('')
const uniPageSize = 25
const uniVisibleCount = ref(uniPageSize)

// Options come from the full universities table, plus any names found on
// loaded applications that aren't registered (safety net).
const uniAllOptions = computed(() => {
  const names = new Set(universitiesStore.universities.map((u) => u.name))
  applicationsStore.applications.forEach((app) => {
    if (app.university?.trim()) names.add(app.university)
  })
  return [...names].sort((a, b) => a.localeCompare(b))
})
const uniFilteredOptions = computed(() => {
  const q = uniSearch.value.trim().toLowerCase()
  return q ? uniAllOptions.value.filter((n) => n.toLowerCase().includes(q)) : uniAllOptions.value
})
const uniVisibleOptions = computed(() => uniFilteredOptions.value.slice(0, uniVisibleCount.value))
const onUniScroll = (e: Event) => {
  const el = e.target as HTMLElement
  if (el.scrollTop + el.clientHeight >= el.scrollHeight - 40) {
    uniVisibleCount.value += uniPageSize
  }
}
const pickUniversity = (name: string) => {
  universityFilter.value = name
  uniDropdownOpen.value = false
}
watch(uniSearch, () => {
  uniVisibleCount.value = uniPageSize
})

const filterTabs = computed(() => [
  { id: 'all' as const, label: t('taifa.admin.all'), count: batchFilteredApplications.value.length },
  {
    id: 'pending_review' as const,
    label: t('taifa.admin.filterPending'),
    count: batchFilteredApplications.value.filter(
      (app) => app.status === 'pending' || app.status === 'paid_pending_review',
    ).length,
  },
  {
    id: 'approved' as const,
    label: t('taifa.admin.filterApproved'),
    count: batchFilteredApplications.value.filter((app) => app.status === 'approved').length,
  },
  {
    id: 'unpaid' as const,
    label: t('taifa.admin.filterUnpaid'),
    count: batchFilteredApplications.value.filter((app) => app.paymentStatus !== 'paid').length,
  },
  {
    id: 'rejected' as const,
    label: t('taifa.admin.filterRejected'),
    count: batchFilteredApplications.value.filter((app) => app.status === 'rejected').length,
  },
])

const filteredApplications = computed(() => {
  return batchFilteredApplications.value.filter((app) => {
    if (seasonFilter.value !== 'all' && (app.auditionYear || currentSeason) !== seasonFilter.value) return false
    if (universityFilter.value !== 'all' && app.university !== universityFilter.value) return false
    if (currentFilter.value === 'pending_review' && app.status !== 'pending' && app.status !== 'paid_pending_review')
      return false
    if (currentFilter.value === 'approved' && app.status !== 'approved') return false
    if (currentFilter.value === 'unpaid' && app.paymentStatus === 'paid') return false
    if (currentFilter.value === 'rejected' && app.status !== 'rejected') return false

    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase()
      const match =
        app.firstName.toLowerCase().includes(q) ||
        app.lastName.toLowerCase().includes(q) ||
        app.username.toLowerCase().includes(q) ||
        (app.email || '').toLowerCase().includes(q) ||
        app.university.toLowerCase().includes(q) ||
        app.entertainmentType.toLowerCase().includes(q) ||
        app.paymentRef.toLowerCase().includes(q) ||
        (app.participantCode || '').toLowerCase().includes(q) ||
        app.phone.includes(q)
      if (!match) return false
    }
    return true
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredApplications.value.length / perPage.value)))
const pageRangeStart = computed(() => (currentPage.value - 1) * perPage.value + 1)
const pageRangeEnd = computed(() => Math.min(currentPage.value * perPage.value, filteredApplications.value.length))

watch([currentFilter, searchQuery, batchFilter, seasonFilter, universityFilter, perPage], () => {
  currentPage.value = 1
})

watch(totalPages, (pages) => {
  if (currentPage.value > pages) currentPage.value = pages
})

// ── Export ────────────────────────────────────────────────────
const showExportModal = ref(false)
const exportFormat = ref<'pdf' | 'xlsx'>('pdf')
const exportStatus = ref<'all' | 'pending_review' | 'approved' | 'unpaid' | 'rejected'>('all')
const exportUniversity = ref('all')
const exportRegion = ref('all')
const exportRegionOptions = ref<{ region: string; count: number }[]>([])
const exportGrouped = ref(true)
const exportBatch = ref('all')
const exportSearch = ref('')
const exporting = ref(false)
const exportError = ref('')

const exportFormats = [
  { value: 'pdf' as const, label: 'PDF', icon: 'picture_as_pdf' },
  { value: 'xlsx' as const, label: 'Excel', icon: 'table' },
]

const exportUniOptions = computed(() => [
  { text: t('taifa.admin.exportAllUniversities'), value: 'all' },
  ...universitiesStore.universities.map((u) => ({ text: `${u.code} - ${u.name}`, value: u.id })),
])

watch(showExportModal, async (open) => {
  if (!open) return
  exportError.value = ''
  exportStatus.value = currentFilter.value
  exportUniversity.value = 'all'
  exportRegion.value = 'all'
  exportBatch.value = String(batchFilter.value)
  exportSearch.value = searchQuery.value
  if (!universitiesStore.universities.length) universitiesStore.fetchUniversities()
  if (!exportRegionOptions.value.length) {
    try {
      exportRegionOptions.value = await applicationsStore.fetchApplicationRegions()
    } catch {
      exportRegionOptions.value = []
    }
  }
})

const runExport = async () => {
  exporting.value = true
  exportError.value = ''
  try {
    const blob = await applicationsStore.exportApplications({
      format: exportFormat.value,
      status: exportStatus.value,
      batch: exportBatch.value,
      university: exportUniversity.value,
      region: exportRegion.value,
      group: exportGrouped.value ? 'category' : '',
      search: exportSearch.value.trim(),
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `applications-${new Date().toISOString().slice(0, 10)}.${exportFormat.value}`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    showExportModal.value = false
  } catch {
    exportError.value = t('taifa.admin.exportError')
  } finally {
    exporting.value = false
  }
}

const confirmApp = (id: string) => {
  applicationsStore.approveApplication(id)
}

const rejectApp = (id: string) => {
  applicationsStore.rejectApplication(id)
}

// ── Row actions menu (⋮) ──────────────────────────────────────
const actionsMenuFor = ref<string | null>(null)
const actionsMenuPos = ref({ top: 0, right: 0, openUp: false })

const MENU_EST_HEIGHT = 190

const actionsMenuStyle = computed(() => {
  const { top, right, openUp } = actionsMenuPos.value
  return openUp
    ? { bottom: `${window.innerHeight - top + 6}px`, right: `${right}px` }
    : { top: `${top + 6}px`, right: `${right}px` }
})

const toggleActionsMenu = (id: string, event: MouseEvent) => {
  if (actionsMenuFor.value === id) {
    actionsMenuFor.value = null
    return
  }
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const spaceBelow = window.innerHeight - rect.bottom
  // Open upward when the menu would overflow the bottom of the viewport.
  const openUp = spaceBelow < MENU_EST_HEIGHT && rect.top > spaceBelow
  actionsMenuPos.value = {
    top: openUp ? rect.top : rect.bottom,
    right: Math.max(8, window.innerWidth - rect.right),
    openUp,
  }
  actionsMenuFor.value = id
}

const runRowAction = (action: () => void) => {
  actionsMenuFor.value = null
  action()
}

const copiedPaymentLinkId = ref<string | null>(null)
let copiedPaymentLinkTimer: ReturnType<typeof setTimeout> | null = null

const copyPaymentLink = async (app: ComedianApplication) => {
  const resolved = router.resolve({
    name: 'payment-checkout',
    query: {
      app: app.id,
      name: app.displayName || `${app.firstName} ${app.lastName}`.trim() || app.username,
      phone: app.phone,
      uni: app.university,
    },
  })
  const url = new URL(resolved.href, window.location.origin).toString()
  try {
    await navigator.clipboard.writeText(url)
    copiedPaymentLinkId.value = app.id
    if (copiedPaymentLinkTimer) clearTimeout(copiedPaymentLinkTimer)
    copiedPaymentLinkTimer = setTimeout(() => {
      if (copiedPaymentLinkId.value === app.id) copiedPaymentLinkId.value = null
    }, 2500)
  } catch {
    window.prompt(t('taifa.admin.copyPaymentLinkManual'), url)
  }
}

const sendingCredentials = ref<string | null>(null)

const sendCredentials = async (app: ComedianApplication) => {
  if (!confirm(t('taifa.admin.sendCredentialsConfirm', { name: app.displayName || app.username }))) return
  sendingCredentials.value = app.id
  try {
    const res = await applicationsStore.sendCredentials(app.id)
    if (res) {
      const lines = [
        t('taifa.admin.credentialsResultTitle'),
        '',
        `${t('taifa.admin.credentialsUsername')}: ${res.username || app.username}`,
        `${t('taifa.admin.credentialsPassword')}: ${res.temp_password || '—'}`,
        `${t('taifa.admin.credentialsEmail')}: ${res.sent_to || res.email || app.email || '—'}`,
        '',
        res.email_sent ? t('taifa.admin.credentialsEmailSent') : t('taifa.admin.credentialsEmailFailed'),
      ]
      alert(lines.join('\n'))
    }
  } catch {
    alert(t('taifa.admin.credentialsSendFailed'))
  } finally {
    sendingCredentials.value = null
  }
}

const deleteApp = async (id: string) => {
  if (confirm(t('taifa.admin.deleteConfirm'))) {
    await applicationsStore.deleteApplication(id)
  }
}
</script>
