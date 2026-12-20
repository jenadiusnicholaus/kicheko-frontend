<template>
  <div class="flex-1 flex flex-col items-center justify-center px-4 lg:px-8 py-8 max-w-2xl lg:max-w-7xl mx-auto w-full">
    <!-- Brand Logo -->
    <div class="mb-5 text-center">
      <img src="/image/WALL OF FAME LOGO.png" alt="Wall of Fame" class="w-40 sm:w-48 mx-auto object-contain" />
    </div>

    <div class="w-full lg:flex lg:justify-center lg:items-start lg:gap-6 xl:gap-8">
      <!-- Public alerts — stacked above the card on small screens, right column on lg+.
           Renders nothing when there are no alerts, so the form stays centered. -->
      <PublicAlertBanner
        placement="application"
        class="w-full mb-5 lg:mb-0 lg:order-last lg:flex-1 lg:min-w-60 lg:sticky lg:top-6"
      />

      <div class="w-full lg:max-w-2xl lg:shrink-0 min-w-0">
        <!-- Pending payment banner — an earlier application payment was never finished -->
        <div
          v-if="pendingPayment || unfinishedApplicationId"
          class="w-full mb-5 p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex items-center gap-3"
        >
          <span class="material-icons text-amber-500 text-2xl shrink-0">schedule</span>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-black text-amber-900 dark:text-amber-200">
              {{ t('taifa.payment.pendingTitle') }}
            </p>
            <p class="text-[11px] text-amber-800/70 dark:text-amber-300/70">
              {{ t('taifa.payment.pendingDesc') }}
            </p>
          </div>
          <button
            type="button"
            class="shrink-0 px-4 py-2.5 rounded-xl bg-[#FEBF01] hover:bg-[#E5AC00] text-gray-950 text-xs font-black shadow transition-all cursor-pointer"
            @click="resumePendingPayment"
          >
            {{ t('taifa.payment.resumeBtn') }}
          </button>
        </div>

        <!-- Registration Card matching Page 2 of PDF -->
        <div
          class="w-full bg-white dark:bg-zinc-900 border border-gray-200/90 dark:border-zinc-800 rounded-3xl shadow-xl p-6 sm:p-10 transition-all relative overflow-hidden"
        >
          <!-- Form Header -->
          <div class="text-center mb-5">
            <h2 class="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
              {{ t('taifa.register.createAccount') }}
            </h2>
            <p class="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1.5">
              {{ t('taifa.register.fillDetails') }}
            </p>
            <div
              class="mt-3 mx-auto max-w-lg rounded-xl border-2 border-amber-400 dark:border-amber-500 bg-amber-100 dark:bg-amber-950/60 px-3 py-1.5 text-amber-950 dark:text-amber-200 shadow-sm"
              role="note"
            >
              <div class="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
                <span class="material-icons text-lg">payments</span>
                <span class="text-[11px] font-black uppercase tracking-wider">{{ t('taifa.register.feeLabel') }}</span>
                <span class="text-base sm:text-lg font-black tabular-nums">
                  TSh {{ applicationsStore.applicationFee.toLocaleString() }}
                </span>
                <span class="hidden sm:inline text-[11px] font-bold text-amber-800 dark:text-amber-300">
                  — {{ t('taifa.register.feeRequiredNotice') }}
                </span>
              </div>
              <p class="sm:hidden text-[10px] font-bold text-center text-amber-800 dark:text-amber-300">
                {{ t('taifa.register.feeRequiredNotice') }}
              </p>
            </div>
          </div>

          <!-- Existing unpaid application lookup — one compact row; results overlay the form instead of pushing it down -->
          <div class="relative z-20 mb-4">
            <div
              class="flex items-center gap-2 rounded-xl border border-sky-100 dark:border-sky-900/50 bg-sky-50/80 dark:bg-sky-950/20 p-1.5"
              :title="t('taifa.register.lookupTitle')"
            >
              <span class="material-icons text-sky-500 text-lg shrink-0 pl-1.5">person_search</span>
              <input
                v-model="lookupQuery"
                type="search"
                :placeholder="t('taifa.register.lookupPlaceholder')"
                :aria-label="t('taifa.register.lookupTitle')"
                class="min-w-0 flex-1 bg-transparent py-1.5 text-xs sm:text-sm text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none"
                @keyup.enter.prevent="searchExistingApplications"
              />
              <button
                type="button"
                :disabled="lookupSearching || lookupQuery.trim().length < 3"
                class="shrink-0 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-[11px] font-black flex items-center justify-center gap-1 transition-colors cursor-pointer"
                @click="searchExistingApplications"
              >
                <span v-if="lookupSearching" class="material-icons text-sm animate-spin">sync</span>
                <span v-else class="material-icons text-sm">search</span>
                <span class="hidden sm:inline">{{
                  lookupSearching ? t('taifa.register.lookupSearching') : t('taifa.register.lookupButton')
                }}</span>
              </button>
            </div>

            <!-- Floating results panel: absolute so the Back/Next buttons are never pushed off-screen -->
            <div
              v-if="lookupSearched || lookupError"
              class="absolute left-0 right-0 top-full mt-2 rounded-2xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-2xl p-3 max-h-72 overflow-y-auto"
            >
              <div class="flex items-center justify-between gap-3 mb-2">
                <p class="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                  {{ t('taifa.register.lookupDesc') }}
                </p>
                <button
                  type="button"
                  class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
                  :aria-label="t('taifa.register.cancel')"
                  @click="closeLookupResults"
                >
                  <span class="material-icons text-base">close</span>
                </button>
              </div>

              <p v-if="lookupError" class="text-[11px] font-semibold text-red-600 dark:text-red-400">
                {{ lookupError }}
              </p>
              <p
                v-else-if="lookupResults.length === 0"
                class="text-[11px] font-semibold text-gray-500 dark:text-gray-400"
              >
                {{ t('taifa.register.lookupEmpty') }}
              </p>

              <div v-else class="space-y-2">
                <div
                  v-for="application in lookupResults"
                  :key="application.id"
                  class="rounded-xl border border-gray-100 dark:border-zinc-800 bg-gray-50/80 dark:bg-zinc-800/50 p-2.5 flex flex-col sm:flex-row sm:items-center gap-2.5"
                >
                  <div class="flex-1 min-w-0">
                    <div class="flex flex-wrap items-center gap-2">
                      <p class="text-sm font-black text-gray-900 dark:text-white truncate">
                        {{ application.displayName }}
                      </p>
                      <span
                        class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black"
                        :class="
                          application.paymentConfirmed
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                            : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                        "
                      >
                        {{
                          application.paymentConfirmed
                            ? t('taifa.register.lookupPaidBadge')
                            : t('taifa.register.lookupUnpaidBadge')
                        }}
                      </span>
                    </div>
                    <p class="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                      {{ application.university
                      }}<span v-if="application.entertainmentType"> • {{ application.entertainmentType }}</span>
                    </p>
                    <p class="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5 truncate">
                      <span v-if="application.email">{{ application.email }}</span>
                      <span v-if="application.email && application.phoneNumber"> • </span>
                      <span v-if="application.phoneNumber">{{ application.phoneNumber }}</span>
                      <span v-if="application.appliedAt"> • {{ application.appliedAt }}</span>
                    </p>
                  </div>
                  <button
                    v-if="!application.paymentConfirmed"
                    type="button"
                    class="shrink-0 px-3.5 py-2 rounded-xl bg-[#FEBF01] hover:bg-[#E5AC00] text-gray-950 text-xs font-black flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
                    @click="continueLookupPayment(application)"
                  >
                    <span class="material-icons text-sm">payments</span>
                    <span>{{ t('taifa.register.lookupContinue') }}</span>
                  </button>
                  <button
                    v-else
                    type="button"
                    :disabled="progressAccessSendingId === application.id"
                    class="shrink-0 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
                    @click="requestLookupProgressAccess(application)"
                  >
                    <span class="material-icons text-sm">{{
                      progressAccessSendingId === application.id
                        ? 'sync'
                        : progressAccessSentId === application.id
                          ? 'mark_email_read'
                          : 'login'
                    }}</span>
                    <span>{{
                      progressAccessSendingId === application.id
                        ? t('taifa.register.lookupProgressSending')
                        : progressAccessSentId === application.id
                          ? t('taifa.register.lookupProgressSent')
                          : t('taifa.register.lookupViewProgress')
                    }}</span>
                  </button>
                </div>
              </div>

              <p
                v-if="progressAccessSentId"
                class="mt-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 px-3 py-2 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300"
              >
                {{ t('taifa.register.lookupProgressHint') }}
              </p>
              <p v-if="progressAccessError" class="mt-2 text-[11px] font-semibold text-red-600 dark:text-red-400">
                {{ progressAccessError }}
              </p>
            </div>
          </div>

          <!-- Registration Stepper -->
          <VaStepper
            v-model="step"
            :steps="stepperSteps"
            navigation-disabled
            controls-hidden
            linear
            color="#FEBF01"
            class="reg-stepper mb-2"
          >
            <!-- Step 1: applicant details -->
            <template #step-content-0>
              <!-- Fast path: sign in with Google, then complete the details below -->
              <div v-if="googleEnabled" class="mb-4">
                <div
                  v-if="!authStore.isAuthenticated"
                  ref="googleButtonEl"
                  class="flex justify-center"
                  :class="{ 'opacity-60 pointer-events-none': isGoogleLoading }"
                ></div>
                <div
                  v-else
                  class="flex items-center gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 px-3.5 py-2.5"
                >
                  <span class="material-icons text-base text-emerald-600">check_circle</span>
                  <span class="text-xs font-bold text-emerald-700 dark:text-emerald-300 truncate">
                    {{
                      t('taifa.register.googleSignedIn', {
                        name: authStore.user?.display_name || authStore.user?.email,
                      })
                    }}
                  </span>
                </div>
                <div class="flex items-center gap-3 mt-4">
                  <div class="h-px flex-1 bg-gray-200 dark:bg-zinc-700"></div>
                  <span class="text-[10px] font-black uppercase tracking-wider text-gray-400">{{
                    t('taifa.register.orFillDetails')
                  }}</span>
                  <div class="h-px flex-1 bg-gray-200 dark:bg-zinc-700"></div>
                </div>
              </div>

              <form @submit.prevent="handleStepDetails">
                <div class="space-y-4 sm:space-y-5">
                  <!-- First Name & Last Name (Side by Side) -->
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label class="block text-xs font-bold text-gray-800 dark:text-gray-200 mb-1.5">
                        {{ t('taifa.register.firstName') }}
                      </label>
                      <div class="relative">
                        <span
                          class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400"
                        >
                          <span class="material-icons text-lg">person_outline</span>
                        </span>
                        <input
                          v-model="form.firstName"
                          type="text"
                          required
                          :placeholder="t('taifa.register.firstNamePlaceholder')"
                          class="w-full pl-10 pr-3.5 py-3 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50/50 dark:bg-zinc-800/60 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:bg-white dark:focus:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#FEBF01] focus:border-[#FEBF01] transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label class="block text-xs font-bold text-gray-800 dark:text-gray-200 mb-1.5">
                        {{ t('taifa.register.lastName') }}
                      </label>
                      <div class="relative">
                        <span
                          class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400"
                        >
                          <span class="material-icons text-lg">person_outline</span>
                        </span>
                        <input
                          v-model="form.lastName"
                          type="text"
                          required
                          :placeholder="t('taifa.register.lastNamePlaceholder')"
                          class="w-full pl-10 pr-3.5 py-3 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50/50 dark:bg-zinc-800/60 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:bg-white dark:focus:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#FEBF01] focus:border-[#FEBF01] transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  <!-- Email Address — submitted as the applicant's username for login -->
                  <div>
                    <label class="block text-xs font-bold text-gray-800 dark:text-gray-200 mb-1.5">
                      {{ t('taifa.register.email') }}
                    </label>
                    <div class="relative">
                      <span
                        class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400"
                      >
                        <span class="material-icons text-lg">alternate_email</span>
                      </span>
                      <input
                        v-model="form.email"
                        type="email"
                        required
                        autocomplete="email"
                        :placeholder="t('taifa.register.emailPlaceholder')"
                        class="w-full pl-10 pr-3.5 py-3 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50/50 dark:bg-zinc-800/60 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:bg-white dark:focus:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#FEBF01] focus:border-[#FEBF01] transition-all"
                      />
                    </div>
                  </div>

                  <!-- University -->
                  <div>
                    <label class="block text-xs font-bold text-gray-800 dark:text-gray-200 mb-1.5">
                      {{ t('taifa.register.university') }}
                    </label>
                    <VaSelect
                      :key="uniStore.universities.length"
                      v-model="form.university"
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

                  <!-- Entertainment Category -->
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
                        v-model="form.category"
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

                  <!-- Phone Number with Tanzania Flag and +255 -->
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
                      <!-- Tanzania Flag Badge + Prefix -->
                      <div
                        class="flex items-center gap-1.5 px-2.5 py-3 border-r border-gray-200 dark:border-zinc-700 text-xs font-bold text-gray-700 dark:text-gray-300"
                      >
                        <span class="text-base">🇹🇿</span>
                        <span>+255</span>
                      </div>
                      <input
                        v-model="form.phone"
                        type="tel"
                        required
                        placeholder="712 345 678"
                        class="w-full px-3 py-3 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none"
                      />
                    </div>
                    <p class="text-[11px] text-gray-400 mt-1">
                      {{ t('taifa.register.phoneNote') }}
                    </p>
                  </div>

                  <!-- Submit Error -->
                  <p v-if="submitError" class="text-xs font-semibold text-red-600 dark:text-red-400 text-center">
                    {{ submitError }}
                  </p>

                  <!-- Step 1 actions -->
                  <div class="grid grid-cols-2 gap-4 pt-4 sm:pt-6">
                    <button
                      type="button"
                      class="w-full py-3.5 rounded-xl border border-gray-300 dark:border-zinc-700 hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-800 dark:text-gray-200 text-sm font-bold flex items-center justify-center gap-2 transition-all active:scale-98 shadow-sm cursor-pointer"
                      @click="router.back()"
                    >
                      <span class="material-icons text-base">arrow_back</span>
                      <span>{{ t('taifa.register.back') }}</span>
                    </button>

                    <button
                      type="submit"
                      :disabled="isSubmitting"
                      class="w-full py-3.5 rounded-xl bg-[#FEBF01] hover:bg-[#E5AC00] text-gray-950 text-sm font-black flex items-center justify-center gap-2 shadow-md hover:shadow-[#FEBF01]/30 transition-all active:scale-98 disabled:opacity-60 cursor-pointer"
                    >
                      <span v-if="isSubmitting" class="material-icons animate-spin text-base">sync</span>
                      <span>{{ isSubmitting ? t('taifa.register.confirming') : t('taifa.register.continueBtn') }}</span>
                      <span v-if="!isSubmitting" class="material-icons text-base">arrow_forward</span>
                    </button>
                  </div>
                </div>
              </form>
            </template>
          </VaStepper>
        </div>
      </div>
    </div>

    <!-- Already Registered Modal — matched an existing paid application -->
    <div
      v-if="alreadyRegistered"
      class="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
    >
      <div
        class="w-full max-w-md bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-3xl shadow-2xl p-6 sm:p-8 text-center"
      >
        <div
          class="w-16 h-16 rounded-full bg-sky-100 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400 flex items-center justify-center mx-auto mb-4"
        >
          <span class="material-icons text-3xl">how_to_reg</span>
        </div>

        <h3 class="text-2xl font-black text-gray-900 dark:text-white mb-2">
          {{ t('taifa.register.alreadyRegisteredTitle') }}
        </h3>
        <p class="text-xs sm:text-sm text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
          {{ t('taifa.register.alreadyRegisteredDesc') }}
        </p>

        <div class="space-y-2.5">
          <RouterLink
            to="/nani-ni-nani"
            class="block w-full py-3 rounded-xl bg-[#FEBF01] hover:bg-[#E5AC00] text-gray-950 font-black text-sm shadow transition-all"
          >
            {{ t('taifa.register.viewNani') }}
          </RouterLink>

          <RouterLink
            to="/"
            class="block w-full py-2.5 rounded-xl border border-gray-200 dark:border-zinc-700 text-gray-700 dark:text-gray-300 font-bold text-xs hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
          >
            {{ t('taifa.register.returnHome') }}
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PublicAlertBanner from '../../components/PublicAlertBanner.vue'
import {
  useComedianApplicationsStore,
  NEW_CREDENTIALS_KEY,
  type ApplicationLookup,
} from '../../stores/comedian-applications'
import { useAuthStore } from '../../stores/auth-store'
import { useGoogleAuth } from '../../composables/useGoogleAuth'
import { useUniversitiesStore } from '../../stores/universities'
import { useEntertainmentTypesStore } from '../../stores/entertainment-types'
import { findPendingPayment, type PendingPayment } from '../../lib/pending-payments'

