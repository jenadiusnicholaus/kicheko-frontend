<template>
  <div class="w-full max-w-5xl mx-auto px-4 py-6 sm:py-8">
    <div class="flex flex-col sm:flex-row gap-4">
      <!-- Account sidebar — same tabs as the public nav + profile.
           Mobile: compact 5-cell icon strip; desktop: vertical rail. -->
      <aside class="sm:w-52 shrink-0">
        <nav
          class="grid grid-cols-5 sm:flex sm:flex-col gap-1 p-2 rounded-2xl bg-white dark:bg-[#18181b] border border-gray-200 dark:border-gray-800 shadow-sm"
        >
          <RouterLink
            v-for="tab in accountTabs"
            :key="tab.to"
            :to="tab.to"
            class="flex flex-col sm:flex-row items-center sm:items-center justify-center sm:justify-start gap-1 sm:gap-2.5 px-1 sm:px-3.5 py-2 sm:py-2.5 rounded-xl text-[10px] sm:text-xs font-bold transition-all text-center sm:text-left"
            :class="
              route.path === tab.to
                ? 'bg-amber-400 text-gray-950 shadow-sm'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-800'
            "
          >
            <span class="material-icons text-lg sm:text-base">{{ tab.icon }}</span>
            <span class="truncate max-w-full">{{ tab.label }}</span>
          </RouterLink>
          <button
            type="button"
            class="flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1 sm:gap-2.5 px-1 sm:px-3.5 py-2 sm:py-2.5 rounded-xl text-[10px] sm:text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-all cursor-pointer"
            @click="logout"
          >
            <span class="material-icons text-lg sm:text-base">logout</span>
            <span class="truncate max-w-full">{{ t('taifa.layout.logout') }}</span>
          </button>
        </nav>
      </aside>

      <!-- Main column -->
      <div class="flex-1 min-w-0 space-y-4">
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
              @{{ authStore.user?.username }}<span v-if="authStore.user?.email"> · {{ authStore.user.email }}</span>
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

        <!-- One-time credentials card — fresh account, shown until dismissed -->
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

        <!-- Stat cards -->
        <div v-if="app" class="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div class="p-3 rounded-2xl bg-white dark:bg-[#18181b] border border-gray-200 dark:border-gray-800 shadow-sm">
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
          <div class="p-3 rounded-2xl bg-white dark:bg-[#18181b] border border-gray-200 dark:border-gray-800 shadow-sm">
            <div class="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 mb-1">
              <span class="material-icons text-base text-gray-400 dark:text-gray-500">assignment</span>
              <span class="text-[10px] font-bold uppercase tracking-wider">{{ t('taifa.profile.statStatus') }}</span>
            </div>
            <div class="text-sm font-black text-gray-900 dark:text-white">{{ statusLabel }}</div>
          </div>
          <div class="p-3 rounded-2xl bg-white dark:bg-[#18181b] border border-gray-200 dark:border-gray-800 shadow-sm">
            <div class="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 mb-1">
              <span class="material-icons text-base text-gray-400 dark:text-gray-500">school</span>
              <span class="text-[10px] font-bold uppercase tracking-wider">{{ t('taifa.register.university') }}</span>
            </div>
            <div class="text-sm font-black text-gray-900 dark:text-white truncate">{{ app.university || '—' }}</div>
          </div>
          <div class="p-3 rounded-2xl bg-white dark:bg-[#18181b] border border-gray-200 dark:border-gray-800 shadow-sm">
            <div class="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 mb-1">
              <span class="material-icons text-base text-gray-400 dark:text-gray-500">event</span>
              <span class="text-[10px] font-bold uppercase tracking-wider">{{ t('taifa.profile.statApplied') }}</span>
            </div>
            <div class="text-sm font-black text-gray-900 dark:text-white">{{ app.appliedAt || '—' }}</div>
          </div>
        </div>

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

          <!-- No application -->
          <div v-else-if="!app" class="py-8 text-center">
            <span class="material-icons text-5xl text-gray-300 dark:text-zinc-600 mb-3">description</span>
            <p class="font-bold text-gray-700 dark:text-gray-200 mb-1">{{ t('taifa.profile.noAppTitle') }}</p>
            <p class="text-sm text-gray-500 dark:text-gray-400 mb-5">{{ t('taifa.profile.noAppDesc') }}</p>
            <RouterLink
              :to="{ name: 'register-comedian' }"
              class="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-gray-950 font-black text-sm shadow-lg transition-all"
            >
              <span class="material-icons text-base">how_to_reg</span>
              {{ t('taifa.profile.applyNow') }}
            </RouterLink>
          </div>

          <template v-else>
            <!-- Application journey — vertical stepper, content under current step -->
            <VaStepper
              :model-value="profileStepIndex"
              :steps="profileSteps"
              :navigation-disabled="true"
              :controls-hidden="true"
              linear
              vertical
              class="profile-stepper mb-4"
              :class="{ 'profile-stepper--done': app.status === 'approved' }"
            >
              <!-- Current step: pay the fee — checkout lives inside the profile -->
              <template #step-content-2>
                <PayItCheckout
                  embedded
                  :application-id="app.id"
                  :applicant-name="app.displayName || `${app.firstName} ${app.lastName}`.trim() || app.username"
                  :applicant-phone="app.phone"
                  :applicant-university="app.university"
                  :amount="app.feeAmount ? app.feeAmount.toLocaleString() : ''"
                  @close="store.fetchMyApplication()"
                />
              </template>

              <!-- Current step: under review -->
              <template #step-content-3>
                <div
                  class="rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900/50 p-4 text-sm text-sky-800 dark:text-sky-300 flex items-center gap-2"
                >
                  <span class="material-icons text-base">hourglass_top</span>
                  {{ t('taifa.profile.reviewingNow') }}
                </div>
              </template>

              <!-- Current step: decision -->
              <template #step-content-4>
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
            </VaStepper>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '../../stores/auth-store'
import { useComedianApplicationsStore, NEW_CREDENTIALS_KEY } from '../../stores/comedian-applications'
import PayItCheckout from '../../components/PayItCheckout.vue'
import { resolveMediaUrl } from '../../services/api/config'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const authStore = useAuthStore()
const store = useComedianApplicationsStore()

const accountTabs = computed(() => [
  { to: '/profile', icon: 'person', label: t('taifa.profile.menuItem') },
  { to: '/', icon: 'search', label: t('taifa.layout.talentSearch') },
  { to: '/nani-ni-nani', icon: 'groups', label: t('taifa.layout.naniNiNani') },
  { to: '/wall-of-fame', icon: 'emoji_events', label: t('taifa.layout.wallOfFame') },
])

const app = computed(() => store.myApplication)

const avatarUrl = computed(() => resolveMediaUrl(authStore.user?.avatar))
const avatarFailed = ref(false)
watch(avatarUrl, () => (avatarFailed.value = false))

const displayName = computed(() => authStore.user?.display_name || authStore.user?.username || '')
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
  router.push({ name: 'login' })
}

