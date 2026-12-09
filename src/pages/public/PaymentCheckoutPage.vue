<template>
  <div class="flex-1 flex flex-col items-center px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-16 max-w-xl mx-auto w-full">
    <!-- Brand Logo -->
    <div class="mb-6 text-center">
      <img src="/taifa/taifa_logo.png" alt="Talent Search" class="w-36 sm:w-44 mx-auto object-contain" />
    </div>

    <PublicAlertBanner placement="checkout" class="w-full mb-5" />

    <!-- Loading the authoritative application details before showing checkout -->
    <div
      v-if="loadingDetails"
      class="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-3xl shadow-xl p-8 text-center"
    >
      <span class="material-icons text-4xl text-amber-500 animate-spin mb-3">progress_activity</span>
      <p class="text-sm font-bold text-gray-700 dark:text-gray-300">{{ t('taifa.payment.loadingApplication') }}</p>
    </div>

    <!-- Invalid/expired application reference -->
    <div
      v-else-if="detailsError"
      class="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-3xl shadow-xl p-7 sm:p-9 text-center"
    >
      <span class="material-icons text-5xl text-red-500 mb-3">error_outline</span>
      <h1 class="text-xl font-black text-gray-900 dark:text-white mb-2">{{ t('taifa.payment.loadErrorTitle') }}</h1>
      <p class="text-sm text-gray-500 dark:text-gray-400 mb-6">{{ detailsError }}</p>
      <RouterLink
        :to="{ name: 'register-comedian' }"
        class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FEBF01] hover:bg-[#E5AC00] text-gray-950 text-sm font-black shadow transition-all"
      >
        <span class="material-icons text-base">arrow_back</span>
        {{ t('taifa.payment.backToApplication') }}
      </RouterLink>
    </div>

    <!-- Paid applications should not show another payment request -->
    <div
      v-else-if="alreadyPaid"
      class="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-3xl shadow-xl p-7 sm:p-9 text-center"
    >
      <span class="material-icons text-6xl text-emerald-500 mb-3">check_circle</span>
      <h1 class="text-xl sm:text-2xl font-black text-gray-900 dark:text-white mb-2">
        {{ t('taifa.payment.alreadyPaidTitle') }}
      </h1>
      <p class="text-sm text-gray-500 dark:text-gray-400 mb-6">
        {{ t('taifa.payment.alreadyPaidDesc', { name: applicantName || t('taifa.register.applicant') }) }}
      </p>
      <div class="flex flex-col sm:flex-row justify-center gap-3">
        <RouterLink
          :to="{ name: 'profile' }"
          class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-black shadow transition-all"
        >
          <span class="material-icons text-base">person</span>
          {{ t('taifa.payment.viewProfileProgress') }}
        </RouterLink>
        <RouterLink
          :to="{ name: 'register-comedian' }"
          class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 dark:border-zinc-700 text-gray-700 dark:text-gray-300 text-sm font-bold hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
        >
          {{ t('taifa.payment.backToApplication') }}
        </RouterLink>
      </div>
    </div>

    <PayItCheckout
      v-else
      embedded
      :application-id="applicationId"
      :applicant-name="applicantName"
      :applicant-phone="applicantPhoneDisplay"
      :initial-payer-phone="initialPayerPhone"
      :applicant-university="applicantUniversity"
      :amount="amount"
      @close="closeCheckout"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PayItCheckout from '../../components/PayItCheckout.vue'
import PublicAlertBanner from '../../components/PublicAlertBanner.vue'
import { useComedianApplicationsStore, type ApplicationCheckoutDetails } from '../../stores/comedian-applications'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const applicationsStore = useComedianApplicationsStore()

const checkoutDetails = ref<ApplicationCheckoutDetails | null>(null)
const loadingDetails = ref(true)
const detailsError = ref('')

const applicationId = computed(() => {
  const fromQuery = String(route.query.app || '')
  if (fromQuery) return fromQuery
  try {
    return localStorage.getItem('pending_application_id') || sessionStorage.getItem('pending_application_id') || ''
  } catch {
    return ''
  }
})

const normalizeTanzanianPhone = (value: string): string => {
  const digits = value.replace(/\D/g, '')
  if (digits.length >= 12 && digits.startsWith('255')) return digits.slice(-9)
  if (digits.length >= 10 && digits.startsWith('0')) return digits.slice(-9)
  return digits.length === 9 ? digits : ''
}

const queryName = computed(() => String(route.query.name || ''))
const queryPhone = computed(() => String(route.query.phone || ''))
const queryUniversity = computed(() => String(route.query.uni || ''))

/** Backend data is authoritative; query parameters are only a fallback for
 * older payment links that already carried these details. */
const applicantName = computed(() => checkoutDetails.value?.displayName || queryName.value)
const applicantPhoneDisplay = computed(() => checkoutDetails.value?.phoneNumber || queryPhone.value)
const applicantUniversity = computed(() => checkoutDetails.value?.university || queryUniversity.value)
const initialPayerPhone = computed(() => normalizeTanzanianPhone(queryPhone.value))
const amount = computed(() => {
  if (checkoutDetails.value?.feeAmount) return checkoutDetails.value.feeAmount.toLocaleString()
  return route.query.amount ? String(route.query.amount) : ''
})
const alreadyPaid = computed(
  () => Boolean(checkoutDetails.value?.paymentConfirmed) || checkoutDetails.value?.paymentStatus === 'paid',
)

const closeCheckout = () => {
  if (window.history.state?.back) router.back()
  else router.replace({ name: 'register-comedian' })
}

onMounted(async () => {
  applicationsStore.fetchConfig()
  if (!applicationId.value) {
    router.replace({ name: 'register-comedian' })
    return
  }
  try {
    checkoutDetails.value = await applicationsStore.fetchApplicationCheckoutDetails(applicationId.value)
  } catch (error: any) {
    if (error?.response?.status === 404) {
      detailsError.value = t('taifa.payment.loadErrorDesc')
    }
    // Network failures fall back to any details carried by older links.
  } finally {
    loadingDetails.value = false
  }
})
</script>