const router = useRouter()
const { t } = useI18n()
const applicationsStore = useComedianApplicationsStore()
const authStore = useAuthStore()

// ── Stepper: details → payment (progress visual) ──
const step = ref(0)
const stepperSteps = computed(() =>
  [
    { label: t('taifa.register.stepDetails'), icon: 'mso-person' },
    { label: t('taifa.register.stepPayment'), icon: 'mso-payments' },
  ].map((s, i) => ({ ...s, icon: i < step.value ? 'mso-check' : s.icon })),
)

const goToPayment = (appId: string, extra: Record<string, string | undefined> = {}) => {
  // Logged-in applicants pay inside their profile; guests go straight to the
  // public checkout — no login required.
  if (authStore.isAuthenticated) {
    router.push({ name: 'profile' })
    return
  }
  router.push({
    name: 'payment-checkout',
    query: { app: appId, ...extra },
  })
}

const continueToPayment = (appId: string) => {
  goToPayment(appId, {
    name: `${form.firstName} ${form.lastName}`.trim(),
    phone: form.phone,
    uni: form.university,
  })
}
const uniStore = useUniversitiesStore()
const entTypesStore = useEntertainmentTypesStore()

/** An application payment that was initiated earlier but never confirmed. */
const pendingPayment = ref<PendingPayment | null>(null)
/** An application that was submitted but never reached a successful payment. */
const unfinishedApplicationId = ref('')