onMounted(() => {
  store.fetchMyApplication()
  // Fresh accounts land here right after registration — surface the generated
  // credentials once (the card clears sessionStorage when dismissed).
  try {
    const raw = sessionStorage.getItem(NEW_CREDENTIALS_KEY)
    if (raw) newCredentials.value = JSON.parse(raw)
  } catch {
    /* storage unavailable */
  }
})

// ── Journey stepper: details → account → payment → review → decision ──
const profileStepIndex = computed(() => {
  const a = app.value
  if (!a) return 0
  if (a.status === 'approved' || a.status === 'rejected') return 4
  if (a.paymentStatus !== 'paid') return 2
  return 3
})

const profileSteps = computed(() => {
  const a = app.value
  if (!a) return []
  const cur = profileStepIndex.value
  const rejected = a.status === 'rejected'

  return [
    { label: t('taifa.register.stepDetails'), icon: 'mso-person' },
    { label: t('taifa.register.stepAccount'), icon: 'mso-key' },
    { label: t('taifa.profile.stepPayment'), icon: 'mso-payments' },
    { label: t('taifa.profile.stepReview'), icon: 'mso-hourglass_top' },
    {
      label: rejected ? t('taifa.profile.statusRejected') : t('taifa.profile.stepDecision'),
      icon: a.status === 'approved' ? 'mso-verified' : rejected ? 'mso-close' : 'mso-flag',
    },
  ].map((s, i) => ({
    ...s,
    icon: i < cur ? 'mso-check' : s.icon,
    completed: i < cur,
    hasError: rejected && i === 4,
  }))
})
</script>

<style scoped>
/* Completed steps (active but not aria-current) go green — the icon is
   already swapped to 'mso-check' in profileSteps. */
.profile-stepper :deep(.va-stepper__step-button--active:not([aria-current='step'])) {
  --va-stepper-color: #10b981 !important;
}
/* Approved: every step done, including the current one. */
.profile-stepper--done :deep(.va-stepper__step-button--active) {
  --va-stepper-color: #10b981 !important;
}
/* Mobile: vertical stepper lays nav + content side by side — stack them so
   the embedded checkout gets the full card width. */
@media (max-width: 639px) {
  .profile-stepper :deep(.va-stepper--vertical) {
    flex-direction: column;
  }
  .profile-stepper :deep(.va-stepper__step-content-wrapper) {
    width: 100%;
    padding-left: 0;
    padding-right: 0;
  }
}
</style>
