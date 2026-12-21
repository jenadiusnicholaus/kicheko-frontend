<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useToast } from 'vuestic-ui'
import { addCampaignRecipients, EmailCampaign, listCampaigns } from '../data/pages/campaigns'

export type CampaignRecipient = { id: string; label: string }

const { t } = useI18n()
const { init: notify } = useToast()

const props = defineProps<{
  modelValue: boolean
  recipients: CampaignRecipient[]
  /** Everyone the admin may add on top of the pre-selected recipients. */
  pool?: CampaignRecipient[]
}>()

const emit = defineEmits<{
  (event: 'update:modelValue', open: boolean): void
  (event: 'added', campaignId: string): void
}>()

const campaigns = ref<EmailCampaign[]>([])
const loadingCampaigns = ref(false)
const campaignId = ref('')
const adding = ref(false)

// Internal selection — starts from `recipients`, extended via the picker.
const selected = ref<CampaignRecipient[]>([])
const selectedIds = computed(() => new Set(selected.value.map((r) => r.id)))
const showPicker = ref(false)
const poolSearch = ref('')

const filteredPool = computed(() => {
  const q = poolSearch.value.trim().toLowerCase()
  const pool = props.pool || []
  if (!q) return pool
  return pool.filter((r) => r.label.toLowerCase().includes(q))
})

const selectedCampaign = computed(() => campaigns.value.find((c) => c.id === campaignId.value))

watch(
  () => props.modelValue,
  async (open) => {
    if (!open) return
    poolSearch.value = ''
    showPicker.value = false
    selected.value = [...props.recipients]
    loadingCampaigns.value = true
    try {
      campaigns.value = await listCampaigns()
      campaignId.value = campaignId.value || campaigns.value[0]?.id || ''
    } catch {
      notify({ message: t('taifa.admin.campaigns.loadFailed'), color: 'danger' })
    } finally {
      loadingCampaigns.value = false
    }
  },
)

const toggleRecipient = (r: CampaignRecipient) => {
  if (selectedIds.value.has(r.id)) {
    selected.value = selected.value.filter((s) => s.id !== r.id)
  } else {
    selected.value = [...selected.value, r]
  }
}

const hide = () => emit('update:modelValue', false)