/** Public lookup for applicants who remember applying but never finished payment. */
const lookupQuery = ref('')
const lookupResults = ref<ApplicationLookup[]>([])
const lookupSearching = ref(false)
const lookupSearched = ref(false)
const lookupError = ref('')
const progressAccessSendingId = ref('')
const progressAccessSentId = ref('')
const progressAccessError = ref('')

// ── Google fast path: sign in first, then complete the application details ──
const googleButtonEl = ref<HTMLElement | null>(null)

/** Prefill the details form from the signed-in account (Google or otherwise). */
const prefillFromAccount = () => {
  const u = authStore.user
  if (!u) return
  const nameParts = (u.display_name || '').trim().split(/\s+/).filter(Boolean)
  if (!form.firstName && nameParts.length) form.firstName = nameParts[0]
  if (!form.lastName && nameParts.length > 1) form.lastName = nameParts.slice(1).join(' ')
  if (!form.email && u.email) form.email = u.email
  if (!form.phone && u.phone_number) form.phone = u.phone_number.replace(/^\+255/, '').replace(/^0/, '')
}

const onGoogleSignedIn = async () => {
  // Already applied under this account → land them on their profile directly.
  try {
    await applicationsStore.fetchMyApplication()
  } catch {
    /* lookup failed — stay on the form */
  }
  if (applicationsStore.myApplication) {
    router.push({ name: 'profile' })
    return
  }

  // New applicant: prefill what Google knows, they finish university /
  // category / phone themselves.
  prefillFromAccount()
}

