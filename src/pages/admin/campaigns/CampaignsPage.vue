<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { defineVaDataTableColumns, useToast } from 'vuestic-ui'
import { Ckeditor } from '@ckeditor/ckeditor5-vue'
import {
  ClassicEditor,
  Essentials,
  Paragraph,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Link,
  List,
  Heading,
  BlockQuote,
  Undo,
  SourceEditing,
  GeneralHtmlSupport,
} from 'ckeditor5'
import 'ckeditor5/ckeditor5.css'
import {
  addCampaignRecipients,
  createCampaign,
  deleteCampaign,
  EmailCampaign,
  getCampaign,
  listCampaigns,
  removeCampaignRecipient,
  sendCampaignNow,
  updateCampaign,
} from '../../../data/pages/campaigns'
import { getUserPool, type UserPoolEntry } from '../../../data/pages/users'

const { t } = useI18n()
const { init: notify } = useToast()

const campaigns = ref<EmailCampaign[]>([])
const loading = ref(true)

// ---- Create / edit drawer ----
const editorOpen = ref(false)
const editingId = ref<string | null>(null)
const formName = ref('')
const formSubject = ref('')
const formBody = ref('')
const saving = ref(false)

const editorConfig = {
  licenseKey: 'GPL',
  plugins: [
    Essentials,
    Paragraph,
    Bold,
    Italic,
    Underline,
    Strikethrough,
    Link,
    List,
    Heading,
    BlockQuote,
    Undo,
    SourceEditing,
    GeneralHtmlSupport,
  ],
  toolbar: [
    'undo',
    'redo',
    '|',
    'heading',
    '|',
    'bold',
    'italic',
    'underline',
    'strikethrough',
    'link',
    '|',
    'bulletedList',
    'numberedList',
    'blockQuote',
    '|',
    'sourceEditing',
  ],
  // Keep pasted HTML templates intact — CKEditor would otherwise strip
  // tags/attributes it doesn't know (tables, inline styles, classes).
  htmlSupport: {
    allow: [{ name: /.*/, attributes: true, classes: true, styles: true } as never],
  },
}

// ---- Recipients drawer ----
const recipientsOpen = ref(false)
const activeCampaign = ref<EmailCampaign | null>(null)
const sending = ref(false)

// ---- Delete ----
const deleting = ref<string | null>(null)

const columns = computed(() =>
  defineVaDataTableColumns([
    { label: t('taifa.admin.campaigns.col.campaign'), key: 'name', sortable: true },
    { label: t('taifa.admin.campaigns.col.created'), key: 'created_at', sortable: true },
    { label: t('taifa.admin.campaigns.col.delivery'), key: 'delivery', sortable: false },
    { label: t('taifa.admin.campaigns.col.recipients'), key: 'recipients', sortable: false },
    { label: ' ', key: 'actions', align: 'right' },
  ]),
)

const statusBadge = (status: string) =>
  ({
    sent: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
    pending: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
    failed: 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300',
    skipped: 'bg-gray-100 text-gray-500 dark:bg-zinc-800 dark:text-gray-400',
  })[status] || 'bg-gray-100 text-gray-500'

const payBadge = (ps: string) =>
  ({
    paid: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
    pending: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
    processing: 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
    underpaid: 'bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300',
    failed: 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300',
    'n/a': 'bg-gray-100 text-gray-500 dark:bg-zinc-800 dark:text-gray-400',
  })[ps] || 'bg-gray-100 text-gray-500'

const fmtDate = (iso: string) => (iso ? new Date(iso).toLocaleString() : '—')

const load = async () => {
  loading.value = true
  try {
    campaigns.value = await listCampaigns()
  } catch {
    notify({ message: t('taifa.admin.campaigns.loadFailed'), color: 'danger' })
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  load()
  loadPool()
})

const openCreate = () => {
  editingId.value = null
  formName.value = ''
  formSubject.value = ''
  formBody.value = ''
  pickerSelected.value = new Set()
  pickerSearch.value = ''
  editorOpen.value = true
}

const openEdit = (c: EmailCampaign) => {
  editingId.value = c.id
  formName.value = c.name
  formSubject.value = c.subject
  formBody.value = c.body
  pickerSelected.value = new Set()
  pickerSearch.value = ''
  editorOpen.value = true
}

