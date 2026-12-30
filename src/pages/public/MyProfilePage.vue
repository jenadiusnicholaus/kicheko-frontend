<template>
  <div class="w-full max-w-5xl mx-auto px-4 py-6 sm:py-8">
    <div class="flex flex-col sm:flex-row gap-4">
      <!-- Drawer backdrop (mobile) -->
      <div v-if="mobileMenuOpen" class="fixed inset-0 bg-black/50 z-40 sm:hidden" @click="mobileMenuOpen = false"></div>

      <!-- Account sidebar — vertical rail on desktop, slide-in drawer on mobile -->
      <aside
        class="fixed sm:static inset-y-0 left-0 z-50 w-64 sm:w-52 shrink-0 -translate-x-full sm:translate-x-0 transition-transform duration-200"
        :class="{ 'translate-x-0': mobileMenuOpen }"
      >
        <nav
          class="h-full sm:h-auto flex flex-col gap-1 p-3 sm:p-2 bg-white dark:bg-[#18181b] border-r sm:border border-gray-200 dark:border-gray-800 shadow-xl sm:shadow-sm sm:rounded-2xl overflow-y-auto"
        >
          <div class="flex items-center justify-between px-2 py-1.5 sm:hidden">
            <span class="text-xs font-black text-gray-900 dark:text-white">Taifa House</span>
            <button
              type="button"
              class="p-1 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-zinc-800 cursor-pointer"
              @click="mobileMenuOpen = false"
            >
              <span class="material-icons text-lg">close</span>
            </button>
          </div>
          <button
            v-for="tab in viewTabs"
            :key="tab.key"
            type="button"
            class="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left cursor-pointer"
            :class="
              viewTab === tab.key
                ? 'bg-amber-400 text-gray-950 shadow-sm'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-800'
            "
            @click="((viewTab = tab.key), (mobileMenuOpen = false))"
          >
            <span class="material-icons text-base">{{ tab.icon }}</span>
            {{ tab.label }}
          </button>
          <div class="h-px bg-gray-100 dark:bg-zinc-800 my-1"></div>
          <RouterLink
            v-for="link in publicLinks"
            :key="link.to"
            :to="link.to"
            class="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-all"
            @click="mobileMenuOpen = false"
          >
            <span class="material-icons text-base">{{ link.icon }}</span>
            {{ link.label }}
          </RouterLink>
          <button
            type="button"
            class="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-all cursor-pointer text-left"
            @click="logout"
          >
            <span class="material-icons text-base">logout</span>
            {{ t('taifa.layout.logout') }}
          </button>
        </nav>
      </aside>

      <!-- Main column -->
      <div class="flex-1 min-w-0 space-y-4">
        <!-- Mobile: hamburger opens the account drawer -->
        <button
          type="button"
          class="sm:hidden flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#18181b] border border-gray-200 dark:border-gray-800 shadow-sm text-xs font-bold text-gray-700 dark:text-gray-200 cursor-pointer"
          :aria-label="t('taifa.profile.menuItem')"
          @click="mobileMenuOpen = true"
        >
          <span class="material-icons text-lg">menu</span>
          {{ t('taifa.profile.menuItem') }}
        </button>

        <!-- Dashboard header card -->
        <div
          class="flex items-center gap-3.5 p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#18181b] border border-gray-200 dark:border-gray-800 shadow-sm"
        >
          <div
            class="w-14 h-14 rounded-2xl bg-amber-400 text-gray-950 flex items-center justify-center font-black text-xl shadow-md shrink-0 overflow-hidden"
          >
            <img
              v-if="avatarUrl && !avatarFailed"
              :src="avatarUrl"
              :alt="displayName"
              referrerpolicy="no-referrer"
              class="w-full h-full object-cover"
              @error="avatarFailed = true"
            />
            <span v-else>{{ userInitial }}</span>
          </div>
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="text-lg sm:text-xl font-black text-gray-900 dark:text-white tracking-tight truncate">
                {{ displayName }}
              </h1>
              <span
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black"
                :class="statusChipClass"
              >
                <span class="w-1.5 h-1.5 rounded-full bg-current"></span>
                {{ statusLabel }}
              </span>
            </div>
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">
              {{ authStore.user?.username ? `@${authStore.user.username}` : ''
              }}<span v-if="authStore.user?.email"
                >{{ authStore.user?.username ? ' · ' : '' }}{{ authStore.user.email }}</span
              >
            </p>
          </div>
          <button
            type="button"
            class="shrink-0 px-3 py-2 rounded-xl border border-gray-200 dark:border-zinc-700 text-[11px] font-bold text-gray-600 dark:text-gray-300 hover:border-red-300 hover:text-red-500 transition-colors flex items-center gap-1"
            @click="logout"
          >
            <span class="material-icons text-sm">logout</span>
            <span class="hidden sm:inline">{{ t('taifa.profile.logout') }}</span>
          </button>
        </div>

        <!-- One-time credentials card — one-time, sits on top of whichever view is active -->
        <div
          v-if="newCredentials"
          class="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#18181b] border border-gray-200 dark:border-gray-800 border-l-4 border-l-amber-400 shadow-sm"
        >
          <h2 class="text-sm font-black text-gray-900 dark:text-white flex items-center gap-2 mb-1">
            <span class="material-icons text-base">key</span>
            {{ t('taifa.profile.newCredsTitle') }}
          </h2>
          <p class="text-[11px] text-gray-500 dark:text-gray-400 mb-3">{{ t('taifa.profile.newCredsDesc') }}</p>

          <div class="rounded-xl bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 p-3 mb-3">
            <div class="flex items-center justify-between gap-3">
              <div class="min-w-0">
                <p class="text-[10px] font-black uppercase tracking-wider text-gray-400 dark:text-gray-500">
                  {{ t('taifa.register.credUsername') }}
                </p>
                <p class="text-sm font-black text-gray-900 dark:text-white truncate">{{ newCredentials.username }}</p>
              </div>
              <button
                type="button"
                class="shrink-0 px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-[10px] font-black text-gray-600 dark:text-gray-300 flex items-center gap-1 cursor-pointer"
                @click="copyCredential('username', newCredentials.username)"
              >
                <span class="material-icons text-xs">{{ copiedField === 'username' ? 'check' : 'content_copy' }}</span>
                {{ copiedField === 'username' ? t('taifa.register.credCopied') : t('taifa.register.credCopy') }}
              </button>
            </div>
            <div class="h-px bg-gray-200 dark:bg-zinc-700 my-2.5"></div>
            <div class="flex items-center justify-between gap-3">
              <div class="min-w-0">
                <p class="text-[10px] font-black uppercase tracking-wider text-gray-400 dark:text-gray-500">
                  {{ t('taifa.register.credPassword') }}
                </p>
                <p class="text-sm font-black text-gray-900 dark:text-white truncate tracking-wide">
                  {{ newCredentials.password }}
                </p>
              </div>
              <button
                type="button"
                class="shrink-0 px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-[10px] font-black text-gray-600 dark:text-gray-300 flex items-center gap-1 cursor-pointer"
                @click="copyCredential('password', newCredentials.password)"
              >
                <span class="material-icons text-xs">{{ copiedField === 'password' ? 'check' : 'content_copy' }}</span>
                {{ copiedField === 'password' ? t('taifa.register.credCopied') : t('taifa.register.credCopy') }}
              </button>
            </div>
          </div>

          <p class="text-[10px] font-semibold text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-1">
            <span class="material-icons text-xs">warning_amber</span>
            {{ t('taifa.register.credKeepSafe') }}
          </p>

          <div class="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              class="flex-1 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-gray-950 text-xs font-black flex items-center justify-center gap-1.5 shadow transition-all cursor-pointer"
              @click="downloadCredentials"
            >
              <span class="material-icons text-sm">download</span>
              {{ t('taifa.profile.credDownload') }}
            </button>
            <button
              type="button"
              class="flex-1 py-2 rounded-xl border border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-gray-300 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-all cursor-pointer"
              @click="dismissCredentials"
            >
              <span class="material-icons text-sm">check</span>
              {{ t('taifa.profile.credDismiss') }}
            </button>
          </div>
        </div>

        <!-- ── Overview view ── -->
        <div v-show="viewTab === 'overview'" class="space-y-4">
          <!-- Stat cards -->
          <div v-if="app" class="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div
              class="p-3 rounded-2xl bg-white dark:bg-[#18181b] border border-gray-200 dark:border-gray-800 shadow-sm"
            >
              <div class="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 mb-1">
                <span class="material-icons text-base text-gray-400 dark:text-gray-500">payments</span>
                <span class="text-[10px] font-bold uppercase tracking-wider">{{ t('taifa.profile.statPayment') }}</span>
              </div>
              <div
                class="text-sm font-black"
                :class="app.paymentStatus === 'paid' ? 'text-emerald-600' : 'text-amber-600'"
              >
                {{ app.paymentStatus === 'paid' ? t('taifa.profile.paidBadge') : t('taifa.profile.unpaidBadge') }}
              </div>
            </div>
            <div
              class="p-3 rounded-2xl bg-white dark:bg-[#18181b] border border-gray-200 dark:border-gray-800 shadow-sm"
            >
              <div class="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 mb-1">
                <span class="material-icons text-base text-gray-400 dark:text-gray-500">assignment</span>
                <span class="text-[10px] font-bold uppercase tracking-wider">{{ t('taifa.profile.statStatus') }}</span>
              </div>
              <div class="text-sm font-black text-gray-900 dark:text-white">{{ statusLabel }}</div>
            </div>
            <div
              class="p-3 rounded-2xl bg-white dark:bg-[#18181b] border border-gray-200 dark:border-gray-800 shadow-sm"
            >
              <div class="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 mb-1">
                <span class="material-icons text-base text-gray-400 dark:text-gray-500">school</span>
                <span class="text-[10px] font-bold uppercase tracking-wider">{{ t('taifa.register.university') }}</span>
              </div>
              <div class="text-sm font-black text-gray-900 dark:text-white truncate">{{ app.university || '—' }}</div>
            </div>
            <div
              class="p-3 rounded-2xl bg-white dark:bg-[#18181b] border border-gray-200 dark:border-gray-800 shadow-sm"
            >
              <div class="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 mb-1">
                <span class="material-icons text-base text-gray-400 dark:text-gray-500">event</span>
                <span class="text-[10px] font-bold uppercase tracking-wider">{{ t('taifa.profile.statApplied') }}</span>
              </div>
              <div class="text-sm font-black text-gray-900 dark:text-white">{{ app.appliedAt || '—' }}</div>
            </div>
          </div>

          <!-- Application details -->
          <div
            v-if="app"
            class="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#18181b] border border-gray-200 dark:border-gray-800 shadow-sm"
          >
            <h2 class="text-sm font-black text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <span class="material-icons text-amber-500">badge</span>
              {{ t('taifa.register.stepDetails') }}
            </h2>
            <dl class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
              <div>
                <dt class="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                  {{ t('taifa.register.firstName') }} / {{ t('taifa.register.lastName') }}
                </dt>
                <dd class="font-bold text-gray-900 dark:text-white">{{ app.displayName || '—' }}</dd>
              </div>
              <div>
                <dt class="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                  {{ t('taifa.register.phone') }}
                </dt>
                <dd class="font-bold text-gray-900 dark:text-white">{{ app.phone || '—' }}</dd>
              </div>
              <div>
                <dt class="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                  {{ t('taifa.register.email') }}
                </dt>
                <dd class="font-bold text-gray-900 dark:text-white truncate">{{ app.email || '—' }}</dd>
              </div>
              <div>
                <dt class="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                  {{ t('taifa.register.category') }}
                </dt>
                <dd class="font-bold text-gray-900 dark:text-white">{{ app.entertainmentType || '—' }}</dd>
              </div>
              <div class="sm:col-span-2">
                <dt class="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                  {{ t('taifa.register.university') }}
                </dt>
                <dd class="font-bold text-gray-900 dark:text-white">{{ app.university || '—' }}</dd>
              </div>
              <div>
                <dt class="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                  {{ t('taifa.profile.auditionSeason') }}
                </dt>
                <dd class="font-bold text-gray-900 dark:text-white">{{ app.auditionYear || '—' }}</dd>
              </div>
            </dl>
          </div>
        </div>
        <!-- ── end overview view ── -->

        <!-- ── Progress view ── -->
        <div v-show="viewTab === 'progress'">
          <!-- Application progress card -->
          <div
            class="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#18181b] border border-gray-200 dark:border-gray-800 shadow-sm"
          >
            <h2 class="text-sm font-black text-gray-900 dark:text-white flex items-center gap-2 mb-5">
              <span class="material-icons text-amber-500">timeline</span>
              {{ t('taifa.profile.applicationTitle') }}
            </h2>

            <!-- Loading -->
            <div v-if="!store.myApplicationLoaded" class="py-10 text-center text-gray-400">
              <span class="material-icons text-3xl animate-spin">progress_activity</span>
            </div>

            <template v-else>
              <!-- Application journey — slim step indicator (same on all screens) -->
              <ol class="flex mb-6">
                <li v-for="(s, i) in profileSteps" :key="i" class="relative flex-1 flex flex-col items-center">
                  <!-- connector halves — always meet at the circle centre -->
                  <span
                    v-if="i > 0"
                    class="absolute top-[11px] left-0 h-0.5 w-1/2"
                    :class="
                      i <= profileStepIndex || app?.status === 'approved'
                        ? 'bg-emerald-400'
                        : 'bg-gray-200 dark:bg-zinc-700'
                    "
                  ></span>
                  <span
                    v-if="i < profileSteps.length - 1"
                    class="absolute top-[11px] right-0 h-0.5 w-1/2"
                    :class="
                      i < profileStepIndex || app?.status === 'approved'
                        ? 'bg-emerald-400'
                        : 'bg-gray-200 dark:bg-zinc-700'
                    "
                  ></span>
                  <span
                    class="relative z-10 w-6 h-6 rounded-full flex items-center justify-center border-2"
                    :class="stepDotClass(i)"
                  >
                    <span class="material-icons text-[13px] leading-none">
                      {{ stepState(i) === 'done' ? 'check' : stepState(i) === 'waiting' ? 'hourglass_empty' : s.icon }}
                    </span>
                  </span>
                  <span
                    class="mt-1.5 text-[9px] sm:text-[10px] font-bold text-center leading-tight max-w-full truncate"
                    :class="stepLabelClass(i)"
                  >
                    {{ s.label }}
                  </span>
                </li>
              </ol>

              <!-- No application yet — finish the details right here -->
              <div v-if="!app">
                <p class="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  {{ t('taifa.profile.completeDetailsDesc') }}
                </p>

                <!-- Identity comes from the signed-in account -->
                <div
                  class="rounded-xl bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 px-3.5 py-3 mb-4 flex items-center gap-3"
                >
                  <span class="material-icons text-lg text-gray-400">account_circle</span>
                  <div class="min-w-0 text-sm">
                    <p class="font-bold text-gray-900 dark:text-white truncate">{{ displayName || '—' }}</p>
                    <p class="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                      {{ authStore.user?.email || (authStore.user?.username ? `@${authStore.user.username}` : '—') }}
                    </p>
                  </div>
                </div>

                <form class="space-y-4" @submit.prevent="submitDetails">
                  <div>
                    <label class="block text-xs font-bold text-gray-800 dark:text-gray-200 mb-1.5">
                      {{ t('taifa.register.university') }}
                    </label>
                    <VaSelect
                      :key="uniStore.universities.length"
                      v-model="detailsForm.university"
                      :options="uniOptions"
                      value-by="value"
                      text-by="text"
                      searchable
                      highlight-matched-text
                      :loading="uniStore.isLoading"
                      :placeholder="t('taifa.register.selectUniversity')"
                      :search-placeholder-text="t('taifa.register.searchUniversity')"
                      :no-options-text="t('taifa.register.noUniversityFound')"
                      :max-height="'280px'"
                      class="uni-search-select w-full"
                    >
                      <template #prependInner>
                        <span class="material-icons text-lg text-gray-400 mr-1">school</span>
                      </template>
                    </VaSelect>
                  </div>

                  <div>
                    <label class="block text-xs font-bold text-gray-800 dark:text-gray-200 mb-1.5">
                      {{ t('taifa.register.category') }}
                    </label>
                    <div class="relative">
                      <span
                        class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400"
                      >
                        <span class="material-icons text-lg">theater_comedy</span>
                      </span>
                      <select
                        v-model="detailsForm.category"
                        :required="entTypesStore.activeTypes.length > 0"
                        class="w-full pl-10 pr-10 py-3 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50/50 dark:bg-zinc-800/60 text-sm text-gray-900 dark:text-white focus:bg-white dark:focus:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#FEBF01] focus:border-[#FEBF01] transition-all appearance-none cursor-pointer"
                      >
                        <option value="" disabled>{{ t('taifa.register.selectCategory') }}</option>
                        <option v-for="type in entTypesStore.activeTypes" :key="type.id" :value="type.id">
                          {{ type.name }}
                        </option>
                      </select>
                      <span
                        class="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-gray-400"
                      >
                        <span class="material-icons text-lg">expand_more</span>
                      </span>
                    </div>
                  </div>

                  <div>
                    <label class="block text-xs font-bold text-gray-800 dark:text-gray-200 mb-1.5">
                      {{ t('taifa.register.phone') }}
                    </label>
                    <div
                      class="relative flex rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50/50 dark:bg-zinc-800/60 focus-within:ring-2 focus-within:ring-[#FEBF01] focus-within:border-[#FEBF01] transition-all overflow-hidden"
                    >
                      <span class="pl-3.5 flex items-center text-gray-400">
                        <span class="material-icons text-lg">call</span>
                      </span>
                      <div
                        class="flex items-center gap-1.5 px-2.5 py-3 border-r border-gray-200 dark:border-zinc-700 text-xs font-bold text-gray-700 dark:text-gray-300"
                      >
                        <span class="text-base">🇹🇿</span>
                        <span>+255</span>
                      </div>
                      <input
                        v-model="detailsForm.phone"
                        type="tel"
                        required
                        placeholder="712 345 678"
                        class="w-full px-3 py-3 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label class="block text-xs font-bold text-gray-800 dark:text-gray-200 mb-1.5">
                      {{ t('taifa.register.whyApplying') }}
                    </label>
                    <textarea
                      v-model="detailsForm.bio"
                      rows="3"
                      :placeholder="t('taifa.register.whyApplyingPlaceholder')"
                      class="w-full px-3.5 py-3 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50/50 dark:bg-zinc-800/60 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:bg-white dark:focus:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#FEBF01] focus:border-[#FEBF01] transition-all resize-none"
                    ></textarea>
                  </div>

                  <p v-if="detailsError" class="text-xs font-bold text-red-500">{{ detailsError }}</p>

                  <button
                    type="submit"
                    :disabled="detailsSubmitting"
                    class="w-full py-3.5 rounded-xl bg-[#FEBF01] hover:bg-[#E5AC00] text-gray-950 text-sm font-black flex items-center justify-center gap-2 shadow-md transition-all disabled:opacity-60 cursor-pointer"
                  >
                    <span v-if="detailsSubmitting" class="material-icons animate-spin text-base">sync</span>
                    <span>{{
                      detailsSubmitting ? t('taifa.register.confirming') : t('taifa.register.continueBtn')
                    }}</span>
                    <span v-if="!detailsSubmitting" class="material-icons text-base">arrow_forward</span>
                  </button>
                </form>
              </div>

              <template v-else>
                <!-- Current step: pay the fee — checkout lives inside the profile -->
                <PayItCheckout
                  v-if="profileStepIndex === 1"
                  embedded
                  :application-id="app.id"
                  :applicant-name="app.displayName || `${app.firstName} ${app.lastName}`.trim() || app.username"
                  :applicant-phone="app.phone"
                  :applicant-university="app.university"
                  :amount="app.feeAmount ? app.feeAmount.toLocaleString() : ''"
                  @close="store.fetchMyApplication()"
                />

                <!-- Current step: under review -->
                <div
                  v-else-if="profileStepIndex === 2"
                  class="rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900/50 p-4 text-sm text-sky-800 dark:text-sky-300 flex items-center gap-2"
                >
                  <span class="material-icons text-base">hourglass_top</span>
                  {{ t('taifa.profile.reviewingNow') }}
                </div>

                <!-- Current step: decision -->
                <template v-else-if="profileStepIndex === 3">
                  <div
                    v-if="app.status === 'rejected'"
                    class="rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 p-4"
                  >
                    <p class="text-sm font-bold text-red-700 dark:text-red-300 mb-1">
                      {{ t('taifa.profile.rejectedTitle') }}
                    </p>
                    <p class="text-sm text-red-600 dark:text-red-400">
                      {{ app.rejectedReason || t('taifa.profile.rejectedDefault') }}
                    </p>
                  </div>
                  <div
                    v-else
                    class="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 p-4"
                  >
                    <p class="text-sm font-bold text-emerald-700 dark:text-emerald-300 mb-2 flex items-center gap-1.5">
                      <span class="material-icons text-base">event</span>
                      {{ t('taifa.profile.auditionTitle') }}
                      <span
                        v-if="app.participantCode"
                        class="ml-auto px-2.5 py-0.5 rounded-lg bg-emerald-600 text-white font-mono font-black tracking-widest text-sm"
                        :title="t('taifa.profile.participantCode')"
                      >
                        {{ app.participantCode }}
                      </span>
                    </p>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                      <div>
                        <p
                          class="text-[10px] text-emerald-600/70 dark:text-emerald-400/70 font-bold uppercase tracking-wider"
                        >
                          {{ t('taifa.profile.auditionLevel') }}
                        </p>
                        <p class="font-black text-emerald-800 dark:text-emerald-200">{{ app.auditionLevel }}</p>
                      </div>
                      <div>
                        <p
                          class="text-[10px] text-emerald-600/70 dark:text-emerald-400/70 font-bold uppercase tracking-wider"
                        >
                          {{ t('taifa.profile.auditionVenue') }}
                        </p>
                        <p class="font-black text-emerald-800 dark:text-emerald-200">
                          {{ app.auditionVenue || t('taifa.profile.tba') }}
                        </p>
                      </div>
                      <div>
                        <p
                          class="text-[10px] text-emerald-600/70 dark:text-emerald-400/70 font-bold uppercase tracking-wider"
                        >
                          {{ t('taifa.profile.auditionDate') }}
                        </p>
                        <p class="font-black text-emerald-800 dark:text-emerald-200">
                          {{ app.auditionDate || t('taifa.profile.tba') }}
                        </p>
                      </div>
                    </div>
                  </div>
                </template>
              </template>
            </template>
          </div>
        </div>
        <!-- ── end progress view ── -->
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '../../stores/auth-store'
import { useComedianApplicationsStore, NEW_CREDENTIALS_KEY } from '../../stores/comedian-applications'
import { useUniversitiesStore } from '../../stores/universities'
import { useEntertainmentTypesStore } from '../../stores/entertainment-types'
import PayItCheckout from '../../components/PayItCheckout.vue'
import { resolveMediaUrl } from '../../services/api/config'

