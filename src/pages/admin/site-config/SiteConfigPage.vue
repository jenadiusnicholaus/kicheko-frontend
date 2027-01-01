<template>
  <div class="space-y-6">
    <!-- Header -->
    <div
      class="flex items-center gap-3.5 p-5 sm:p-6 bg-white dark:bg-[#18181b] border border-gray-200 dark:border-gray-800 rounded-3xl shadow-sm"
    >
      <div
        class="w-12 h-12 rounded-2xl bg-[#FEBF01] text-gray-950 flex items-center justify-center font-black shadow-md shrink-0"
      >
        <span class="material-icons text-2xl">tune</span>
      </div>
      <div class="min-w-0">
        <h1 class="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight">
          {{ t('taifa.admin.siteConfig.title') }}
        </h1>
        <p class="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
          {{ t('taifa.admin.siteConfig.subtitle') }}
        </p>
      </div>
    </div>

    <!-- Application window + fees -->
    <div
      class="bg-white dark:bg-[#18181b] border border-gray-200 dark:border-gray-800 rounded-3xl shadow-sm p-5 sm:p-6 space-y-5"
    >
      <h2 class="text-sm font-black uppercase tracking-wider text-gray-500 dark:text-gray-400">
        {{ t('taifa.admin.siteConfig.windowSection') }}
      </h2>

      <label class="block">
        <span class="text-xs font-bold text-gray-600 dark:text-gray-300">
          {{ t('taifa.admin.siteConfig.cycleStatus') }}
        </span>
        <select
          v-model="form.cycle_status"
          class="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-zinc-900 text-sm font-semibold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FEBF01]/60 cursor-pointer"
        >
          <option v-for="opt in cycleOptions" :key="opt.value" :value="opt.value">
            {{ t(opt.label) }} — {{ t(opt.hint) }}
          </option>
        </select>
      </label>

      <div class="grid sm:grid-cols-2 gap-4">
        <label class="block">
          <span class="text-xs font-bold text-gray-600 dark:text-gray-300">{{
            t('taifa.admin.siteConfig.appFee')
          }}</span>
          <input
            v-model.number="form.application_fee"
            type="number"
            min="100"
            class="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-zinc-900 text-sm font-semibold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FEBF01]/60"
          />
        </label>
        <label class="block">
          <span class="text-xs font-bold text-gray-600 dark:text-gray-300">{{
            t('taifa.admin.siteConfig.voteFee')
          }}</span>
          <input
            v-model.number="form.vote_fee"
            type="number"
            min="100"
            class="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-zinc-900 text-sm font-semibold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FEBF01]/60"
          />
        </label>
      </div>

      <div class="flex justify-end">
        <button
          type="button"
          :disabled="saving === 'window'"
          class="px-5 py-2.5 rounded-xl bg-[#FEBF01] hover:bg-[#E5AC00] disabled:opacity-60 text-gray-950 text-xs font-black shadow-md flex items-center gap-1.5 transition-all cursor-pointer"
          @click="saveWindow"
        >
          <span class="material-icons text-base">save</span>
          <span>{{ saving === 'window' ? t('taifa.admin.siteConfig.saving') : t('taifa.admin.siteConfig.save') }}</span>
        </button>
      </div>
    </div>

    <!-- Celebration banner -->
    <div
      class="bg-white dark:bg-[#18181b] border border-gray-200 dark:border-gray-800 rounded-3xl shadow-sm p-5 sm:p-6 space-y-5"
    >
      <h2 class="text-sm font-black uppercase tracking-wider text-gray-500 dark:text-gray-400">
        {{ t('taifa.admin.siteConfig.celebrationSection') }}
      </h2>

      <label class="flex items-center justify-between gap-4 cursor-pointer">
        <span class="text-sm font-bold text-gray-900 dark:text-white">
          {{
            form.celebration_active
              ? t('taifa.admin.siteConfig.celebrationOn')
              : t('taifa.admin.siteConfig.celebrationOff')
          }}
        </span>
        <button
          type="button"
          role="switch"
          :aria-checked="form.celebration_active"
          class="relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer"
          :class="form.celebration_active ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-700'"
          @click="form.celebration_active = !form.celebration_active"
        >
          <span
            class="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform"
            :class="form.celebration_active ? 'translate-x-5' : ''"
          ></span>
        </button>
      </label>

      <div class="grid sm:grid-cols-2 gap-4">
        <label class="block">
          <span class="text-xs font-bold text-gray-600 dark:text-gray-300">{{
            t('taifa.admin.siteConfig.emoji')
          }}</span>
          <input
            v-model="form.celebration_emoji"
            type="text"
            maxlength="8"
            placeholder="🎆"
            class="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-zinc-900 text-sm font-semibold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FEBF01]/60"
          />
        </label>
        <span></span>
        <label v-for="field in celebrationTextFields" :key="field.key" class="block">
          <span class="text-xs font-bold text-gray-600 dark:text-gray-300">{{ t(field.label) }}</span>
          <input
            v-model="form[field.key]"
            type="text"
            :maxlength="field.max"
            class="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-zinc-900 text-sm font-semibold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FEBF01]/60"
          />
        </label>
      </div>

      <!-- live preview -->
      <div
        v-if="form.celebration_active"
        class="rounded-xl bg-gradient-to-r from-amber-300 via-[#FEBF01] to-amber-300 text-gray-950 px-4 py-2 flex items-center justify-center gap-2 text-center"
      >
        <span v-if="form.celebration_emoji" class="text-lg leading-none" aria-hidden="true">{{
          form.celebration_emoji
        }}</span>
        <p class="text-xs sm:text-sm font-black tracking-wide">
          {{ form.celebration_title || t('taifa.admin.siteConfig.previewTitle') }}
          <span v-if="form.celebration_message" class="font-semibold opacity-80">· {{ form.celebration_message }}</span>
        </p>
        <span v-if="form.celebration_emoji" class="text-lg leading-none" aria-hidden="true">{{
          form.celebration_emoji
        }}</span>
      </div>

      <div class="flex justify-end">
        <button
          type="button"
          :disabled="saving === 'celebration'"
          class="px-5 py-2.5 rounded-xl bg-[#FEBF01] hover:bg-[#E5AC00] disabled:opacity-60 text-gray-950 text-xs font-black shadow-md flex items-center gap-1.5 transition-all cursor-pointer"
          @click="saveCelebration"
        >
          <span class="material-icons text-base">save</span>
          <span>{{
            saving === 'celebration' ? t('taifa.admin.siteConfig.saving') : t('taifa.admin.siteConfig.save')
          }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useToast } from 'vuestic-ui'
