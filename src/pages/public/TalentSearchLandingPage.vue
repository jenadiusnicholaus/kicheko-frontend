<template>
  <div
    class="flex-1 flex flex-col items-center justify-center px-4 py-8 sm:py-12 mx-auto w-full text-center"
    :class="applicationsStore.cycleStatus === 'voting' ? 'max-w-none sm:px-8' : 'max-w-6xl'"
  >
    <!-- Brand Logo with Sunburst Effect -->
    <div class="mb-6 sm:mb-8 animate-fade-in">
      <img
        src="/image/WALL OF FAME LOGO GLOBAL TALENTS2027.png"
        :alt="t('taifa.pages.pro.logoAlt')"
        class="max-w-full mx-auto object-contain drop-shadow-sm hover:scale-102 transition-transform duration-300"
        :class="applicationsStore.cycleStatus === 'open' ? 'w-48 sm:w-64' : 'w-40 sm:w-48'"
      />
    </div>

    <!-- Wait for the config before showing any state — the open CTA must
         never flash for a visitor who will only see a closed-phase view. -->

    <!-- Applications OPEN: hero question + register CTA -->
    <template v-if="applicationsStore.configLoaded && applicationsStore.cycleStatus === 'open'">
      <h1
        class="text-3xl sm:text-5xl md:text-6xl font-black text-gray-900 dark:text-white tracking-tight leading-tight max-w-2xl mx-auto mb-8 sm:mb-10"
      >
        {{ t('taifa.home.question') }}
      </h1>

      <div class="mb-10 sm:mb-12">
        <RouterLink
          to="/register-comedian"
          class="inline-flex items-center justify-center gap-3 px-10 sm:px-14 py-4 sm:py-5 rounded-2xl bg-[#FEBF01] hover:bg-[#E5AC00] active:scale-95 text-gray-950 font-black text-xl sm:text-2xl shadow-xl hover:shadow-[#FEBF01]/40 transition-all transform hover:-translate-y-1 cursor-pointer"
        >
          <span>{{ t('taifa.home.yes') }}</span>
          <span class="material-icons text-2xl sm:text-3xl">arrow_forward</span>
        </RouterLink>
        <p class="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-3 font-medium">
          {{ t('taifa.home.feeNote', { fee: applicationsStore.applicationFee.toLocaleString() }) }}
        </p>
      </div>
    </template>

    <!-- VOTING phase: paid vote leaderboard — contestants who made it
         through auditions, ranked by paid votes -->
    <section
      v-else-if="applicationsStore.configLoaded && applicationsStore.cycleStatus === 'voting'"
      class="w-full mb-24 grid gap-4 lg:grid-cols-2 items-start text-left"
    >
      <!-- Left card: contestant list -->
      <div
        class="overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 ring-1 ring-black/5 dark:ring-white/10 shadow-[0_12px_40px_rgba(15,23,42,0.08)]"
      >
        <!-- Header -->
        <header
          class="flex flex-col gap-3 bg-gradient-to-r from-[#18181B] to-[#0F0F12] px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-10"
        >
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <span class="h-1.5 w-1.5 rounded-full bg-[#10B981] animate-pulse"></span>
              <span class="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#10B981]/90">
                {{ t('taifa.home.liveLabel') }}
              </span>
            </div>
            <h1 class="mt-1 truncate text-lg font-bold tracking-tight text-white sm:text-xl">
              {{ t('taifa.home.voteTitle') }}
            </h1>
            <p class="mt-0.5 text-xs text-white/50">
              {{ t('taifa.home.voteSubtitle') }}
            </p>
          </div>
          <div class="flex shrink-0 items-center gap-2 text-[11px] font-semibold">
            <span
              class="inline-flex items-center gap-1 rounded-md border border-[#FEBF01]/30 bg-[#FEBF01]/10 px-2.5 py-1 text-[#FEBF01]"
            >
              <span class="material-icons text-xs">payments</span>
              <template v-if="cheapestPackage">
                {{
                  t('taifa.home.packagesFrom', {
                    votes: cheapestPackage.votes.toLocaleString(),
                    price: cheapestPackage.price.toLocaleString(),
                  })
                }}
              </template>
            </span>
            <span
              v-if="applicationsStore.voteList.length"
              class="inline-flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1 text-white/80"
            >
              <span class="material-icons text-xs">groups</span>
              <span class="tabular-nums">{{ applicationsStore.voteList.length }}</span>
              {{ t('taifa.home.contestantsShort') }}
            </span>
          </div>
        </header>

        <div v-if="isLoading" class="flex items-center justify-center py-20 text-gray-400">
          <span class="material-icons animate-spin text-3xl">sync</span>
        </div>

        <div v-else-if="applicationsStore.voteBatches.length === 0" class="py-16 text-center text-gray-400">
          <span class="material-icons mb-3 text-5xl text-gray-300">how_to_vote</span>
          <p class="text-sm font-semibold">{{ t('taifa.home.voteEmpty') }}</p>
        </div>

        <!-- Leaderboards -->
        <div v-else class="divide-y divide-gray-100 dark:divide-zinc-800">
          <section v-for="batch in applicationsStore.voteBatches" :key="batch.id">
            <header
              class="flex items-center justify-between gap-3 border-b border-gray-100 bg-gray-50/60 px-3 py-3 dark:border-zinc-800 dark:bg-zinc-800/40 sm:px-10"
            >
              <div class="flex min-w-0 items-center gap-2.5">
                <span class="h-4 w-1 shrink-0 rounded-full bg-[#FEBF01]"></span>
                <h2 class="truncate text-sm font-bold tracking-wide text-gray-800 dark:text-gray-100">
                  {{ batch.title }}
                </h2>
              </div>
              <span
                class="shrink-0 rounded-md bg-[#FEBF01]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#8A6800] dark:text-[#FEBF01]"
              >
                {{ t('taifa.admin.batches.levelValue', { level: batch.level }) }}
              </span>
            </header>
            <table class="w-full table-fixed text-left">
              <thead>
                <tr class="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                  <th scope="col" class="w-8 py-2 pl-3 sm:w-20 sm:pl-10">#</th>
                  <th scope="col" class="py-2 pr-2 sm:pr-3">{{ t('taifa.home.colComedian') }}</th>
                  <th scope="col" class="w-16 py-2 pr-2 text-right sm:w-20 sm:pr-3">{{ t('taifa.home.colVotes') }}</th>
                  <th scope="col" class="w-14 py-2 pr-3 min-[420px]:w-[7.5rem] sm:w-40 sm:pr-10">
                    <span class="sr-only">{{ t('taifa.home.vote') }}</span>
                  </th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-zinc-800">
                <tr
                  v-for="(applicant, index) in batch.applicants"
                  :key="applicant.id"
                  class="transition-colors hover:bg-gray-50/80 dark:hover:bg-zinc-800/40"
                >
                  <td class="py-3 pl-3 text-sm font-bold tabular-nums text-gray-500 sm:pl-10">
                    {{ ranksFor(batch.applicants)[index] }}
                  </td>
                  <td class="py-3 pr-2 sm:pr-3">
                    <p class="truncate text-sm font-semibold text-gray-900 dark:text-white">{{ applicant.name }}</p>
                    <p class="truncate text-xs text-gray-500 dark:text-gray-400">
                      {{ applicant.university || applicant.universityCode }}
                    </p>
                  </td>
                  <td class="py-3 pr-2 text-right tabular-nums sm:pr-3">
                    <p class="text-sm font-bold text-gray-900 dark:text-white">
                      {{ sharePercent(applicant.votes, batch.applicants) }}%
                    </p>
                    <p class="text-[11px] text-gray-400">
                      {{ applicant.votes.toLocaleString() }} {{ t('taifa.home.votes') }}
                    </p>
                  </td>
                  <td class="py-3 pr-3 text-right sm:pr-10">
                    <button
                      type="button"
                      class="inline-flex h-9 items-center gap-1 sm:gap-1.5 whitespace-nowrap rounded-lg border border-[#18181B]/15 px-2 text-xs font-semibold text-[#18181B] transition-all hover:border-[#FEBF01] hover:bg-[#FEBF01] hover:text-gray-950 active:scale-95 dark:border-white/15 dark:text-white sm:px-4"
                      :aria-label="t('taifa.home.vote')"
                      @click="openVoteModal(applicant)"
                    >
                      <span class="material-icons text-base">how_to_vote</span>
                      <span class="hidden min-[420px]:inline">{{ t('taifa.home.vote') }}</span>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </section>
        </div>

        <!-- Footer -->
        <footer
          class="flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-gray-100 dark:border-zinc-800 bg-gray-50/60 dark:bg-zinc-900 px-3 sm:px-10 py-4"
        >
          <p class="text-[11px] text-gray-500 dark:text-gray-400">
            {{
              cheapestPackage
                ? t('taifa.home.voteFooter', {
                    votes: cheapestPackage.votes.toLocaleString(),
                    price: cheapestPackage.price.toLocaleString(),
                  })
                : t('taifa.home.voteFooterNoPackages')
            }}
          </p>
          <div class="flex items-center gap-2">
            <img src="/taifa/taifa_logo.png" alt="Taifa House" class="h-6 w-6 rounded-full object-cover" />
            <span class="text-[11px] font-semibold text-gray-600 dark:text-gray-300">Taifa House</span>
          </div>
        </footer>
      </div>

      <!-- Right card: stats + vote share graph -->
      <aside
        class="overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 ring-1 ring-black/5 dark:ring-white/10 shadow-[0_12px_40px_rgba(15,23,42,0.08)] p-4 sm:p-6 w-full"
      >
        <p class="text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400 mb-3">
          {{ t('taifa.home.statsTitle') }}
        </p>

        <div class="grid grid-cols-2 gap-2 mb-4">
          <div class="rounded-xl bg-gray-50 dark:bg-zinc-800 px-3 py-2.5">
            <p class="text-lg font-black tabular-nums text-gray-900 dark:text-white leading-tight">
              {{ totalVotesAll.toLocaleString() }}
            </p>
            <p class="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
              {{ t('taifa.home.totalVotes') }}
            </p>
          </div>
          <div class="rounded-xl bg-gray-50 dark:bg-zinc-800 px-3 py-2.5">
            <p class="text-lg font-black tabular-nums text-gray-900 dark:text-white leading-tight">
              {{ allApplicants.length }}
            </p>
            <p class="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
              {{ t('taifa.home.contestantsShort') }}
            </p>
          </div>
        </div>

        <div
          v-if="leader"
          class="rounded-xl ring-1 ring-[#FEBF01]/40 bg-[#FEBF01]/10 px-3 py-2.5 mb-5 flex items-center gap-2.5"
        >
          <span class="material-icons text-[#8A6800] dark:text-[#FEBF01] text-xl">emoji_events</span>
          <div class="min-w-0">
            <p class="truncate text-sm font-black text-gray-900 dark:text-white">{{ leader.name }}</p>
            <p class="text-[11px] font-semibold text-gray-500 dark:text-gray-400 tabular-nums">
              {{ t('taifa.home.leading') }} · {{ leader.votes.toLocaleString() }} {{ t('taifa.home.votes') }} ({{
                sharePercent(leader.votes, allApplicants)
              }}%)
            </p>
          </div>
        </div>

        <p class="text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400 mb-3">
          {{ t('taifa.home.voteShare') }}
        </p>
        <div class="flex flex-col gap-5">
          <section v-for="batch in applicationsStore.voteBatches" :key="batch.id">
            <div class="flex items-center justify-between gap-2 mb-2">
              <div class="flex min-w-0 items-center gap-2">
                <span class="h-3.5 w-1 shrink-0 rounded-full bg-[#FEBF01]"></span>
                <p class="truncate text-xs font-black text-gray-800 dark:text-gray-100">{{ batch.title }}</p>
              </div>
              <span
                class="shrink-0 rounded-md bg-[#FEBF01]/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#8A6800] dark:text-[#FEBF01]"
              >
                {{ t('taifa.admin.batches.levelValue', { level: batch.level }) }}
              </span>
            </div>
            <div class="rounded-xl bg-gray-50/60 dark:bg-zinc-800/40 p-3" :style="{ height: chartHeight(batch) }">
              <Bar :data="batchChartData(batch)" :options="chartOptions" />
            </div>
          </section>
        </div>
      </aside>
    </section>

    <!-- Other non-open phases (closed / orientation / audition): poster banner -->
    <template v-else-if="applicationsStore.configLoaded">
      <ApplicationsClosedBanner
        :phase="applicationsStore.cycleStatus === 'open' ? 'closed' : applicationsStore.cycleStatus"
      />
    </template>

    <!-- ───── Paid Vote Modal ───── -->
    <div
      v-if="voteModal.applicant"
      class="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      @click.self="closeVoteModal"
    >
      <div
        class="w-full max-w-sm max-h-[92vh] overflow-y-auto bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl p-5 sm:p-6 text-left"
      >
        <div class="flex items-start gap-3 mb-5">
          <div class="w-10 h-10 rounded-2xl bg-[#FEBF01] text-gray-950 flex items-center justify-center shrink-0">
            <span class="material-icons">how_to_vote</span>
          </div>
          <div class="min-w-0">
            <h2 class="text-base font-black text-gray-900 dark:text-white truncate">
              {{ t('taifa.home.voteFor', { name: voteModal.applicant.name }) }}
            </h2>
            <p v-if="cheapestPackage" class="text-xs text-gray-500">
              {{
                t('taifa.home.packagesFrom', {
                  votes: cheapestPackage.votes.toLocaleString(),
                  price: cheapestPackage.price.toLocaleString(),
                })
              }}
            </p>
          </div>
          <button
            v-if="voteModal.step !== 'waiting'"
            type="button"
            class="ml-auto p-1 text-gray-400 hover:text-gray-600"
            @click="closeVoteModal"
          >
            <span class="material-icons">close</span>
          </button>
        </div>

        <!-- Step 1: choose a bundle (or a custom vote count) -->
        <template v-if="voteModal.step === 'form' && voteModal.formStep === 'bundle'">
          <label class="block text-[11px] font-bold uppercase tracking-wide text-gray-500 mb-2">
            {{ t('taifa.home.chooseBundle') }}
          </label>
          <div v-if="packagesStore.isLoading" class="flex items-center justify-center py-8 text-gray-400">
            <span class="material-icons animate-spin text-2xl">sync</span>
          </div>
          <template v-else>
            <div class="grid grid-cols-2 gap-2 mb-3">
              <button
                v-for="pkg in votePackages"
                :key="pkg.id"
                type="button"
                class="flex flex-col items-start gap-0.5 px-3.5 py-2.5 rounded-xl text-left border transition-all"
                :class="
                  voteModal.packageId === pkg.id
                    ? 'bg-[#FEBF01] border-[#FEBF01] text-gray-950'
                    : 'border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-gray-300 hover:border-[#FEBF01]'
                "
                @click="voteModal.packageId = pkg.id"
              >
                <span class="text-sm font-black tabular-nums">
                  {{ pkg.votes.toLocaleString() }} {{ t('taifa.home.votes') }}
                </span>
                <span
                  class="text-xs font-bold tabular-nums"
                  :class="voteModal.packageId === pkg.id ? 'text-gray-800' : 'text-gray-400'"
                >
                  TSh {{ pkg.price.toLocaleString() }}
                </span>
              </button>
              <button
                type="button"
                class="flex flex-col items-start gap-0.5 px-3.5 py-2.5 rounded-xl text-left border border-dashed transition-all"
                :class="
                  isCustomVotes
                    ? 'bg-[#FEBF01] border-[#FEBF01] text-gray-950'
                    : 'border-gray-300 dark:border-zinc-600 text-gray-600 dark:text-gray-300 hover:border-[#FEBF01]'
                "
                @click="voteModal.packageId = 'custom'"
              >
                <span class="text-sm font-black">{{ t('taifa.home.customBundle') }}</span>
                <span class="text-xs font-bold" :class="isCustomVotes ? 'text-gray-800' : 'text-gray-400'">
                  {{ t('taifa.home.perVoteRate', { fee: applicationsStore.voteFee.toLocaleString() }) }}
                </span>
              </button>
            </div>

            <div v-if="isCustomVotes" class="mb-3">
              <input
                v-model.number="voteModal.customVotes"
                type="number"
                inputmode="numeric"
                min="1"
                step="1"
                :placeholder="t('taifa.home.customVotesPlaceholder')"
                class="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-sm font-bold tabular-nums text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FEBF01]"
              />
            </div>

            <div v-if="selectedPackage" class="flex items-center gap-3 mb-4">
              <span class="text-[11px] font-bold uppercase tracking-wide text-gray-500">
                {{ t('taifa.home.quantity') }}
              </span>
              <div class="ml-auto flex items-center gap-2">
                <button
                  type="button"
                  class="w-8 h-8 rounded-lg border border-gray-200 dark:border-zinc-700 text-sm font-black text-gray-700 dark:text-gray-200 disabled:opacity-40 hover:border-[#FEBF01] transition-all"
                  :disabled="voteModal.quantity <= 1"
                  @click="voteModal.quantity = Math.max(1, voteModal.quantity - 1)"
                >
                  −
                </button>
                <span class="w-10 text-center text-sm font-black tabular-nums text-gray-900 dark:text-white">
                  {{ voteModal.quantity }}
                </span>
                <button
                  type="button"
                  class="w-8 h-8 rounded-lg border border-gray-200 dark:border-zinc-700 text-sm font-black text-gray-700 dark:text-gray-200 disabled:opacity-40 hover:border-[#FEBF01] transition-all"
                  :disabled="voteModal.quantity >= 100"
                  @click="voteModal.quantity = Math.min(100, voteModal.quantity + 1)"
                >
                  +
                </button>
              </div>
            </div>

            <div
              v-if="canChooseBundle"
              class="flex items-center justify-between bg-gray-50 dark:bg-zinc-800 rounded-xl px-4 py-3 mb-4"
            >
              <span class="text-xs font-bold text-gray-500">{{ t('taifa.home.totalToPay') }}</span>
              <span class="text-lg font-black text-gray-900 dark:text-white tabular-nums">
                {{ totalVotes.toLocaleString() }} {{ t('taifa.home.votes') }} · TSh
                {{ totalAmount.toLocaleString() }}
              </span>
            </div>
          </template>

          <button
            type="button"
            class="w-full py-3 rounded-xl bg-[#FEBF01] hover:bg-[#E5AC00] disabled:opacity-50 disabled:cursor-not-allowed text-gray-950 font-black text-sm flex items-center justify-center gap-2 shadow transition-all"
            :disabled="!canChooseBundle"
            @click="voteModal.formStep = 'pay'"
          >
            <span>{{ t('taifa.home.continueBtn') }}</span>
            <span class="material-icons text-base">arrow_forward</span>
          </button>
        </template>

        <!-- Step 2: payment — bundle summary + payer phone -->
        <template v-else-if="voteModal.step === 'form'">
          <div class="flex items-center justify-between gap-2 bg-gray-50 dark:bg-zinc-800 rounded-xl px-4 py-3 mb-4">
            <span class="text-sm font-bold text-gray-900 dark:text-white tabular-nums">
              <template v-if="selectedPackage">
                {{
                  t('taifa.home.bundleSummary', {
                    qty: voteModal.quantity,
                    name: selectedPackage.name,
                    votes: totalVotes.toLocaleString(),
                    price: totalAmount.toLocaleString(),
                  })
                }}
              </template>
              <template v-else>
                {{ totalVotes.toLocaleString() }} {{ t('taifa.home.votes') }} · TSh
                {{ totalAmount.toLocaleString() }}
              </template>
            </span>
            <button
              type="button"
              class="text-xs font-bold text-[#8A6800] dark:text-[#FEBF01] hover:underline shrink-0"
              @click="voteModal.formStep = 'bundle'"
            >
              {{ t('taifa.home.changeBundle') }}
            </button>
          </div>

          <label class="block text-[11px] font-bold uppercase tracking-wide text-gray-500 mb-2">
            {{ t('taifa.home.payerPhone') }}
          </label>
          <input
            v-model="voteModal.phone"
            type="tel"
            inputmode="tel"
            placeholder="0712 345 678"
            class="w-full mb-4 px-3 py-2.5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-sm font-mono text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FEBF01]"
          />

          <p v-if="voteModal.error" class="text-xs text-red-600 font-bold mb-3">{{ voteModal.error }}</p>

          <button
            type="button"
            class="w-full py-3 rounded-xl bg-[#FEBF01] hover:bg-[#E5AC00] disabled:opacity-50 disabled:cursor-not-allowed text-gray-950 font-black text-sm flex items-center justify-center gap-2 shadow transition-all"
            :disabled="!canPay || voteModal.submitting"
            @click="submitVote"
          >
            <span v-if="voteModal.submitting" class="material-icons text-base animate-spin">sync</span>
            <span>{{ t('taifa.home.payAndVote', { amount: totalAmount.toLocaleString() }) }}</span>
          </button>
        </template>

        <!-- Step: waiting for webhook -->
        <div v-else-if="voteModal.step === 'waiting'">
          <PaymentWaitingPanel
            :phone="voteModal.phone"
            :checking="checkingVote"
            @check="checkVoteNow"
            @back="backToVoteForm"
            @cancel="closeVoteModal"
          />
        </div>

        <!-- Step: done -->
        <div v-else-if="voteModal.step === 'done'" class="text-center py-4">
          <span class="material-icons text-5xl text-emerald-500 mb-3">check_circle</span>
          <p class="font-black text-gray-900 dark:text-white text-sm mb-4">
            {{ t('taifa.home.votesAdded', { name: voteModal.applicant.name, pct: currentShare }) }}
          </p>
          <button
            type="button"
            class="w-full py-2.5 rounded-xl bg-[#FEBF01] text-gray-950 font-black text-sm"
            @click="closeVoteModal"
          >
            {{ t('taifa.home.done') }}
          </button>
        </div>

        <!-- Step: failed / timed out -->
        <div v-else class="text-center py-4">
          <span
            class="material-icons text-5xl mb-3"
            :class="voteModal.step === 'failed' ? 'text-red-500' : 'text-amber-500'"
          >
            {{ voteModal.step === 'failed' ? 'error' : 'schedule' }}
          </span>
          <p class="font-black text-gray-900 dark:text-white text-sm mb-4">
            {{ voteModal.step === 'failed' ? t('taifa.home.voteFailed') : t('taifa.home.votePending') }}
          </p>
          <button
            type="button"
            class="w-full py-2.5 rounded-xl border border-gray-200 dark:border-zinc-700 text-gray-700 dark:text-gray-300 font-bold text-sm"
            @click="closeVoteModal"
          >
            {{ t('taifa.home.done') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { Bar } from 'vue-chartjs'
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Tooltip } from 'chart.js'
import type { ChartOptions } from 'chart.js'
import { useComedianApplicationsStore } from '../../stores/comedian-applications'
import type { VoteBatch, VoteListApplicant } from '../../stores/comedian-applications'
import { useVotePackagesStore } from '../../stores/vote-packages'
import type { VotePackage } from '../../stores/vote-packages'
import { findPendingPayment, savePendingPayment } from '../../lib/pending-payments'
import PaymentWaitingPanel from '../../components/PaymentWaitingPanel.vue'
import ApplicationsClosedBanner from '../../components/ApplicationsClosedBanner.vue'

const { t } = useI18n()
const applicationsStore = useComedianApplicationsStore()
const packagesStore = useVotePackagesStore()

const votePackages = computed(() => packagesStore.forPurpose('comedian'))
const cheapestPackage = computed<VotePackage | null>(() =>
  votePackages.value.reduce<VotePackage | null>((min, p) => (!min || p.price < min.price ? p : min), null),
)

const isLoading = ref(true)

const sharePercent = (votes: number, applicants: VoteListApplicant[]) => {
  const total = applicants.reduce((sum, applicant) => sum + applicant.votes, 0)
  return total > 0 ? ((votes / total) * 100).toFixed(1) : '0.0'
}

/** Competition ranking — tied vote counts share the same rank. */
const ranksFor = (applicants: VoteListApplicant[]) =>
  applicants.map((applicant) => 1 + applicants.filter((other) => other.votes > applicant.votes).length)

// ── Leaderboard stats (right sidebar) ─────────────────────────
const allApplicants = computed(() => applicationsStore.voteBatches.flatMap((b) => b.applicants))
const totalVotesAll = computed(() => allApplicants.value.reduce((sum, a) => sum + a.votes, 0))
const rankedApplicants = computed(() => [...allApplicants.value].sort((a, b) => b.votes - a.votes))
const leader = computed(() => rankedApplicants.value[0] || null)

/** Per-batch graph data — each competition (e.g. IFM Champions, National
 * Champion) gets its own vote-share chart. */
const batchRanked = (batch: VoteBatch) => [...batch.applicants].sort((a, b) => b.votes - a.votes)

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip)