const router = useRouter()
const { t } = useI18n()
const authStore = useAuthStore()
const store = useComedianApplicationsStore()
const uniStore = useUniversitiesStore()
const entTypesStore = useEntertainmentTypesStore()

// ── Complete-details form (signed-in users without an application yet) ──
const detailsForm = reactive({ university: '', category: '', phone: '', bio: '' })
const detailsSubmitting = ref(false)
const detailsError = ref('')

const uniOptions = computed(() =>
  uniStore.universities.filter((u) => u.is_active).map((u) => ({ text: `${u.code} - ${u.name}`, value: u.name })),
)

const submitDetails = async () => {
  detailsError.value = ''
  detailsSubmitting.value = true
  try {
    await store.createMyApplication({
      university: detailsForm.university,
      entertainmentType: detailsForm.category || undefined,
      phone: `+255${detailsForm.phone.replace(/\D/g, '').replace(/^0/, '')}`,
      bio: detailsForm.bio,
    })
  } catch {
    detailsError.value = t('taifa.register.submitFailed')
  } finally {
    detailsSubmitting.value = false
  }
}

// ── Sidebar: in-page views (Profile / Progress) + public nav ──
// Default to Progress — the stepper/checkout is what an applicant lands for.
const viewTab = ref<'overview' | 'progress'>('progress')
const mobileMenuOpen = ref(false)