const saveCampaign = async () => {
  saving.value = true
  try {
    const payload = { name: formName.value.trim(), subject: formSubject.value.trim(), body: formBody.value }
    const targetId = editingId.value
      ? (await updateCampaign(editingId.value, payload)).id
      : (await createCampaign(payload)).id
    if (pickerSelected.value.size) {
      const res = await addCampaignRecipients(targetId, [...pickerSelected.value])
      notify({
        message: t('taifa.misc.users.campaign.added', {
          added: res.added,
          already: res.already_in_campaign,
          campaign: formName.value.trim(),
        }),
        color: 'success',
      })
      pickerSelected.value = new Set()
    }
    notify({
      message: t(editingId.value ? 'taifa.admin.campaigns.updated' : 'taifa.admin.campaigns.created'),
      color: 'success',
    })
    editorOpen.value = false
    await load()
  } catch (e: any) {
    notify({
      message: e?.response?.data?.detail || t('taifa.admin.campaigns.saveFailed'),
      color: 'danger',
    })
  } finally {
    saving.value = false
  }
}

const openRecipients = (c: EmailCampaign) => {
  activeCampaign.value = c
  recipientsOpen.value = true
}

const refreshActive = async () => {
  await load()
  if (activeCampaign.value) {
    activeCampaign.value = campaigns.value.find((c) => c.id === activeCampaign.value!.id) || null
  }
}

const sendNow = async (c: EmailCampaign) => {
  sending.value = true
  try {
    const result = await sendCampaignNow(c.id)
    notify({
      message:
        result.detail && !result.sent && !result.failed.length
          ? result.detail
          : t('taifa.admin.campaigns.sentMsg', { sent: result.sent, failed: result.failed.length }),
      color: result.failed.length ? 'warning' : 'success',
    })
    await refreshActive()
  } catch (e: any) {
    notify({ message: e?.response?.data?.detail || t('taifa.admin.campaigns.sendFailed'), color: 'danger' })
  } finally {
    sending.value = false
  }
}

const removeCampaign = async (c: EmailCampaign) => {
  if (!window.confirm(t('taifa.admin.campaigns.deleteConfirm', { name: c.name }))) return
  deleting.value = c.id
  try {
    await deleteCampaign(c.id)
    notify({ message: t('taifa.admin.campaigns.deleted'), color: 'success' })
    if (activeCampaign.value?.id === c.id) recipientsOpen.value = false
    await load()
  } catch {
    notify({ message: t('taifa.admin.campaigns.deleteFailed'), color: 'danger' })
  } finally {
    deleting.value = null
  }
}

const pendingCount = (c: EmailCampaign) => c.counts.pending + c.counts.failed

// ---- Add-recipients picker (inside the recipients drawer) ----
const poolUsers = ref<UserPoolEntry[]>([])
const paymentFilter = ref('all')
const paymentStatuses = ['paid', 'pending', 'processing', 'underpaid', 'failed', 'n/a']
const pickerOpen = ref(false)
const pickerSearch = ref('')
const pickerSelected = ref<Set<string>>(new Set())
const addingTo = ref(false)

const poolLoading = ref(false)
const loadPool = async () => {
  poolLoading.value = true
  try {
    poolUsers.value = await getUserPool()
  } catch {
    notify({ message: t('taifa.admin.campaigns.loadFailed'), color: 'danger' })
  } finally {
    poolLoading.value = false
  }
}

const pickerCampaign = computed(() => {
  if (!editorOpen.value) return activeCampaign.value
  return editingId.value ? campaigns.value.find((c) => c.id === editingId.value) || null : null
})

const inCampaign = (userId: string) => pickerCampaign.value?.recipients.find((r) => String(r.user_id) === userId)

const filteredPicker = computed(() => {
  const q = pickerSearch.value.trim().toLowerCase()
  return poolUsers.value.filter(
    (u) =>
      (paymentFilter.value === 'all' || u.paymentStatus === paymentFilter.value) &&
      (!q || u.label.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)),
  )
})

const selectableFiltered = computed(() => filteredPicker.value.filter((u) => !inCampaign(u.id)))

const allFilteredSelected = computed(
  () => selectableFiltered.value.length > 0 && selectableFiltered.value.every((u) => pickerSelected.value.has(u.id)),
)

const toggleSelectAll = () => {
  const next = new Set(pickerSelected.value)
  if (allFilteredSelected.value) {
    selectableFiltered.value.forEach((u) => next.delete(u.id))
  } else {
    selectableFiltered.value.forEach((u) => next.add(u.id))
  }
  pickerSelected.value = next
}

const selectedPoolUsers = computed(() => {
  const byId = new Map(poolUsers.value.map((u) => [u.id, u]))
  return [...pickerSelected.value].map((id) => byId.get(id)).filter((u): u is UserPoolEntry => !!u)
})

const removePick = (id: string) => {
  const next = new Set(pickerSelected.value)
  next.delete(id)
  pickerSelected.value = next
}