const { googleEnabled, isGoogleLoading, renderGoogleButton } = useGoogleAuth(onGoogleSignedIn)

const readPendingApplicationId = () => {
  try {
    return localStorage.getItem('pending_application_id') || sessionStorage.getItem('pending_application_id') || ''
  } catch {
    return ''
  }
}

onMounted(async () => {
  uniStore.fetchUniversities()
  entTypesStore.fetchTypes()
  applicationsStore.fetchConfig()
  renderGoogleButton(googleButtonEl.value)

  // Already signed in (e.g. via Google): an existing application goes
  // straight to the profile; otherwise prefill the form from the account.
  if (authStore.isAuthenticated) {
    try {
      await applicationsStore.fetchMyApplication()
    } catch {
      /* lookup failed — stay on the form */
    }
    if (applicationsStore.myApplication) {
      router.push({ name: 'profile' })
      return
    }
    prefillFromAccount()
  }
  const pending = findPendingPayment('application_fee')
  if (pending) {
    // If the webhook already confirmed it, fetchPaymentStatus clears the
    // record — only show the banner while the payment is still outstanding.
    await applicationsStore.fetchPaymentStatus(pending.paymentId)
    pendingPayment.value = findPendingPayment('application_fee') || null
  }
  if (!pendingPayment.value) unfinishedApplicationId.value = readPendingApplicationId()
})