const viewTabs = computed(() => [
  { key: 'overview' as const, icon: 'person', label: t('taifa.profile.menuItem') },
  { key: 'progress' as const, icon: 'timeline', label: t('taifa.profile.viewProgress') },
])

const publicLinks = computed(() => [
  { to: '/', icon: 'search', label: t('taifa.layout.talentSearch') },
  { to: '/nani-ni-nani', icon: 'groups', label: t('taifa.layout.naniNiNani') },
  { to: '/wall-of-fame', icon: 'emoji_events', label: t('taifa.layout.wallOfFame') },
])

const app = computed(() => store.myApplication)

const avatarUrl = computed(() => resolveMediaUrl(authStore.user?.avatar))
const avatarFailed = ref(false)
watch(avatarUrl, () => (avatarFailed.value = false))

const displayName = computed(
  () => authStore.user?.display_name || authStore.user?.username || authStore.user?.email || '',
)
const userInitial = computed(() => (displayName.value.trim().charAt(0) || '?').toUpperCase())

const statusLabel = computed(() => {
  const a = app.value
  if (!a) return t('taifa.profile.statusNone')
  if (a.status === 'approved') return t('taifa.profile.statusApproved')
  if (a.status === 'rejected') return t('taifa.profile.statusRejected')
  if (a.paymentStatus === 'paid') return t('taifa.profile.statusInReview')
  return t('taifa.profile.statusAwaitingPayment')
})