const batchChartData = (batch: VoteBatch) => {
  const ranked = batchRanked(batch)
  return {
    labels: ranked.map((a) => a.name),
    datasets: [
      {
        data: ranked.map((a) => a.votes),
        backgroundColor: '#FEBF01',
        hoverBackgroundColor: '#E5AC00',
        borderRadius: 5,
        barThickness: 18,
      },
    ],
  }
}

const chartOptions: ChartOptions<'bar'> = {
  indexAxis: 'y',
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: (ctx) => ` ${(ctx.parsed.x ?? 0).toLocaleString()} votes`,
      },
    },
  },
  scales: {
    x: {
      beginAtZero: true,
      grid: { color: 'rgba(148,163,184,0.15)' },
      ticks: { font: { size: 10 }, color: '#9CA3AF' },
    },
    y: {
      grid: { display: false },
      ticks: { font: { size: 11 }, color: '#6B7280' },
    },
  },
}

const chartHeight = (batch: VoteBatch) => `${Math.max(120, batch.applicants.length * 36 + 32)}px`

// ── Paid vote modal ───────────────────────────────────────────
type Step = 'form' | 'waiting' | 'done' | 'failed' | 'pending'

const voteModal = reactive({
  applicant: null as VoteListApplicant | null,
  step: 'form' as Step,
  formStep: 'bundle' as 'bundle' | 'pay',
  packageId: '',
  quantity: 1,
  customVotes: 0,
  phone: '',
  submitting: false,
  error: '',
})