const resumePendingPayment = () => {
  const applicationId = pendingPayment.value?.referenceId || unfinishedApplicationId.value
  if (!applicationId) return
  goToPayment(applicationId, {
    name: pendingPayment.value?.label || `${form.firstName} ${form.lastName}`.trim(),
    phone: pendingPayment.value?.phone || form.phone,
    uni: form.university || undefined,
  })
}

const searchExistingApplications = async () => {
  const search = lookupQuery.value.trim()
  lookupError.value = ''
  lookupSearched.value = false
  lookupResults.value = []
  if (search.length < 3) {
    lookupError.value = t('taifa.register.lookupMin')
    return
  }
  lookupSearching.value = true
  try {
    lookupResults.value = await applicationsStore.lookupApplications(search)
    lookupSearched.value = true
  } catch {
    lookupError.value = t('taifa.register.lookupFailed')
  } finally {
    lookupSearching.value = false
  }
}

const closeLookupResults = () => {
  lookupSearched.value = false
  lookupError.value = ''
  lookupResults.value = []
}

const requestLookupProgressAccess = async (application: ApplicationLookup) => {
  progressAccessError.value = ''
  progressAccessSentId.value = ''
  progressAccessSendingId.value = application.id
  try {
    await applicationsStore.requestProgressAccess(application.id)
    progressAccessSentId.value = application.id
  } catch {
    progressAccessError.value = t('taifa.register.lookupProgressFailed')
  } finally {
    progressAccessSendingId.value = ''
  }
}

