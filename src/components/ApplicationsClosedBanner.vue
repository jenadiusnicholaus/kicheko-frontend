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

      <!-- resume an unfinished application -->
      <div class="px-6 sm:px-10 pb-8">
        <RouterLink
          :to="{ name: 'login', query: { redirect: '/profile' } }"
          class="inline-flex items-center gap-2 px-6 sm:px-8 py-3 rounded-xl bg-[#FEBF01] hover:bg-[#E5AC00] active:scale-95 text-gray-950 font-black text-sm sm:text-base shadow-lg transition-all cursor-pointer"
        >
          <span class="material-icons text-lg">login</span>
          <span>{{ t('taifa.home.closedLoginCta') }}</span>
        </RouterLink>
      </div>

      <!-- ticket-stub footer: socials + org -->
      <div class="border-t-2 border-dashed border-black/15 mx-6 sm:mx-10"></div>
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-6 sm:px-10 py-5">
        <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a
            v-for="social in socials"
            :key="social.label"
            :href="social.href"
            :target="social.external ? '_blank' : undefined"
            :rel="social.external ? 'noopener' : undefined"
            class="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-gray-700 hover:text-amber-700 transition-colors"
          >
            <span class="material-icons text-sm">{{ social.icon }}</span>
            {{ social.label }}
          </a>
        </div>
        <p class="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-gray-500">Taifa House</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

// Contact channels printed on the official closed poster.
const socials = [
  {
    icon: 'photo_camera',
    label: '@walloffameupdate',
    href: 'https://www.instagram.com/walloffameupdate',
    external: true,
  },
  { icon: 'language', label: 'taifahouse.tz', href: 'https://taifahouse.tz', external: true },
  { icon: 'mail', label: 'info@taifahouse.tz', href: 'mailto:info@taifahouse.tz', external: false },
]
</script>