/** The voted applicant's share after the vote list refreshes. */
const currentShare = computed(() => {
  const a = applicationsStore.voteList.find((x) => x.id === voteModal.applicant?.id)
  const batch = applicationsStore.voteBatches.find((candidate) => candidate.id === a?.batchId)
  return sharePercent(a?.votes ?? 0, batch?.applicants ?? [])
})

// Payer picks an admin-defined vote bundle — backend charges
// package.price x quantity and credits package.votes x quantity.
const VOTE_DRAFT_KEY = 'taifa_vote_draft'

// Restore the in-progress vote form so a refresh/back doesn't wipe it.
try {
  const draft = JSON.parse(sessionStorage.getItem(VOTE_DRAFT_KEY) || 'null')
  if (draft) {
    voteModal.phone = draft.phone || ''
    voteModal.packageId = draft.packageId || ''
    const qty = Number(draft.quantity)
    if (qty >= 1 && qty <= 100) voteModal.quantity = qty
    const custom = Math.floor(Number(draft.customVotes))
    if (custom >= 1) voteModal.customVotes = custom
  }
} catch {
  /* ignore storage access error */
}

// Preselect the first package once the list loads; also repairs a stale
// draft/pending packageId that no longer exists. 'custom' stays untouched.
watch(
  votePackages,
  (list) => {
    if (voteModal.packageId !== 'custom' && !list.some((p) => p.id === voteModal.packageId)) {
      voteModal.packageId = list[0]?.id || 'custom'
    }
  },
  { immediate: true },
)

