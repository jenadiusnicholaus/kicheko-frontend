<template>
  <div
    class="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1320] text-gray-900 dark:text-gray-100 flex flex-col font-sans select-none relative overflow-x-hidden"
  >
    <!-- Top Header Bar -->
    <header
      class="relative w-full bg-[#183153] text-white px-3 sm:px-8 py-3 sm:py-3.5 flex items-center justify-between shadow-md z-30"
    >
      <!-- Left: Logo -->
      <div class="flex items-center gap-3 sm:gap-4">
        <!-- Taifa House Circular Logo Badge -->
        <RouterLink
          to="/"
          class="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-white flex items-center justify-center shadow hover:scale-105 transition-transform shrink-0 overflow-hidden"
          title="Talent Search - Taifa House"
        >
          <img src="/taifa/taifa_logo.png" alt="Taifa House" class="w-full h-full object-cover rounded-full" />
        </RouterLink>
      </div>

      <!-- Center: Wall of Fame logo — visible and centered in the header -->
      <RouterLink to="/" class="absolute left-1/2 -translate-x-1/2 flex items-center" title="Wall of Fame">
        <img
          src="/image/WALL OF FAME LOGO GLOBAL TALENTS2027.png"
          alt="Wall of Fame"
          class="h-10 sm:h-12 w-auto object-contain drop-shadow-md"
        />
      </RouterLink>

      <!-- Right: Language Toggle & User Auth Action -->
      <div class="flex items-center gap-2 sm:gap-3">
        <!-- Language Switcher Button (English / Kiswahili) -->
        <button
          type="button"
          class="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-colors cursor-pointer border border-white/15"
          :title="locale === 'sw' ? 'Switch to English' : 'Badili kwenda Kiswahili'"
          @click="toggleLanguage"
        >
          <span class="text-sm">{{ locale === 'sw' ? '🇹🇿' : '🇬🇧' }}</span>
          <span class="uppercase tracking-wider text-[11px]">{{ locale === 'sw' ? 'SW' : 'EN' }}</span>
        </button>

        <template v-if="authStore.isAuthenticated">
          <RouterLink
            v-if="authStore.isAdmin"
            to="/admin/dashboard"
            class="px-2.5 sm:px-4 py-2 rounded-full bg-amber-400 hover:bg-amber-300 text-gray-950 text-xs sm:text-sm font-black flex items-center gap-1.5 shadow-md transition-all hover:scale-102"
            :title="t('taifa.layout.adminStudio')"
          >
            <span class="material-icons text-base">dashboard</span>
            <span class="hidden sm:inline">{{ t('taifa.layout.adminStudio') }}</span>
          </RouterLink>
          <div class="relative">
            <button
              type="button"
              class="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-amber-400 text-gray-950 font-black text-sm flex items-center justify-center overflow-hidden ring-2 ring-white/30 hover:ring-white/60 transition-all cursor-pointer"
              :title="userName"
              :aria-label="userName"
              aria-haspopup="menu"
              :aria-expanded="userMenuOpen"
              @click="userMenuOpen = !userMenuOpen"
            >
              <img
                v-if="avatarUrl && !avatarFailed"
                :src="avatarUrl"
                :alt="userName"
                referrerpolicy="no-referrer"
                class="w-full h-full object-cover"
                @error="avatarFailed = true"
              />
              <span v-else-if="userInitial">{{ userInitial }}</span>
              <span v-else class="material-icons text-xl">person</span>
            </button>

            <div v-if="userMenuOpen" class="fixed inset-0 z-40" @click="userMenuOpen = false"></div>
            <div
              v-if="userMenuOpen"
              role="menu"
              class="absolute right-0 mt-2 w-60 max-w-[85vw] z-50 rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden"
            >
              <div class="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                <p class="text-sm font-bold text-slate-900 dark:text-white truncate">{{ userName }}</p>
                <p v-if="authStore.user?.email" class="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {{ authStore.user.email }}
                </p>
              </div>
              <RouterLink
                to="/profile"
                role="menuitem"
                class="w-full px-4 py-2.5 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60"
                @click="userMenuOpen = false"
              >
                <span class="material-icons text-base">account_circle</span>
                {{ t('taifa.profile.menuItem') }}
              </RouterLink>
              <button
                type="button"
                role="menuitem"
                class="w-full px-4 py-2.5 flex items-center gap-2 text-sm font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                @click="logout"
              >
                <span class="material-icons text-base">logout</span>
                {{ t('taifa.layout.logout') }}
              </button>
            </div>
          </div>
        </template>
        <template v-else>
          <RouterLink
            to="/auth/login"
            class="px-3 sm:px-5 py-2 rounded-full bg-white hover:bg-gray-100 text-[#183153] text-xs sm:text-sm font-black flex items-center gap-1.5 sm:gap-2 shadow-sm transition-all hover:scale-102"
          >
            <span class="material-icons text-base">person</span>
            <span>{{ t('taifa.layout.login') }}</span>
          </RouterLink>
        </template>
      </div>
    </header>

    <!-- Celebration strip — admin toggles it for holidays/events via
         PATCH /application-config/ (celebration_* fields) -->
    <div
      v-if="applicationsStore.celebration.active"
      class="w-full bg-gradient-to-r from-amber-300 via-[#FEBF01] to-amber-300 text-gray-950 px-4 py-2 flex items-center justify-center gap-2 sm:gap-3 text-center shadow-sm z-30"
    >
      <span v-if="applicationsStore.celebration.emoji" class="text-lg sm:text-xl leading-none" aria-hidden="true">
        {{ applicationsStore.celebration.emoji }}
      </span>
      <p class="text-xs sm:text-sm font-black tracking-wide">
        {{ celebrationTitle }}
        <span v-if="celebrationMessage" class="font-semibold opacity-80">· {{ celebrationMessage }}</span>
      </p>
      <span v-if="applicationsStore.celebration.emoji" class="text-lg sm:text-xl leading-none" aria-hidden="true">
        {{ applicationsStore.celebration.emoji }}
      </span>
    </div>

    <!-- Falling celebration glyphs + bubbles while celebration mode is on -->
    <CelebrationOverlay v-if="applicationsStore.celebration.active" />

    <!-- Main Content Area with Background Watermarks -->
    <main class="flex-1 relative flex flex-col justify-between overflow-x-hidden">
      <!-- Watermark Background SVGs matching PDF -->
      <div
        class="pointer-events-none absolute inset-0 overflow-hidden z-0"
        :class="route.path === '/' ? 'opacity-[0.14] dark:opacity-[0.12]' : 'opacity-[0.06] dark:opacity-[0.07]'"
      >
        <img
          src="/taifa/taifa_icon.png"
          alt=""
          class="absolute -top-6 -left-10 w-64 h-64 sm:w-80 sm:h-80 object-contain rotate-[-15deg]"
        />
        <img src="/taifa/taifa_icon.png" alt="" class="absolute top-1/4 -right-12 w-64 h-64 object-contain" />
        <img
          src="/taifa/taifa_icon.png"
          alt=""
          class="absolute -bottom-6 right-1/4 w-72 h-72 sm:w-96 sm:h-96 object-contain rotate-[15deg]"
        />
        <img src="/taifa/taifa_icon.png" alt="" class="absolute bottom-1/3 -left-12 w-64 h-64 object-contain" />
      </div>

      <!-- Page Content Slot -->
      <div class="relative z-10 flex-1 flex flex-col">
        <RouterView />
      </div>

      <!-- Bottom Floating Nav Bar & African Pattern (Visible across public screens) -->
      <footer
        class="relative z-20 w-full pt-6 flex flex-col items-center"
        :class="route.path === '/profile' ? 'pb-10 sm:pb-8' : 'pb-28 sm:pb-16'"
      >
        <!-- 3-Pill Bottom Navigation Bar matching PDF (fixed so it never leaves the viewport).
             Hidden on the profile page — it has its own sidebar tabs. -->
        <div
          v-if="route.path !== '/profile'"
          class="fixed bottom-8 left-1/2 -translate-x-1/2 z-40 flex items-stretch gap-1 sm:gap-3 p-1 sm:p-1.5 bg-[#183153] rounded-2xl shadow-xl border border-white/10 w-[94vw] max-w-md sm:w-auto sm:max-w-[94vw]"
        >
          <!-- Center emblem logo — straddles the nav bar, stays visible while scrolling -->
          <img
            src="/image/WALL OF FAME LOGO GLOBAL TALENTS2027.png"
            alt=""
            class="absolute -top-12 left-1/2 -translate-x-1/2 h-16 w-auto object-contain pointer-events-none drop-shadow-lg"
          />
          <RouterLink
            to="/"
            class="flex-1 sm:flex-none min-w-0 flex items-center justify-center px-2 sm:px-8 py-2 sm:py-3 rounded-xl text-[11px] sm:text-sm font-black tracking-wide leading-tight transition-all text-center"
            :class="
              route.path === '/'
                ? 'bg-white text-[#183153] shadow-md scale-102'
                : 'text-white/80 hover:text-white hover:bg-white/10'
            "
          >
            {{ t('taifa.layout.talentSearch') }}
          </RouterLink>

          <RouterLink
            to="/nani-ni-nani"
            class="flex-1 sm:flex-none min-w-0 flex items-center justify-center px-2 sm:px-8 py-2 sm:py-3 rounded-xl text-[11px] sm:text-sm font-black tracking-wide leading-tight transition-all text-center"
            :class="
              route.path === '/nani-ni-nani'
                ? 'bg-white text-[#183153] shadow-md scale-102'
                : 'text-white/80 hover:text-white hover:bg-white/10'
            "
          >
            {{ t('taifa.layout.naniNiNani') }}
          </RouterLink>

          <RouterLink
            to="/wall-of-fame"
            class="flex-1 sm:flex-none min-w-0 flex items-center justify-center px-2 sm:px-8 py-2 sm:py-3 rounded-xl text-[11px] sm:text-sm font-black tracking-wide leading-tight transition-all text-center"
            :class="
              route.path === '/wall-of-fame'
                ? 'bg-white text-[#183153] shadow-md scale-102'
                : 'text-white/80 hover:text-white hover:bg-white/10'
            "
          >
            {{ t('taifa.layout.wallOfFame') }}
          </RouterLink>
        </div>

        <!-- Tagline: Taifa House Icon + "Yakujivunia ni tele..." -->
        <div class="flex items-center gap-2 mt-3 mb-2.5 text-xs text-gray-500 dark:text-gray-400 font-medium">
          <img src="/taifa/taifa_icon.png" alt="" class="w-4 h-4 object-contain" />
          <span class="italic tracking-wide">{{ t('taifa.layout.tagline') }}</span>
        </div>
      </footer>

      <!-- Authentic African Bottom Ribbon Border (fixed at viewport bottom) -->
      <div
        class="fixed bottom-0 left-0 right-0 z-40 w-full h-5 sm:h-7 bg-repeat-x bg-contain shadow-inner pointer-events-none"
        style="background-image: url('/taifa/african_ribbon.png')"
      ></div>

      <!-- Social media — visible, clickable links at the bottom edge -->
      <div
        class="fixed bottom-24 sm:bottom-8 right-3 sm:right-5 z-50 flex items-center gap-3 px-3.5 py-2 rounded-full bg-white dark:bg-slate-800 ring-1 ring-black/10 dark:ring-white/10 shadow-lg"
      >
        <a
          href="https://www.instagram.com/walloffameupdate"
          target="_blank"
          rel="noopener"
          class="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#183153] dark:text-slate-200 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" class="w-3.5 h-3.5 shrink-0" aria-hidden="true">
            <path
              d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-1 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2-.1-1.3-.1-1.7-.1-4.9s0-3.6.1-4.9c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4 1.3-.1 1.7-.1 4.9-.1zm0 1.8c-3.1 0-3.5 0-4.8.1-1.1.1-1.7.2-2.1.4-.5.2-.9.4-1.2.8-.4.4-.6.7-.8 1.2-.2.4-.3 1-.4 2.1-.1 1.3-.1 1.7-.1 4.8s0 3.5.1 4.8c.1 1.1.2 1.7.4 2.1.2.5.4.9.8 1.2.4.4.7.6 1.2.8.4.2 1 .3 2.1.4 1.3.1 1.7.1 4.8.1s3.5 0 4.8-.1c1.1-.1 1.7-.2 2.1-.4.5-.2.9-.4 1.2-.8.4-.4.6-.7.8-1.2.2-.4.3-1 .4-2.1.1-1.3.1-1.7.1-4.8s0-3.5-.1-4.8c-.1-1.1-.2-1.7-.4-2.1-.2-.5-.4-.9-.8-1.2-.4-.4-.7-.6-1.2-.8-.4-.2-1-.3-2.1-.4-1.3-.1-1.7-.1-4.8-.1zm0 3a4.9 4.9 0 1 1 0 9.8 4.9 4.9 0 0 1 0-9.8zm0 8.1a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zm5.1-8.3a1.15 1.15 0 1 1-2.3 0 1.15 1.15 0 0 1 2.3 0z"
            />
          </svg>
          <span>@walloffameupdate</span>
        </a>
        <span class="w-px h-3.5 bg-black/15 dark:bg-white/15"></span>
        <a
          href="mailto:info@taifahouse.tz"
          class="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#183153] dark:text-slate-200 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
        >
          <span class="material-icons text-sm shrink-0">mail</span>
          <span>info@taifahouse.tz</span>
        </a>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '../stores/auth-store'
