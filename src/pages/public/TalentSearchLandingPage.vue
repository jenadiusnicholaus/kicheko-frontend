<template>
  <div class="flex-1 flex flex-col items-center justify-center px-4 py-8 sm:py-12 max-w-6xl mx-auto w-full text-center">
    <!-- Brand Logo with Sunburst Effect -->
    <div class="mb-6 sm:mb-8 animate-fade-in">
      <img
        src="/image/WALL OF FAME LOGO GLOBAL TALENTS2027.png"
        :alt="t('taifa.pages.pro.logoAlt')"
        class="max-w-full mx-auto object-contain drop-shadow-sm hover:scale-102 transition-transform duration-300"
        :class="applicationsStore.applicationsOpen ? 'w-48 sm:w-64' : 'w-40 sm:w-48'"
      />
    </div>

    <!-- Wait for the config before showing either state — the open CTA must
         never flash for a visitor who will only see the closed banner. -->
    <!-- Applications OPEN: hero question + register CTA -->
    <template v-if="applicationsStore.configLoaded && applicationsStore.applicationsOpen">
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
        <p
          v-if="applicationsStore.configLoaded"
          class="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-3 font-medium"
        >
          {{ t('taifa.home.feeNote', { fee: applicationsStore.applicationFee.toLocaleString() }) }}
        </p>
      </div>
    </template>

    <!-- Every non-open phase shows its own poster banner (closed /
         orientation / audition / voting) -->
    <template v-else-if="applicationsStore.configLoaded">
      <ApplicationsClosedBanner
        :phase="applicationsStore.cycleStatus === 'open' ? 'closed' : applicationsStore.cycleStatus"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useComedianApplicationsStore } from '../../stores/comedian-applications'
import ApplicationsClosedBanner from '../../components/ApplicationsClosedBanner.vue'

const { t } = useI18n()
const applicationsStore = useComedianApplicationsStore()

onMounted(() => {
  applicationsStore.fetchConfig()
})
</script>