watch(
  () => [voteModal.phone, voteModal.packageId, voteModal.quantity, voteModal.customVotes],
  ([phone, packageId, quantity, customVotes]) => {
    try {
      sessionStorage.setItem(VOTE_DRAFT_KEY, JSON.stringify({ phone, packageId, quantity, customVotes }))
    } catch {
      /* ignore storage access error */
    }
  },
)

const isCustomVotes = computed(() => voteModal.packageId === 'custom')
const customVotesCount = computed(() => Math.max(0, Math.floor(Number(voteModal.customVotes) || 0)))
const selectedPackage = computed(() =>
  isCustomVotes.value ? null : votePackages.value.find((p) => p.id === voteModal.packageId) || null,
)
const totalVotes = computed(() =>
  isCustomVotes.value ? customVotesCount.value : (selectedPackage.value?.votes || 0) * voteModal.quantity,
)
const totalAmount = computed(() =>
  isCustomVotes.value
    ? customVotesCount.value * applicationsStore.voteFee
    : (selectedPackage.value?.price || 0) * voteModal.quantity,
)
const canChooseBundle = computed(() => (isCustomVotes.value ? totalVotes.value >= 1 : !!selectedPackage.value))
const canPay = computed(() => canChooseBundle.value && voteModal.phone.replace(/\D/g, '').length >= 9)