const continueLookupPayment = (application: ApplicationLookup) => {
  goToPayment(application.id, {
    name: application.displayName,
    uni: application.university || undefined,
  })
}

const FORM_DRAFT_KEY = 'taifa_registration_draft'

const form = reactive({
  firstName: '',
  lastName: '',
  email: '',
  university: '',
  category: '',
  phone: '',
})

// Restore in-progress form details so a refresh or navigating back from
// the checkout doesn't wipe what the applicant already typed.
try {
  const draft = localStorage.getItem(FORM_DRAFT_KEY) || sessionStorage.getItem(FORM_DRAFT_KEY)
  if (draft) Object.assign(form, JSON.parse(draft))
} catch {
  /* ignore storage access error */
}

watch(
  form,
  (v) => {
    try {
      localStorage.setItem(FORM_DRAFT_KEY, JSON.stringify(v))
      sessionStorage.removeItem(FORM_DRAFT_KEY)
    } catch {
      /* ignore storage access error */
    }
  },
  { deep: true },
)

// Searchable university select, filtered client-side. A restored draft value
// that no longer matches a university is kept as its own option so VaSelect
// does not throw "Could not find item" for the unmatched model value.
const uniOptions = computed(() => {
  const options = uniStore.universities
    .filter((u) => u.is_active)
    .map((u) => ({ text: `${u.code} - ${u.name}`, value: u.name }))
  if (form.university && !options.some((o) => o.value === form.university)) {
    options.unshift({ text: form.university, value: form.university })
  }
  return options
})

const isSubmitting = ref(false)
const submitError = ref('')
const alreadyRegistered = ref(false)

/** Phone match tolerant of formatting/country-code differences (last 9 digits). */
const samePhone = (a: string, b: string) => {
  const da = a.replace(/\D/g, '')
  const db = b.replace(/\D/g, '')
  return !!da && !!db && da.slice(-9) === db.slice(-9)
}