const statusChipClass = computed(() => {
  const a = app.value
  if (!a) return 'bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400'
  if (a.status === 'approved') return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
  if (a.status === 'rejected') return 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400'
  if (a.paymentStatus === 'paid') return 'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-400'
  return 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400'
})

// ── One-time credentials (fresh account handed over from registration) ──
const newCredentials = ref<{ username: string; password: string } | null>(null)
const copiedField = ref('')

const copyCredential = async (field: string, value: string) => {
  try {
    await navigator.clipboard.writeText(value)
    copiedField.value = field
    setTimeout(() => (copiedField.value = ''), 1600)
  } catch {
    /* clipboard unavailable */
  }
}

const downloadCredentials = () => {
  const c = newCredentials.value
  if (!c) return
  const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
  const rows = [
    { size: 18, text: 'Taifa House - Account Credentials' },
    { size: 11, text: ' ' },
    { size: 12, text: `${t('taifa.register.credUsername')}: ${c.username}` },
    { size: 12, text: `${t('taifa.register.credPassword')}: ${c.password}` },
    { size: 11, text: ' ' },
    { size: 10, text: 'Keep these safe - they will not be shown again.' },
    { size: 10, text: `Sign in: ${window.location.origin}/auth/login` },
  ]
  const stream = rows.map((r, i) => `BT /F1 ${r.size} Tf 60 ${740 - i * 22} Td (${esc(r.text)}) Tj ET`).join('\n')
  const objects = [
    '<</Type/Catalog/Pages 2 0 R>>',
    '<</Type/Pages/Kids[3 0 R]/Count 1>>',
    '<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Resources<</Font<</F1 4 0 R>>>>/Contents 5 0 R>>',
    '<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>',
    `<</Length ${stream.length}>>stream\n${stream}\nendstream`,
  ]
  let pdf = '%PDF-1.4\n'
  const offsets: number[] = []
  objects.forEach((body, i) => {
    offsets.push(pdf.length)
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`
  })
  const xref = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  offsets.forEach((o) => {
    pdf += `${String(o).padStart(10, '0')} 00000 n \n`
  })
  pdf += `trailer\n<</Size ${objects.length + 1}/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`
  const url = URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `taifa-credentials-${c.username}.pdf`
  a.click()
  URL.revokeObjectURL(url)
  // Downloaded = saved: never show the credentials again.
  dismissCredentials()
}

const dismissCredentials = () => {
  newCredentials.value = null
  try {
    sessionStorage.removeItem(NEW_CREDENTIALS_KEY)
  } catch {
    /* storage unavailable */
  }
}

const logout = async () => {
  await authStore.logout()
  router.push({ name: 'home' })
}

onMounted(() => {
  store.fetchMyApplication()
  uniStore.fetchUniversities()
  entTypesStore.fetchTypes()
  // The account's phone prefills the complete-details form when present.
  if (authStore.user?.phone_number) {
    detailsForm.phone = authStore.user.phone_number.replace(/^\+255/, '').replace(/^0/, '')
  }
  // Fresh accounts land here right after registration — surface the generated
  // credentials once (the card clears sessionStorage when dismissed).
  try {
    const raw = sessionStorage.getItem(NEW_CREDENTIALS_KEY)
    if (raw) newCredentials.value = JSON.parse(raw)
  } catch {
    /* storage unavailable */
  }
})

// ── Journey stepper: details → payment → review → decision ──
const profileStepIndex = computed(() => {
  const a = app.value
  if (!a) return 0
  if (a.status === 'approved' || a.status === 'rejected') return 3
  if (a.paymentStatus !== 'paid') return 1
  return 2
})

const profileSteps = computed(() => {
  const a = app.value
  const rejected = a?.status === 'rejected'

  return [
    { label: t('taifa.register.stepDetails'), icon: 'person' },
    { label: t('taifa.register.stepPayment'), icon: 'payments' },
    {
      label:
        stepState(2) === 'waiting'
          ? t('taifa.profile.waitingReview')
          : t('taifa.profile.stepReview'),
      icon: 'hourglass_top',
    },
    {
      label: rejected ? t('taifa.profile.statusRejected') : t('taifa.profile.stepDecision'),
      icon: a?.status === 'approved' ? 'verified' : rejected ? 'close' : 'flag',
    },
  ]
})

// done | current | error | todo — drives dot, line and label styling.
const stepState = (i: number): 'done' | 'current' | 'error' | 'waiting' | 'todo' => {
  const a = app.value
  if (!a) return i === 0 ? 'current' : 'todo'
  if (a.status === 'rejected' && i === 3) return 'error'
  if (a.status === 'approved' || i < profileStepIndex.value) return 'done'
  if (i === 2 && a.paymentStatus === 'paid' && a.status === 'pending') return 'waiting'
  return i === profileStepIndex.value ? 'current' : 'todo'
}

const stepDotClass = (i: number) =>
  ({
    done: 'bg-emerald-500 border-emerald-500 text-white',
    error: 'bg-red-500 border-red-500 text-white',
    current: 'bg-amber-400 border-amber-400 text-gray-950',
    waiting: 'bg-blue-400 border-blue-400 text-white',
    todo: 'bg-white dark:bg-zinc-900 border-gray-300 dark:border-zinc-600 text-gray-400 dark:text-gray-500',
  })[stepState(i)]

const stepLabelClass = (i: number) =>
  ({
    done: 'text-emerald-600 dark:text-emerald-400',
    error: 'text-red-600 dark:text-red-400',
    current: 'text-amber-600 dark:text-amber-400',
    waiting: 'text-blue-600 dark:text-blue-400',
    todo: 'text-gray-400 dark:text-gray-500',
  })[stepState(i)]
</script>