const checkingVote = ref(false)
const votePaymentId = ref('')

let pollTimer: ReturnType<typeof setTimeout> | null = null
const stopPolling = () => {
  if (pollTimer) clearTimeout(pollTimer)
  pollTimer = null
}

const openVoteModal = (applicant: VoteListApplicant) => {
  packagesStore.fetchPackages('comedian')
  // A cancelled payment stays in pending-payments — reopen the waiting step
  // instead of initiating (and charging) a second payment for the same applicant.
  const pending = findPendingPayment('comedian_vote', applicant.id)
  if (pending) {
    Object.assign(voteModal, {
      applicant,
      step: 'waiting',
      formStep: pending.packageId || pending.customVotes ? 'pay' : 'bundle',
      packageId: pending.packageId || (pending.customVotes ? 'custom' : ''),
      quantity: pending.quantity || 1,
      customVotes: pending.customVotes || 0,
      phone: pending.phone || '',
      submitting: false,
      error: '',
    })
    votePaymentId.value = pending.paymentId
    pollVote(pending.paymentId, Date.now() + 120_000)
    checkVoteNow()
    return
  }
  Object.assign(voteModal, {
    applicant,
    step: 'form',
    formStep: 'bundle',
    submitting: false,
    error: '',
  })
  votePaymentId.value = ''
}

