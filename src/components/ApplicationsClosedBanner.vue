<template>
  <div class="w-full max-w-2xl mx-auto">
    <div class="relative overflow-hidden rounded-2xl bg-[#FBF7EC] text-gray-950 shadow-2xl ring-1 ring-black/10">
      <!-- masthead strip -->
      <div class="flex items-center gap-4 px-6 sm:px-10 pt-6">
        <p class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.3em] text-gray-500 shrink-0">
          {{ t('taifa.home.closedBadge') }}
        </p>
        <span class="h-px flex-1 bg-black/10"></span>
        <p class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.3em] text-amber-700 shrink-0">2026/2027</p>
      </div>

      <!-- rubber stamp, slightly crooked like the real thing -->
      <div
        class="absolute top-24 sm:top-24 right-5 sm:right-10 rotate-[8deg] select-none border-[3px] border-amber-700/60 rounded-md px-3 py-1 text-amber-700/80 font-black uppercase tracking-[0.25em] text-[10px] sm:text-sm"
        aria-hidden="true"
      >
        {{ t('taifa.home.closedStamp') }}
      </div>

      <!-- editorial headline block -->
      <div class="px-6 sm:px-10 pt-14 sm:pt-16 pb-8 text-left">
        <h1 class="text-4xl sm:text-6xl font-black leading-[0.95] tracking-tight">
          {{ t('taifa.home.closedTitle') }}
          <span class="text-amber-600">{{ t('taifa.home.closedAccent') }}</span>
        </h1>
        <p class="mt-5 text-sm sm:text-base text-gray-600 leading-relaxed max-w-sm">
          {{ t('taifa.home.closedMessage') }}
        </p>
      </div>

      <!-- what's next: audition details, printed like event info -->
      <div class="mx-6 sm:mx-10 mb-8 rounded-xl bg-black/5 ring-1 ring-black/10 flex divide-x divide-black/10">
        <div class="flex-1 px-4 sm:px-5 py-4">
          <p class="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
            {{ t('taifa.home.closedAuditionLabel') }}
          </p>
          <p class="mt-1 text-sm sm:text-base font-black text-gray-950">
            {{ t('taifa.home.closedAuditionDate') }}
          </p>
        </div>
        <div class="flex-1 px-4 sm:px-5 py-4">
          <p class="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
            {{ t('taifa.home.closedVenueLabel') }}
          </p>
          <p class="mt-1 text-sm sm:text-base font-black text-amber-700">
            {{ t('taifa.home.closedVenueTba') }}
          </p>
        </div>
      </div>

      <!-- unfinished applications resume from the profile after login — the
           hint only shows when a pending step actually exists (or the visitor
           is logged out and we can't tell yet) -->
      <div v-if="showResumeHint" class="px-6 sm:px-10 pb-8">
        <RouterLink
          :to="authStore.isAuthenticated ? { name: 'profile' } : { name: 'login' }"
          class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-gray-500 hover:text-amber-700 transition-colors"
        >
          <span class="material-icons text-base">login</span>
          {{ authStore.isAuthenticated ? t('taifa.home.closedResumeHint') : t('taifa.home.closedLoginHint') }}
        </RouterLink>
      </div>

      <!-- ticket-stub footer -->
      <div class="border-t-2 border-dashed border-black/15 mx-6 sm:mx-10"></div>
      <div class="flex items-center justify-between gap-4 px-6 sm:px-10 py-5">
        <p class="text-[11px] sm:text-xs font-medium text-gray-500">
          {{ t('taifa.home.closedStayTuned') }}
        </p>
        <p class="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-gray-500">Taifa House</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '../stores/auth-store'
import { useComedianApplicationsStore } from '../stores/comedian-applications'

const { t } = useI18n()
const authStore = useAuthStore()
const applicationsStore = useComedianApplicationsStore()

onMounted(() => {
  if (authStore.isAuthenticated) applicationsStore.fetchMyApplication().catch(() => {})
})

// Show the resume hint for logged-out visitors (they may have an unfinished
// application we can't see) and for logged-in users missing the payment step.
const showResumeHint = computed(() => {
  if (!authStore.isAuthenticated) return true
  if (!applicationsStore.myApplicationLoaded) return false
  const app = applicationsStore.myApplication
  return !!app && app.paymentStatus !== 'paid'
})
</script>