const handleStepDetails = async () => {
  isSubmitting.value = true
  submitError.value = ''
  if (!form.university) {
    submitError.value = t('taifa.register.selectUniversityFromList')
    isSubmitting.value = false
    return
  }
  try {
    const email = form.email.trim().toLowerCase()
    const result = await applicationsStore.createApplication({
      firstName: form.firstName,
      lastName: form.lastName,
      // The email doubles as the username — it's what they'll log in with.
      username: email,
      email,
      university: form.university,
      entertainmentType: form.category,
      phone: form.phone,
    })
    const app = result.app
    // The backend may return an existing application instead of creating a
    // new one. Only trust it when the record belongs to the details just
    // submitted (same phone or email) — otherwise it isn't their
    // application, so don't pay against it and don't claim "already
    // registered" for a stranger's record.
    const ownRecord =
      samePhone(app.phone, form.phone) || app.email?.toLowerCase() === email || app.username?.toLowerCase() === email
    if (!ownRecord) {
      submitError.value = t('taifa.register.submitFailed')
      return
    }
    if (app.paymentStatus === 'paid') {
      alreadyRegistered.value = true
      try {
        localStorage.removeItem(FORM_DRAFT_KEY)
        sessionStorage.removeItem(FORM_DRAFT_KEY)
        localStorage.removeItem('pending_application_id')
        sessionStorage.removeItem('pending_application_id')
      } catch {
        /* ignore storage access error */
      }
      return
    }
    try {
      localStorage.setItem('pending_application_id', app.id)
      sessionStorage.removeItem('pending_application_id')
    } catch {
      /* ignore storage access error */
    }
    if (result.credentials && result.session) {
      // Fresh account: log them in immediately and hand the generated
      // credentials to the profile page, which shows them once (copy /
      // download) until the applicant dismisses them.
      authStore.setSession(result.session)
      try {
        sessionStorage.setItem(NEW_CREDENTIALS_KEY, JSON.stringify(result.credentials))
      } catch {
        /* storage unavailable — creds just won't be shown on the profile */
      }
      router.push({ name: 'profile' })
    } else {
      // Existing account (resumed application): guests go to the public
      // checkout; logged-in users pay inside their profile.
      continueToPayment(app.id)
    }
  } catch (e: any) {
    submitError.value = e?.response?.data?.detail || e?.message || t('taifa.register.submitFailed')
  } finally {
    isSubmitting.value = false
  }
}
</script>

<style scoped>
.uni-search-select {
  --va-input-wrapper-min-height: 46px;
  --va-input-wrapper-border-radius: 0.75rem;
  --va-input-wrapper-border-color: #e5e7eb;
  --va-input-wrapper-background: rgb(249 250 251 / 0.5);
  --va-input-wrapper-focus-border-color: #febf01;
  --va-input-wrapper-text-color: #111827;
  --va-input-wrapper-placeholder-text-color: #9ca3af;
  font-size: 0.875rem;
}
.uni-search-select :deep(.va-input-wrapper__field) {
  padding-left: 0.875rem;
  padding-right: 0.875rem;
}
.uni-search-select :deep(.va-input-wrapper--focused .va-input-wrapper__field) {
  box-shadow: 0 0 0 2px #febf01;
}
/* VaStepper marks the current AND completed steps with --active; completed
   steps are the ones without aria-current, so retarget their color var to
   green (the icon is already swapped to 'check' in stepperSteps). */
.reg-stepper :deep(.va-stepper__step-button--active:not([aria-current='step'])) {
  --va-stepper-color: #10b981 !important;
}
:global(.dark) .uni-search-select {
  --va-input-wrapper-border-color: #3f3f46;
  --va-input-wrapper-background: rgb(39 39 42 / 0.6);
  --va-input-wrapper-text-color: #ffffff;
}
</style>

<style>
/* VaSelect teleports its dropdown to <body> with z-index 1, which sits under
   the public layout's z-10 content — lift it above the page and bottom nav. */
.va-select-dropdown__content {
  z-index: 60 !important;
  border-radius: 0.75rem;
  box-shadow: 0 12px 32px rgb(15 23 42 / 0.18);
}
/* Long university names wrap: let rows grow instead of overlapping, and keep
   highlighted search matches inline with the surrounding text. */
.va-select-dropdown__content .va-select-option {
  display: block;
  height: auto !important;
  min-height: 36px;
  flex-shrink: 0;
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
  line-height: 1.35;
  font-size: 0.8125rem;
}
.va-select-dropdown__content .va-select-option__highlighted {
  display: inline;
  padding: 0 1px;
  border-radius: 3px;
}
</style>