import { useComedianApplicationsStore } from '../stores/comedian-applications'
import { resolveMediaUrl } from '../services/api/config'
import CelebrationOverlay from '../components/CelebrationOverlay.vue'

const route = useRoute()
const authStore = useAuthStore()
const applicationsStore = useComedianApplicationsStore()
const { t, locale } = useI18n()

onMounted(() => {
  if (!applicationsStore.configLoaded) applicationsStore.fetchConfig()
})

// Celebration strip copy — Swahili variants fall back to English when unset.
const celebrationTitle = computed(() =>
  locale.value === 'sw' && applicationsStore.celebration.titleSw
    ? applicationsStore.celebration.titleSw
    : applicationsStore.celebration.title,
)
const celebrationMessage = computed(() =>
  locale.value === 'sw' && applicationsStore.celebration.messageSw
    ? applicationsStore.celebration.messageSw
    : applicationsStore.celebration.message,
)

const userMenuOpen = ref(false)
const userName = computed(() => authStore.user?.display_name || authStore.user?.username || '')
const userInitial = computed(() => userName.value.trim().charAt(0).toUpperCase())
const avatarUrl = computed(() => resolveMediaUrl(authStore.user?.avatar))
const avatarFailed = ref(false)
watch(avatarUrl, () => (avatarFailed.value = false))

watch(
  () => route.fullPath,
  () => (userMenuOpen.value = false),
)

const logout = () => {
  userMenuOpen.value = false
  authStore.logout()
}

const toggleLanguage = () => {
  locale.value = locale.value === 'sw' ? 'gb' : 'sw'
}
</script>