const togglePick = (id: string) => {
  const next = new Set(pickerSelected.value)
  if (next.has(id)) {
    next.delete(id)
  } else {
    next.add(id)
  }
  pickerSelected.value = next
}

const addPicked = async () => {
  if (!activeCampaign.value || !pickerSelected.value.size) return
  addingTo.value = true
  try {
    const res = await addCampaignRecipients(activeCampaign.value.id, [...pickerSelected.value])
    notify({
      message: t('taifa.misc.users.campaign.added', {
        added: res.added,
        already: res.already_in_campaign,
        campaign: activeCampaign.value.name,
      }),
      color: 'success',
    })
    pickerSelected.value = new Set()
    pickerOpen.value = false
    const fresh = await getCampaign(activeCampaign.value.id)
    const idx = campaigns.value.findIndex((c) => c.id === fresh.id)
    if (idx >= 0) campaigns.value[idx] = fresh
    activeCampaign.value = fresh
  } catch (e: any) {
    notify({
      message: e?.response?.data?.detail || t('taifa.admin.campaigns.addFailed'),
      color: 'danger',
    })
  } finally {
    addingTo.value = false
  }
}

const removingRecipient = ref<number | null>(null)
const removeRecipient = async (r: { id: number; status: string }) => {
  if (!activeCampaign.value) return
  removingRecipient.value = r.id
  try {
    await removeCampaignRecipient(activeCampaign.value.id, r.id)
    const c = activeCampaign.value
    c.recipients = c.recipients.filter((x) => x.id !== r.id)
    c.counts[r.status as 'pending' | 'sent' | 'failed' | 'skipped'] -= 1
    c.counts.total -= 1
    const inList = campaigns.value.find((x) => x.id === c.id)
    if (inList) {
      inList.counts = { ...c.counts }
    }
  } catch {
    notify({ message: t('taifa.admin.campaigns.removeFailed'), color: 'danger' })
  } finally {
    removingRecipient.value = null
  }
}
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div
      class="flex flex-col gap-4 rounded-3xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-[#18181b] sm:p-6"
    >
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex items-center gap-3.5">
          <div
            class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FEBF01] text-gray-950 shadow-md"
          >
            <span class="material-icons text-2xl">campaign</span>
          </div>
          <div>
            <h1 class="text-xl font-black tracking-tight text-gray-900 dark:text-white sm:text-2xl">
              {{ t('taifa.admin.campaigns.title') }}
            </h1>
            <p class="mt-0.5 text-xs text-gray-500 dark:text-gray-400 sm:text-sm">
              {{ t('taifa.admin.campaigns.subtitle') }}
            </p>
          </div>
        </div>
        <button
          type="button"
          class="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FEBF01] px-5 py-2.5 text-xs font-black text-gray-950 shadow-sm transition-colors hover:bg-[#E5AC00]"
          @click="openCreate"
        >
          <span class="material-icons text-base">add</span>
          {{ t('taifa.admin.campaigns.new') }}
        </button>
      </div>
    </div>

    <!-- Loading / empty -->
    <div v-if="loading && !campaigns.length" class="py-16 text-center text-gray-400">
      <span class="material-icons animate-spin text-3xl">sync</span>
    </div>
    <div
      v-else-if="!campaigns.length"
      class="rounded-3xl border border-dashed border-gray-300 bg-white py-16 text-center text-gray-500 dark:border-zinc-700 dark:bg-[#18181b] dark:text-gray-400"
    >
      <span class="material-icons mb-2 text-4xl">campaign</span>
      <p class="text-sm font-semibold">{{ t('taifa.admin.campaigns.empty') }}</p>
    </div>

    <!-- Campaigns table -->
    <!-- Campaigns table -->
    <div
      class="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-[#18181b]"
    >
      <VaDataTable :columns="columns" :items="campaigns" :loading="loading">
        <template #cell(name)="{ rowData }">
          <div class="min-w-0 max-w-[320px]">
            <p class="truncate text-sm font-black text-gray-900 dark:text-white">{{ rowData.name }}</p>
            <p class="truncate text-xs text-gray-500 dark:text-gray-400">{{ rowData.subject }}</p>
          </div>
        </template>

        <template #cell(created_at)="{ rowData }">
          <div class="text-xs text-gray-500 dark:text-gray-400">
            <p>{{ fmtDate(rowData.created_at) }}</p>
            <p v-if="rowData.created_by_name">{{ rowData.created_by_name }}</p>
          </div>
        </template>

        <template #cell(delivery)="{ rowData }">
          <div class="flex flex-wrap gap-1">
            <span
              class="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold"
              :class="statusBadge('sent')"
              >{{ t('taifa.admin.campaigns.status.sent') }}: {{ rowData.counts.sent }}</span
            >
            <span
              class="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold"
              :class="statusBadge('pending')"
              >{{ t('taifa.admin.campaigns.status.pending') }}:
              {{ rowData.counts.pending + rowData.counts.failed }}</span
            >
            <span
              v-if="rowData.counts.skipped"
              class="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold"
              :class="statusBadge('skipped')"
              >{{ t('taifa.admin.campaigns.status.skipped') }}: {{ rowData.counts.skipped }}</span
            >
          </div>
        </template>

        <template #cell(recipients)="{ rowData }">
          <span class="text-sm font-bold text-gray-700 dark:text-gray-300">{{ rowData.counts.total }}</span>
        </template>

        <template #cell(actions)="{ rowData }">
          <div class="flex justify-end gap-1.5">
            <VaButton
              preset="plain"
              size="small"
              icon="mso-group"
              class="!bg-gray-100 !text-gray-700 hover:!bg-gray-200 dark:!bg-zinc-800 dark:!text-gray-200"
              :aria-label="t('taifa.admin.campaigns.recipients', { n: rowData.counts.total })"
              :title="t('taifa.admin.campaigns.recipients', { n: rowData.counts.total })"
              @click="openRecipients(rowData as EmailCampaign)"
            />
            <VaButton
              preset="plain"
              size="small"
              icon="mso-send"
              class="!bg-amber-400 !text-gray-950 hover:!bg-amber-500 disabled:!opacity-40"
              :disabled="sending || !(rowData.counts.pending + rowData.counts.failed)"
              :aria-label="
                t('taifa.admin.campaigns.sendPending', { n: rowData.counts.pending + rowData.counts.failed })
              "
              :title="t('taifa.admin.campaigns.sendPending', { n: rowData.counts.pending + rowData.counts.failed })"
              @click="sendNow(rowData as EmailCampaign)"
            />
            <VaButton
              preset="plain"
              size="small"
              icon="mso-edit"
              class="!bg-blue-100 !text-blue-700 hover:!bg-blue-200 dark:!bg-blue-950/60 dark:!text-blue-300"
              :aria-label="t('taifa.admin.campaigns.edit')"
              :title="t('taifa.admin.campaigns.edit')"
              @click="openEdit(rowData as EmailCampaign)"
            />
            <VaButton
              preset="plain"
              size="small"
              icon="mso-delete"
              class="!bg-red-100 !text-red-600 hover:!bg-red-200 disabled:!opacity-40 dark:!bg-red-950/50 dark:!text-red-400"
              :disabled="deleting === rowData.id"
              :aria-label="t('taifa.admin.campaigns.delete')"
              :title="t('taifa.admin.campaigns.delete')"
              @click="removeCampaign(rowData as EmailCampaign)"
            />
          </div>
        </template>
      </VaDataTable>
    </div>

    <!-- Create / edit drawer -->
    <Teleport to="body">
      <Transition name="campaign-drawer">
        <div v-if="editorOpen" class="fixed inset-0 z-[100]">
          <div class="absolute inset-0 bg-black/40" @click="editorOpen = false"></div>
          <aside
            class="campaign-panel absolute right-0 top-0 flex h-full w-full flex-col bg-white shadow-2xl dark:bg-[#18181b] sm:max-w-3xl lg:max-w-4xl"
            role="dialog"
            aria-modal="true"
          >
            <div class="flex items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-zinc-800">
              <h1 class="text-base font-black text-gray-900 dark:text-white">
                {{ t(editingId ? 'taifa.admin.campaigns.editTitle' : 'taifa.admin.campaigns.newTitle') }}
              </h1>
              <button
                type="button"
                class="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 dark:hover:bg-zinc-800"
                :aria-label="t('vuestic.cancel')"
                @click="editorOpen = false"
              >
                <span class="material-icons text-lg">close</span>
              </button>
            </div>

            <div class="flex-1 overflow-y-auto px-5 py-4">
              <!-- Recipients picker -->
              <template>
                <label class="mb-1.5 block text-xs font-bold uppercase tracking-wider text-gray-400">
                  {{ t('taifa.admin.campaigns.recipientsOptional', { n: pickerSelected.size }) }}
                </label>
                <div v-if="pickerSelected.size" class="mb-2 flex flex-wrap gap-1.5">
                  <span
                    v-for="u in selectedPoolUsers"
                    :key="u.id"
                    class="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700 dark:bg-zinc-800 dark:text-gray-300"
                  >
                    {{ u.label }}<template v-if="u.email"> · {{ u.email }}</template>
                    <button
                      type="button"
                      class="leading-none text-gray-400 hover:text-red-500"
                      :aria-label="t('taifa.admin.campaigns.remove')"
                      @click.stop="removePick(u.id)"
                    >
                      <span class="material-icons text-xs">close</span>
                    </button>
                  </span>
                </div>
                <div class="overflow-hidden rounded-xl border border-gray-200 dark:border-zinc-700">
                  <div class="flex gap-2 border-b border-gray-200 p-2 dark:border-zinc-700">
                    <input
                      v-model="pickerSearch"
                      type="text"
                      :placeholder="t('taifa.misc.common.search')"
                      class="min-w-0 flex-1 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[#FEBF01] dark:bg-zinc-800 dark:text-white"
                    />
                    <select
                      v-model="paymentFilter"
                      class="rounded-lg bg-gray-50 px-2 py-2 text-xs font-semibold text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#FEBF01] dark:bg-zinc-800 dark:text-gray-200"
                    >
                      <option value="all">{{ t('taifa.admin.campaigns.payFilter.all') }}</option>
                      <option v-for="ps in paymentStatuses" :key="ps" :value="ps">
                        {{ t(`taifa.admin.campaigns.payFilter.${ps === 'n/a' ? 'na' : ps}`) }}
                      </option>
                    </select>
                  </div>
                  <div
                    class="flex cursor-pointer items-center gap-2.5 border-b border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 dark:border-zinc-700 dark:text-gray-300 dark:hover:bg-zinc-800/60"
                    @click="toggleSelectAll"
                  >
                    <input
                      type="checkbox"
                      class="accent-[#FEBF01] pointer-events-none"
                      :checked="allFilteredSelected"
                    />
                    <span class="flex-1">{{
                      t('taifa.admin.campaigns.selectAll', { n: selectableFiltered.length })
                    }}</span>
                  </div>
                  <div class="max-h-56 overflow-y-auto">
                    <table class="w-full text-left text-xs">
                      <thead
                        class="sticky top-0 bg-gray-50 text-[10px] uppercase tracking-wider text-gray-400 dark:bg-zinc-900"
                      >
                        <tr>
                          <th class="w-8 px-3 py-2"></th>
                          <th class="px-2 py-2">{{ t('taifa.admin.campaigns.col.recipient') }}</th>
                          <th class="px-3 py-2">{{ t('taifa.admin.campaigns.col.payment') }}</th>
                          <th class="w-20 px-3 py-2"></th>
                        </tr>
                      </thead>
                      <tbody class="divide-y divide-gray-100 dark:divide-zinc-800">
                        <tr
                          v-for="u in filteredPicker"
                          :key="u.id"
                          :class="
                            inCampaign(u.id)
                              ? 'opacity-70'
                              : 'cursor-pointer hover:bg-gray-50 dark:hover:bg-zinc-800/60'
                          "
                          @click="!inCampaign(u.id) && togglePick(u.id)"
                        >
                          <td class="px-3 py-2">
                            <input
                              type="checkbox"
                              class="accent-[#FEBF01] pointer-events-none"
                              :checked="pickerSelected.has(u.id)"
                              :disabled="!!inCampaign(u.id)"
                            />
                          </td>
                          <td class="px-2 py-2 text-gray-800 dark:text-gray-200">
                            <span class="block truncate">{{ u.label }}</span>
                            <span v-if="u.email" class="block truncate text-[10px] text-gray-400">{{ u.email }}</span>
                          </td>
                          <td class="px-3 py-2">
                            <span
                              class="rounded-full px-2 py-0.5 text-[10px] font-bold"
                              :class="payBadge(u.paymentStatus)"
                              >{{
                                t(
                                  `taifa.admin.campaigns.payFilter.${u.paymentStatus === 'n/a' ? 'na' : u.paymentStatus}`,
                                )
                              }}</span
                            >
                          </td>
                          <td class="px-3 py-2">
                            <span
                              v-if="inCampaign(u.id)"
                              class="rounded-full px-2 py-0.5 text-[10px] font-bold"
                              :class="statusBadge(inCampaign(u.id)!.status)"
                              >{{ t(`taifa.admin.campaigns.status.${inCampaign(u.id)!.status}`) }}</span
                            >
                          </td>
                        </tr>
                        <tr v-if="poolLoading">
                          <td colspan="4" class="px-3 py-4 text-center text-gray-400">
                            <span class="material-icons animate-spin text-sm">sync</span>
                            {{ t('taifa.misc.common.loading') }}
                          </td>
                        </tr>
                        <tr v-else-if="!filteredPicker.length">
                          <td colspan="4" class="px-3 py-4 text-center text-gray-400">—</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </template>
              <label class="mb-1.5 mt-5 block text-xs font-bold uppercase tracking-wider text-gray-400">
                {{ t('taifa.admin.campaigns.nameLabel') }}
              </label>
              <input
                v-model="formName"
                type="text"
                maxlength="160"
                :placeholder="t('taifa.admin.campaigns.namePlaceholder')"
                class="mb-4 w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FEBF01] dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-white"
              />

              <label class="mb-1.5 block text-xs font-bold uppercase tracking-wider text-gray-400">
                {{ t('taifa.admin.campaigns.subjectLabel') }}
              </label>
              <input
                v-model="formSubject"
                type="text"
                maxlength="200"
                :placeholder="t('taifa.misc.users.campaign.subjectPlaceholder')"
                class="mb-4 w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FEBF01] dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-white"
              />

              <label class="mb-1.5 block text-xs font-bold uppercase tracking-wider text-gray-400">
                {{ t('taifa.misc.users.campaign.message') }}
              </label>
              <div class="campaign-editor mb-3">
                <Ckeditor v-model="formBody" :editor="ClassicEditor" :config="editorConfig" />
              </div>
              <p class="text-xs text-gray-400">{{ t('taifa.misc.users.campaign.nameHint') }}</p>
            </div>

            <div class="flex justify-end gap-2 border-t border-gray-200 px-5 py-4 dark:border-zinc-800">
              <button
                type="button"
                class="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-bold text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-50 dark:border-zinc-700 dark:text-gray-400 dark:hover:bg-zinc-800"
                :disabled="saving"
                @click="editorOpen = false"
              >
                {{ t('vuestic.cancel') }}
              </button>
              <button
                type="button"
                class="inline-flex items-center gap-2 rounded-xl bg-[#FEBF01] px-5 py-2.5 text-sm font-black text-gray-950 shadow-sm transition-colors hover:bg-[#E5AC00] disabled:opacity-50"
                :disabled="saving || !formName.trim() || !formSubject.trim() || !formBody.trim()"
                @click="saveCampaign"
              >
                <span v-if="saving" class="material-icons animate-spin text-sm">sync</span>
                <span v-else class="material-icons text-sm">save</span>
                {{ t(editingId ? 'taifa.admin.campaigns.save' : 'taifa.admin.campaigns.create') }}
              </button>
            </div>
          </aside>
        </div>
      </Transition>
    </Teleport>

    <!-- Recipients drawer -->
    <Teleport to="body">
      <Transition name="campaign-drawer">
        <div v-if="recipientsOpen && activeCampaign" class="fixed inset-0 z-[100]">
          <div class="absolute inset-0 bg-black/40" @click="recipientsOpen = false"></div>
          <aside
            class="campaign-panel absolute right-0 top-0 flex h-full w-full flex-col bg-white shadow-2xl dark:bg-[#18181b] sm:max-w-2xl"
            role="dialog"
            aria-modal="true"
          >
            <div class="flex items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-zinc-800">
              <div class="min-w-0">
                <h1 class="truncate text-base font-black text-gray-900 dark:text-white">
                  {{ activeCampaign.name }}
                </h1>
                <p class="truncate text-xs text-gray-500 dark:text-gray-400">{{ activeCampaign.subject }}</p>
              </div>
              <button
                type="button"
                class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 dark:hover:bg-zinc-800"
                :aria-label="t('vuestic.cancel')"
                @click="recipientsOpen = false"
              >
                <span class="material-icons text-lg">close</span>
              </button>
            </div>

            <!-- Add recipients picker -->
            <div class="border-b border-gray-200 px-5 py-3 dark:border-zinc-800">
              <button
                type="button"
                class="inline-flex items-center gap-1 text-xs font-bold text-amber-600 hover:underline dark:text-amber-400"
                @click="pickerOpen = !pickerOpen"
              >
                <span class="material-icons text-sm">{{ pickerOpen ? 'expand_less' : 'person_add' }}</span>
                {{ t('taifa.misc.users.campaign.addRecipients') }}
              </button>
              <div v-if="pickerSelected.size" class="mt-2 flex flex-wrap gap-1.5">
                <span
                  v-for="u in selectedPoolUsers"
                  :key="u.id"
                  class="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700 dark:bg-zinc-800 dark:text-gray-300"
                >
                  {{ u.label }}<template v-if="u.email"> · {{ u.email }}</template>
                  <button
                    type="button"
                    class="leading-none text-gray-400 hover:text-red-500"
                    :aria-label="t('taifa.admin.campaigns.remove')"
                    @click.stop="removePick(u.id)"
                  >
                    <span class="material-icons text-xs">close</span>
                  </button>
                </span>
              </div>
              <div
                v-if="pickerOpen"
                class="mt-3 overflow-hidden rounded-xl border border-gray-200 dark:border-zinc-700"
              >
                <div class="flex gap-2 border-b border-gray-200 p-2 dark:border-zinc-700">
                  <input
                    v-model="pickerSearch"
                    type="text"
                    :placeholder="t('taifa.misc.common.search')"
                    class="min-w-0 flex-1 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[#FEBF01] dark:bg-zinc-800 dark:text-white"
                  />
                  <select
                    v-model="paymentFilter"
                    class="rounded-lg bg-gray-50 px-2 py-2 text-xs font-semibold text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#FEBF01] dark:bg-zinc-800 dark:text-gray-200"
                  >
                    <option value="all">{{ t('taifa.admin.campaigns.payFilter.all') }}</option>
                    <option v-for="ps in paymentStatuses" :key="ps" :value="ps">
                      {{ t(`taifa.admin.campaigns.payFilter.${ps === 'n/a' ? 'na' : ps}`) }}
                    </option>
                  </select>
                </div>
                <div
                  class="flex cursor-pointer items-center gap-2.5 border-b border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 dark:border-zinc-700 dark:text-gray-300 dark:hover:bg-zinc-800/60"
                  @click="toggleSelectAll"
                >
                  <input type="checkbox" class="accent-[#FEBF01] pointer-events-none" :checked="allFilteredSelected" />
                  <span class="flex-1">{{
                    t('taifa.admin.campaigns.selectAll', { n: selectableFiltered.length })
                  }}</span>
                </div>
                <div class="max-h-56 overflow-y-auto">
                  <table class="w-full text-left text-xs">
                    <thead
                      class="sticky top-0 bg-gray-50 text-[10px] uppercase tracking-wider text-gray-400 dark:bg-zinc-900"
                    >
                      <tr>
                        <th class="w-8 px-3 py-2"></th>
                        <th class="px-2 py-2">{{ t('taifa.admin.campaigns.col.recipient') }}</th>
                        <th class="px-3 py-2">{{ t('taifa.admin.campaigns.col.payment') }}</th>
                        <th class="w-20 px-3 py-2"></th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-100 dark:divide-zinc-800">
                      <tr
                        v-for="u in filteredPicker"
                        :key="u.id"
                        :class="
                          inCampaign(u.id) ? 'opacity-70' : 'cursor-pointer hover:bg-gray-50 dark:hover:bg-zinc-800/60'
                        "
                        @click="!inCampaign(u.id) && togglePick(u.id)"
                      >
                        <td class="px-3 py-2">
                          <input
                            type="checkbox"
                            class="accent-[#FEBF01] pointer-events-none"
                            :checked="pickerSelected.has(u.id)"
                            :disabled="!!inCampaign(u.id)"
                          />
                        </td>
                        <td class="px-2 py-2 text-gray-800 dark:text-gray-200">
                          <span class="block truncate">{{ u.label }}</span>
                          <span v-if="u.email" class="block truncate text-[10px] text-gray-400">{{ u.email }}</span>
                        </td>
                        <td class="px-3 py-2">
                          <span
                            class="rounded-full px-2 py-0.5 text-[10px] font-bold"
                            :class="payBadge(u.paymentStatus)"
                            >{{
                              t(`taifa.admin.campaigns.payFilter.${u.paymentStatus === 'n/a' ? 'na' : u.paymentStatus}`)
                            }}</span
                          >
                        </td>
                        <td class="px-3 py-2">
                          <span
                            v-if="inCampaign(u.id)"
                            class="rounded-full px-2 py-0.5 text-[10px] font-bold"
                            :class="statusBadge(inCampaign(u.id)!.status)"
                            >{{ t(`taifa.admin.campaigns.status.${inCampaign(u.id)!.status}`) }}</span
                          >
                        </td>
                      </tr>
                      <tr v-if="poolLoading">
                        <td colspan="4" class="px-3 py-4 text-center text-gray-400">
                          <span class="material-icons animate-spin text-sm">sync</span>
                          {{ t('taifa.misc.common.loading') }}
                        </td>
                      </tr>
                      <tr v-else-if="!filteredPicker.length">
                        <td colspan="4" class="px-3 py-4 text-center text-gray-400">—</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div class="flex justify-end gap-2 border-t border-gray-200 px-3 py-2 dark:border-zinc-700">
                  <button
                    type="button"
                    class="inline-flex items-center gap-1.5 rounded-lg bg-[#FEBF01] px-4 py-1.5 text-xs font-black text-gray-950 transition-colors hover:bg-[#E5AC00] disabled:opacity-50"
                    :disabled="addingTo || !pickerSelected.size"
                    @click="addPicked"
                  >
                    <span v-if="addingTo" class="material-icons animate-spin text-xs">sync</span>
                    {{ t('taifa.admin.campaigns.addSelected', { n: pickerSelected.size }) }}
                  </button>
                </div>
              </div>
            </div>

            <div class="flex-1 overflow-y-auto">
              <table class="w-full text-left text-xs">
                <thead
                  class="sticky top-0 bg-gray-50 text-[11px] uppercase tracking-wider text-gray-400 dark:bg-zinc-900"
                >
                  <tr>
                    <th class="px-5 py-3">{{ t('taifa.admin.campaigns.col.recipient') }}</th>
                    <th class="px-3 py-3">{{ t('taifa.admin.campaigns.col.status') }}</th>
                    <th class="px-5 py-3">{{ t('taifa.admin.campaigns.col.sentAt') }}</th>
                    <th class="w-10 px-2 py-3"></th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-100 dark:divide-zinc-800">
                  <tr v-for="r in activeCampaign.recipients" :key="r.id" class="align-top">
                    <td class="px-5 py-3">
                      <p class="font-bold text-gray-800 dark:text-gray-200">{{ r.name || '—' }}</p>
                      <p class="text-gray-500 dark:text-gray-400">
                        {{ r.email || t('taifa.admin.campaigns.noEmail') }}
                      </p>
                      <p v-if="r.error" class="mt-0.5 max-w-[16rem] truncate text-red-500" :title="r.error">
                        {{ r.error }}
                      </p>
                    </td>
                    <td class="px-3 py-3">
                      <span
                        class="inline-block rounded-full px-2.5 py-1 text-[11px] font-bold"
                        :class="statusBadge(r.status)"
                        >{{ t(`taifa.admin.campaigns.status.${r.status}`) }}</span
                      >
                    </td>
                    <td class="px-5 py-3 text-gray-500 dark:text-gray-400">{{ fmtDate(r.sent_at || '') }}</td>
                    <td class="px-2 py-3">
                      <button
                        type="button"
                        class="flex h-7 w-7 items-center justify-center rounded-lg text-gray-300 transition-colors hover:bg-red-50 hover:text-red-500 disabled:opacity-40 dark:hover:bg-red-950/40"
                        :disabled="removingRecipient === r.id"
                        :aria-label="t('taifa.admin.campaigns.remove')"
                        :title="t('taifa.admin.campaigns.remove')"
                        @click="removeRecipient(r)"
                      >
                        <span v-if="removingRecipient === r.id" class="material-icons animate-spin text-sm">sync</span>
                        <span v-else class="material-icons text-sm">person_remove</span>
                      </button>
                    </td>
                  </tr>
                  <tr v-if="!activeCampaign.recipients.length">
                    <td colspan="3" class="px-5 py-10 text-center text-gray-400">
                      {{ t('taifa.admin.campaigns.noRecipients') }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div
              class="flex items-center justify-between gap-2 border-t border-gray-200 px-5 py-4 dark:border-zinc-800"
            >
              <p class="text-xs text-gray-500 dark:text-gray-400">
                {{
                  t('taifa.misc.users.campaign.campaignStats', {
                    sent: activeCampaign.counts.sent,
                    pending: pendingCount(activeCampaign),
                  })
                }}
              </p>
              <button
                type="button"
                class="inline-flex items-center gap-2 rounded-xl bg-[#FEBF01] px-5 py-2.5 text-sm font-black text-gray-950 shadow-sm transition-colors hover:bg-[#E5AC00] disabled:opacity-50"
                :disabled="sending || !pendingCount(activeCampaign)"
                @click="sendNow(activeCampaign)"
              >
                <span v-if="sending" class="material-icons animate-spin text-sm">sync</span>
                <span v-else class="material-icons text-sm">send</span>
                {{ t('taifa.admin.campaigns.sendPending', { n: pendingCount(activeCampaign) }) }}
              </button>
            </div>
          </aside>
        </div>
      </Transition>
    </Teleport>
  </div>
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

.campaign-editor .ck-editor__editable {
  min-height: 50vh;
  font-size: 0.875rem;
}
.campaign-editor .ck.ck-editor__main > .ck-editor__editable {
  border-radius: 0 0 0.75rem 0.75rem;
}
.campaign-editor .ck.ck-toolbar {
  border-radius: 0.75rem 0.75rem 0 0;
}
</style>
