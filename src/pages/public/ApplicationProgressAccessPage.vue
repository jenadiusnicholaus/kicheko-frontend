<template>
  <div class="flex-1 flex flex-col items-center justify-center px-4 py-10 max-w-xl mx-auto w-full">
    <div
      class="w-full bg-white dark:bg-zinc-900 border border-gray-200/90 dark:border-zinc-800 rounded-3xl shadow-xl p-7 sm:p-10 text-center"
    >
      <template v-if="loading">
        <span class="material-icons text-5xl text-amber-500 animate-spin mb-4">progress_activity</span>
        <h1 class="text-xl sm:text-2xl font-black text-gray-900 dark:text-white mb-2">
          {{ t('taifa.progressAccess.loadingTitle') }}
        </h1>
        <p class="text-sm text-gray-500 dark:text-gray-400">
          {{ t('taifa.progressAccess.loadingDesc') }}
        </p>
      </template>

      <template v-else>
        <span class="material-icons text-5xl text-red-500 mb-4">link_off</span>
        <h1 class="text-xl sm:text-2xl font-black text-gray-900 dark:text-white mb-2">
          {{ t('taifa.progressAccess.errorTitle') }}
        </h1>
        <p class="text-sm text-gray-500 dark:text-gray-400 mb-6">
          {{ errorMessage || t('taifa.progressAccess.errorDesc') }}
        </p>
        <div class="flex flex-col sm:flex-row gap-3 justify-center">
          <RouterLink
            :to="{ name: 'login', query: { redirect: '/profile' } }"
            class="px-5 py-2.5 rounded-xl bg-[#FEBF01] hover:bg-[#E5AC00] text-gray-950 text-sm font-black shadow transition-all"
          >
            {{ t('taifa.progressAccess.loginButton') }}
          </RouterLink>
          <RouterLink
            :to="{ name: 'register-comedian' }"
            class="px-5 py-2.5 rounded-xl border border-gray-200 dark:border-zinc-700 text-gray-700 dark:text-gray-300 text-sm font-bold hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
          >
            {{ t('taifa.progressAccess.applyButton') }}
          </RouterLink>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '../../stores/auth-store'
import { useComedianApplicationsStore } from '../../stores/comedian-applications'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const authStore = useAuthStore()
const applicationsStore = useComedianApplicationsStore()

const loading = ref(true)
const errorMessage = ref('')

onMounted(async () => {
  const token = String(route.query.token || '')
  if (!token) {
    loading.value = false
    return
  }
  try {
    const session = await applicationsStore.verifyProgressAccess(token)
    authStore.setSession(session)
    router.replace({ name: 'profile' })
  } catch {
    errorMessage.value = t('taifa.progressAccess.errorDesc')
    loading.value = false
  }
})
</script>