const closeVoteModal = () => {
  stopPolling()
  voteModal.applicant = null
}

/** Applies a status response to the vote modal. Returns true when the
 * payment reached a terminal state (confirmed or failed). */
const applyVoteStatus = (s: { confirmed?: boolean; payment_status?: string } | null): boolean => {
  if (s?.confirmed) {
    voteModal.step = 'done'
    applicationsStore.fetchVoteList()
    return true
  }
  if (s && ['failed', 'underpaid'].includes(s.payment_status ?? '')) {
    voteModal.step = 'failed'
    return true
  }
  return false
}

const pollVote = (paymentId: string, deadline: number) => {
  pollTimer = setTimeout(async () => {
    const s = await applicationsStore.fetchVoteStatus(paymentId)
    if (!applyVoteStatus(s)) {
      if (Date.now() > deadline) voteModal.step = 'pending'
      else pollVote(paymentId, deadline)
    }
  }, 3000)
}

const checkVoteNow = async () => {
  if (!votePaymentId.value || checkingVote.value) return
  checkingVote.value = true
  try {
    const settled = applyVoteStatus(await applicationsStore.fetchVoteStatus(votePaymentId.value))
    // Still unpaid — re-initiate so a fresh USSD prompt is pushed.
    if (!settled) await submitVote()
  } finally {
    checkingVote.value = false
  }
}