import { useComedianApplicationsStore } from '../../../stores/comedian-applications'

const { t } = useI18n()
const { init: toast } = useToast()
const applicationsStore = useComedianApplicationsStore()

const saving = ref<'' | 'window' | 'celebration'>('')

const form = reactive({
  cycle_status: 'open' as 'open' | 'closed' | 'orientation' | 'audition' | 'voting',
  application_fee: 1000,
  vote_fee: 1000,
  celebration_active: false,
  celebration_emoji: '',
  celebration_title: '',
  celebration_title_sw: '',
  celebration_message: '',
  celebration_message_sw: '',
})

const celebrationTextFields = [
  { key: 'celebration_title', label: 'taifa.admin.siteConfig.titleEn', max: 120 },
  { key: 'celebration_title_sw', label: 'taifa.admin.siteConfig.titleSw', max: 120 },
  { key: 'celebration_message', label: 'taifa.admin.siteConfig.messageEn', max: 200 },
  { key: 'celebration_message_sw', label: 'taifa.admin.siteConfig.messageSw', max: 200 },
] as const

const cycleOptions = [
  { value: 'open', label: 'taifa.admin.siteConfig.phaseOpen', hint: 'taifa.admin.siteConfig.phaseOpenHint' },
  { value: 'closed', label: 'taifa.admin.siteConfig.phaseClosed', hint: 'taifa.admin.siteConfig.phaseClosedHint' },
  {
    value: 'orientation',
    label: 'taifa.admin.siteConfig.phaseOrientation',
    hint: 'taifa.admin.siteConfig.phaseOrientationHint',
  },
  {
    value: 'audition',
    label: 'taifa.admin.siteConfig.phaseAudition',
    hint: 'taifa.admin.siteConfig.phaseAuditionHint',
  },
  { value: 'voting', label: 'taifa.admin.siteConfig.phaseVoting', hint: 'taifa.admin.siteConfig.phaseVotingHint' },
] as const

const hydrate = () => {
  form.cycle_status = applicationsStore.cycleStatus
  form.application_fee = applicationsStore.applicationFee
  form.vote_fee = applicationsStore.voteFee
  const c = applicationsStore.celebration
  form.celebration_active = c.active
  form.celebration_emoji = c.emoji
  form.celebration_title = c.title
  form.celebration_title_sw = c.titleSw
  form.celebration_message = c.message
  form.celebration_message_sw = c.messageSw
}

onMounted(async () => {
  await applicationsStore.fetchConfig()
  hydrate()
})

const save = async (which: 'window' | 'celebration', payload: Record<string, unknown>) => {
  saving.value = which
  try {
    await applicationsStore.updateConfig(payload)
    hydrate()
    toast({ message: t('taifa.admin.siteConfig.saved'), color: 'success' })
  } catch {
    toast({ message: t('taifa.admin.siteConfig.saveFailed'), color: 'danger' })
  } finally {
    saving.value = ''
  }
}

const saveWindow = () =>
  save('window', {
    cycle_status: form.cycle_status,
    application_fee: form.application_fee,
    vote_fee: form.vote_fee,
  })

const saveCelebration = () =>
  save('celebration', {
    celebration_active: form.celebration_active,
    celebration_emoji: form.celebration_emoji,
    celebration_title: form.celebration_title,
    celebration_title_sw: form.celebration_title_sw,
    celebration_message: form.celebration_message,
    celebration_message_sw: form.celebration_message_sw,
  })
</script>