const onAdd = async () => {
  adding.value = true
  try {
    const result = await addCampaignRecipients(
      campaignId.value,
      selected.value.map((r) => r.id),
    )
    notify({
      message: t('taifa.misc.users.campaign.added', {
        added: result.added,
        already: result.already_in_campaign,
        campaign: selectedCampaign.value?.name || '',
      }),
      color: 'success',
    })
    emit('added', campaignId.value)
    hide()
  } catch (e: any) {
    notify({
      message: e?.response?.data?.detail || t('taifa.misc.users.campaign.failed'),
      color: 'danger',
    })
  } finally {
    adding.value = false
  }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="campaign-drawer">
      <div v-if="modelValue" class="fixed inset-0 z-[100]">
        <div class="absolute inset-0 bg-black/40" @click="hide"></div>

        <!-- Side panel -->
        <aside
          class="campaign-panel absolute right-0 top-0 h-full w-full sm:max-w-lg bg-white dark:bg-[#18181b] shadow-2xl flex flex-col"
          role="dialog"
          aria-modal="true"
        >
          <div class="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-zinc-800">
            <h1 class="text-base font-black text-gray-900 dark:text-white">
              {{ t('taifa.misc.users.campaign.pickTitle') }}
            </h1>
            <button
              type="button"
              class="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
              :aria-label="t('vuestic.cancel')"
              @click="hide"
            >
              <span class="material-icons text-lg">close</span>
            </button>
          </div>

          <div class="flex-1 overflow-y-auto px-5 py-4">
            <!-- Campaign picker -->
            <label class="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
              {{ t('taifa.misc.users.campaign.pickCampaign') }}
            </label>
            <div v-if="loadingCampaigns" class="mb-4 flex items-center gap-2 text-xs text-gray-400">
              <span class="material-icons animate-spin text-sm">sync</span>
              {{ t('taifa.misc.common.loading') }}
            </div>
            <select
              v-else-if="campaigns.length"
              v-model="campaignId"
              class="w-full mb-1.5 px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50/50 dark:bg-zinc-800/60 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FEBF01]"
            >
              <option v-for="c in campaigns" :key="c.id" :value="c.id">{{ c.name }} — {{ c.subject }}</option>
            </select>
            <p v-else class="mb-1.5 text-xs text-gray-400 italic">
              {{ t('taifa.misc.users.campaign.noneYet') }}
            </p>
            <RouterLink
              v-if="!loadingCampaigns"
              :to="{ name: 'admin-campaigns' }"
              class="mb-4 inline-flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline"
              @click="hide"
            >
              <span class="material-icons text-sm">add</span>
              {{ t('taifa.misc.users.campaign.newCampaign') }}
            </RouterLink>
            <p v-if="selectedCampaign" class="mb-4 text-xs text-gray-500 dark:text-gray-400">
              {{
                t('taifa.misc.users.campaign.campaignStats', {
                  sent: selectedCampaign.counts.sent,
                  pending: selectedCampaign.counts.pending + selectedCampaign.counts.failed,
                })
              }}
            </p>

            <!-- Recipients -->
            <p class="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
              {{ t('taifa.misc.users.campaign.recipients', { n: selected.length }) }}
            </p>
            <div class="flex flex-wrap gap-1.5 mb-3">
              <span
                v-for="r in selected"
                :key="r.id"
                class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gray-100 dark:bg-zinc-800 text-xs font-semibold text-gray-700 dark:text-gray-300"
              >
                {{ r.label }}
                <button
                  type="button"
                  class="text-gray-400 hover:text-red-500 leading-none"
                  :aria-label="t('vuestic.cancel')"
                  @click="toggleRecipient(r)"
                >
                  <span class="material-icons text-xs">close</span>
                </button>
              </span>
              <span v-if="!selected.length" class="text-xs text-gray-400 italic">—</span>
            </div>

            <!-- Add more recipients -->
            <button
              type="button"
              class="mb-3 inline-flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline"
              @click="showPicker = !showPicker"
            >
              <span class="material-icons text-sm">{{ showPicker ? 'expand_less' : 'person_add' }}</span>
              {{ t('taifa.misc.users.campaign.addRecipients') }}
            </button>
            <div v-if="showPicker" class="mb-4 rounded-xl border border-gray-200 dark:border-zinc-700 overflow-hidden">
              <div class="p-2 border-b border-gray-200 dark:border-zinc-700">
                <input
                  v-model="poolSearch"
                  type="text"
                  :placeholder="t('taifa.misc.common.search')"
                  class="w-full px-3 py-2 rounded-lg bg-gray-50 dark:bg-zinc-800 text-xs text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[#FEBF01]"
                />
              </div>
              <ul class="max-h-48 overflow-y-auto divide-y divide-gray-100 dark:divide-zinc-800">
                <li
                  v-for="r in filteredPool"
                  :key="r.id"
                  class="flex items-center gap-2.5 px-3 py-2 text-xs text-gray-800 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-zinc-800/60 cursor-pointer"
                  @click="toggleRecipient(r)"
                >
                  <input
                    type="checkbox"
                    class="accent-[#FEBF01] pointer-events-none"
                    :checked="selectedIds.has(r.id)"
                  />
                  <span class="truncate">{{ r.label }}</span>
                </li>
                <li v-if="!filteredPool.length" class="px-3 py-4 text-center text-xs text-gray-400">—</li>
              </ul>
            </div>
          </div>

          <div class="flex gap-2 justify-end px-5 py-4 border-t border-gray-200 dark:border-zinc-800">
            <button
              type="button"
              class="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50"
              :disabled="adding"
              @click="hide"
            >
              {{ t('vuestic.cancel') }}
            </button>
            <button
              type="button"
              class="px-5 py-2.5 rounded-xl bg-[#FEBF01] hover:bg-[#E5AC00] text-gray-950 text-sm font-black inline-flex items-center gap-2 shadow-sm transition-colors disabled:opacity-50"
              :disabled="adding || !campaignId || !selected.length"
              @click="onAdd"
            >
              <span v-if="adding" class="material-icons text-sm animate-spin">sync</span>
              <span v-else class="material-icons text-sm">playlist_add</span>
              {{ t('taifa.misc.users.campaign.addToCampaign') }}
            </button>
          </div>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style>
.campaign-drawer-enter-active,
.campaign-drawer-leave-active {
  transition: opacity 0.2s ease;
}
.campaign-drawer-enter-from,
.campaign-drawer-leave-to {
  opacity: 0;
}
.campaign-drawer-enter-active .campaign-panel {
  transition: transform 0.25s ease;
}
.campaign-drawer-enter-from .campaign-panel,
.campaign-drawer-leave-to .campaign-panel {
  transform: translateX(100%);
}
</style>