const backToVoteForm = () => {
  stopPolling()
  voteModal.step = 'form'
}

/** Reopens the vote modal if a vote payment was left unfinished earlier.
 * If it already settled, show the done state; otherwise reopen the form
 * prefilled so pressing pay pushes a fresh USSD prompt. */
const resumePendingVote = async () => {
  const pending = findPendingPayment('comedian_vote')
  if (!pending) return
  const applicant = applicationsStore.voteList.find((a) => a.id === pending.referenceId)
  if (!applicant) return
  const s = await applicationsStore.fetchVoteStatus(pending.paymentId)
  const settled = !!(s && (s.confirmed || s.payment_status === 'paid'))
  if (settled) applicationsStore.fetchVoteList()
  Object.assign(voteModal, {
    applicant,
    step: settled ? 'done' : 'form',
    formStep: pending.packageId || pending.customVotes ? 'pay' : 'bundle',
    packageId: pending.packageId || (pending.customVotes ? 'custom' : ''),
    quantity: pending.quantity || 1,
    customVotes: pending.customVotes || 0,
    phone: pending.phone || '',
    submitting: false,
    error: '',
  })
}

const submitVote = async () => {
  if (!voteModal.applicant || !canPay.value) return
  voteModal.submitting = true
  voteModal.error = ''
  try {
    const res = await applicationsStore.buyVotes(
      voteModal.applicant.id,
      isCustomVotes.value ? '' : voteModal.packageId,
      isCustomVotes.value ? 1 : voteModal.quantity,
      totalAmount.value,
      voteModal.phone,
      isCustomVotes.value ? totalVotes.value : undefined,
    )
    votePaymentId.value = res.payment_id
    savePendingPayment({
      paymentId: res.payment_id,
      purpose: 'comedian_vote',
      referenceId: voteModal.applicant.id,
      label: voteModal.applicant.name,
      amount: res.amount,
      votesCount: res.votes_count,
      packageId: isCustomVotes.value ? '' : voteModal.packageId,
      quantity: voteModal.quantity,
      customVotes: isCustomVotes.value ? totalVotes.value : undefined,
      phone: voteModal.phone,
    })
    voteModal.step = 'waiting'
    pollVote(res.payment_id, Date.now() + 120_000)
  } catch (e: any) {
    voteModal.error = e?.response?.data?.detail || t('taifa.home.voteFailed')
  } finally {
    voteModal.submitting = false
  }
}

onMounted(async () => {
  try {
    await applicationsStore.fetchConfig()
    // Vote data is only needed while the voting phase is live.
    if (applicationsStore.cycleStatus === 'voting') {
      packagesStore.fetchPackages('comedian')
      await applicationsStore.fetchVoteList()
      resumePendingVote()
    }
  } finally {
    isLoading.value = false
  }
})

onBeforeUnmount(stopPolling)
</script>
