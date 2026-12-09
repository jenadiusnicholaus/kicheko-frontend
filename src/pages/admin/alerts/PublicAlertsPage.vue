<template>
  <div class="space-y-6">
    <!-- Header -->
    <div
      class="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 sm:p-6 bg-white dark:bg-[#18181b] border border-gray-200 dark:border-gray-800 rounded-3xl shadow-sm"
    >
      <div class="flex items-center gap-3.5 min-w-0">
        <div
          class="w-12 h-12 rounded-2xl bg-[#FEBF01] text-gray-950 flex items-center justify-center font-black shadow-md shrink-0"
        >
          <span class="material-icons text-2xl">campaign</span>
        </div>
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <h1 class="text-xl sm:text-2xl font-black text-gray-900 dark:text-white tracking-tight">
              {{ t('taifa.admin.alerts.title') }}
            </h1>
            <span
              class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 text-xs font-bold border border-blue-200 dark:border-blue-800"
            >
              {{ t('taifa.admin.alerts.count', { count: alertsStore.adminAlerts.length }) }}
            </span>
          </div>
          <p class="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {{ t('taifa.admin.alerts.subtitle') }}
          </p>
        </div>
      </div>

      <div class="flex items-center gap-2.5">
        <button
          type="button"
          class="px-5 py-2.5 rounded-xl bg-[#FEBF01] hover:bg-[#E5AC00] text-gray-950 text-xs font-black shadow-md flex items-center gap-1.5 transition-all cursor-pointer"
          @click="openAddModal"
        >
          <span class="material-icons text-base">add</span>
          <span>{{ t('taifa.admin.alerts.addBtn') }}</span>
        </button>
      </div>
    </div>

    <!-- Alerts table -->
    <div
      class="bg-white dark:bg-[#18181b] border border-gray-200 dark:border-gray-800 rounded-3xl shadow-sm overflow-x-auto"
    >
      <table class="w-full text-left text-xs min-w-[760px]">
        <thead>
          <tr
            class="border-b border-gray-100 dark:border-zinc-800 text-gray-500 dark:text-gray-400 uppercase tracking-wider"
          >
            <th class="px-5 py-3.5 font-black">{{ t('taifa.admin.alerts.titleCol') }}</th>
            <th class="px-5 py-3.5 font-black">{{ t('taifa.admin.alerts.severityCol') }}</th>
            <th class="px-5 py-3.5 font-black">{{ t('taifa.admin.alerts.placementCol') }}</th>
            <th class="px-5 py-3.5 font-black">{{ t('taifa.admin.alerts.statusCol') }}</th>
            <th class="px-5 py-3.5 font-black">{{ t('taifa.admin.alerts.windowCol') }}</th>
            <th class="px-5 py-3.5 font-black text-right">{{ t('taifa.admin.actionsTh') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="alert in alertsStore.adminAlerts"
            :key="alert.id"
            class="border-b border-gray-50 dark:border-zinc-800/60 last:border-0"
          >
            <td class="px-5 py-4 align-top max-w-[220px]">
              <p class="font-black text-gray-900 dark:text-white break-words">{{ alert.title }}</p>
              <p class="text-[11px] text-gray-500 dark:text-gray-400 break-words line-clamp-2 mt-0.5">
                {{ alert.message }}
              </p>
            </td>
            <td class="px-5 py-4 align-top">
              <span
                class="px-2.5 py-1 rounded-full text-[11px] font-bold capitalize"
                :class="severityBadge[alert.severity]"
              >
                {{ t(`taifa.admin.alerts.severity.${alert.severity}`) }}
              </span>
            </td>
            <td class="px-5 py-4 align-top font-bold text-gray-700 dark:text-gray-300">
              {{ t(`taifa.admin.alerts.placements.${alert.placement}`) }}
            </td>
            <td class="px-5 py-4 align-top">
              <span
                class="px-2.5 py-1 rounded-full text-[11px] font-bold"
                :class="statusBadge[alert.status ?? 'inactive']"
              >
                {{ t(`taifa.admin.alerts.statuses.${alert.status ?? 'inactive'}`) }}
              </span>
            </td>
            <td class="px-5 py-4 align-top text-gray-500 dark:text-gray-400 whitespace-nowrap">
              <p>{{ formatDate(alert.startsAt) }} →</p>
              <p>{{ formatDate(alert.endsAt) }}</p>
            </td>
            <td class="px-5 py-4 align-top">
              <div class="flex items-center justify-end gap-3">
                <button
                  type="button"
                  class="text-xs font-bold flex items-center gap-1 cursor-pointer"
                  :class="
                    alert.isActive ? 'text-amber-600 hover:text-amber-700' : 'text-emerald-600 hover:text-emerald-700'
                  "
                  @click="toggleActive(alert)"
                >
                  <span class="material-icons text-sm">{{ alert.isActive ? 'visibility_off' : 'visibility' }}</span>
                  <span>{{
                    alert.isActive ? t('taifa.admin.alerts.deactivateBtn') : t('taifa.admin.alerts.activateBtn')
                  }}</span>
                </button>
                <button
                  type="button"
                  class="text-xs font-bold text-gray-600 dark:text-gray-300 hover:text-amber-600 dark:hover:text-amber-400 flex items-center gap-1 cursor-pointer"
                  @click="openEditModal(alert)"
                >
                  <span class="material-icons text-sm">edit</span>
                  <span>{{ t('taifa.admin.editBtn') }}</span>
                </button>
                <button
                  type="button"
                  class="text-xs font-bold text-red-500 hover:text-red-700 flex items-center gap-1 cursor-pointer"
                  @click="deleteAlert(alert)"
                >
                  <span class="material-icons text-sm">delete</span>
                  <span>{{ t('taifa.admin.deleteLabel') }}</span>
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="!alertsStore.adminAlerts.length">
            <td colspan="6" class="px-5 py-10 text-center text-gray-400 dark:text-gray-500 font-bold">
              {{ t('taifa.admin.alerts.empty') }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal Form -->
    <div v-if="showModal" class="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        class="bg-white dark:bg-[#18181b] border border-gray-200 dark:border-zinc-800 rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <div class="flex items-center justify-between border-b border-gray-100 dark:border-zinc-800 pb-3">
          <h2 class="text-lg font-black text-gray-900 dark:text-white">
            {{ isEditing ? t('taifa.admin.alerts.editTitle') : t('taifa.admin.alerts.addTitle') }}
          </h2>
          <button
            type="button"
            class="text-gray-400 hover:text-gray-600 dark:hover:text-white"
            @click="showModal = false"
          >
            <span class="material-icons">close</span>
          </button>
        </div>

        <form class="space-y-4 text-xs" @submit.prevent="saveAlert">
          <div>
            <label class="block font-bold text-gray-700 dark:text-gray-300 mb-1">{{
              t('taifa.admin.alerts.titleLabel')
            }}</label>
            <input
              v-model="modalForm.title"
              type="text"
              required
              maxlength="150"
              :placeholder="t('taifa.admin.alerts.titlePlaceholder')"
              class="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label class="block font-bold text-gray-700 dark:text-gray-300 mb-1">{{
              t('taifa.admin.alerts.messageLabel')
            }}</label>
            <textarea
              v-model="modalForm.message"
              required
              rows="3"
              :placeholder="t('taifa.admin.alerts.messagePlaceholder')"
              class="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white"
            ></textarea>
          </div>

          <div>
            <label class="block font-bold text-gray-700 dark:text-gray-300 mb-1">{{
              t('taifa.admin.alerts.titleSwLabel')
            }}</label>
            <input
              v-model="modalForm.title_sw"
              type="text"
              maxlength="150"
              class="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label class="block font-bold text-gray-700 dark:text-gray-300 mb-1">{{
              t('taifa.admin.alerts.messageSwLabel')
            }}</label>
            <textarea
              v-model="modalForm.message_sw"
              rows="3"
              class="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white"
            ></textarea>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-gray-700 dark:text-gray-300 mb-1">{{
                t('taifa.admin.alerts.severityLabel')
              }}</label>
              <select
                v-model="modalForm.severity"
                class="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white"
              >
                <option value="info">{{ t('taifa.admin.alerts.severity.info') }}</option>
                <option value="warning">{{ t('taifa.admin.alerts.severity.warning') }}</option>
                <option value="critical">{{ t('taifa.admin.alerts.severity.critical') }}</option>
              </select>
            </div>
            <div>
              <label class="block font-bold text-gray-700 dark:text-gray-300 mb-1">{{
                t('taifa.admin.alerts.placementLabel')
              }}</label>
              <select
                v-model="modalForm.placement"
                class="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white"
              >
                <option value="all">{{ t('taifa.admin.alerts.placements.all') }}</option>
                <option value="application">{{ t('taifa.admin.alerts.placements.application') }}</option>
                <option value="checkout">{{ t('taifa.admin.alerts.placements.checkout') }}</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-gray-700 dark:text-gray-300 mb-1">{{
                t('taifa.admin.alerts.startsAtLabel')
              }}</label>
              <input
                v-model="modalForm.starts_at"
                type="datetime-local"
                class="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label class="block font-bold text-gray-700 dark:text-gray-300 mb-1">{{
                t('taifa.admin.alerts.endsAtLabel')
              }}</label>
              <input
                v-model="modalForm.ends_at"
                type="datetime-local"
                class="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3 items-center">
            <div class="flex items-center gap-2">
              <input
                id="alert-active"
                v-model="modalForm.is_active"
                type="checkbox"
                class="rounded text-amber-500 focus:ring-amber-400"
              />
              <label for="alert-active" class="font-bold text-gray-700 dark:text-gray-300">{{
                t('taifa.admin.alerts.activeLabel')
              }}</label>
            </div>
            <div>
              <label class="block font-bold text-gray-700 dark:text-gray-300 mb-1">{{
                t('taifa.admin.alerts.sortOrderLabel')
              }}</label>
              <input
                v-model.number="modalForm.sort_order"
                type="number"
                min="0"
                class="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white"
              />
            </div>
          </div>

          <div class="pt-3 flex items-center justify-end gap-2 border-t border-gray-100 dark:border-zinc-800">
            <button
              type="button"
              class="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-gray-400 font-bold cursor-pointer"
              @click="showModal = false"
            >
              {{ t('taifa.admin.cancelBtn') }}
            </button>
            <button
              type="submit"
              :disabled="isSaving"
              class="px-5 py-2.5 rounded-xl bg-[#FEBF01] hover:bg-[#E5AC00] text-gray-950 font-black shadow-md cursor-pointer disabled:opacity-50"
            >
              {{ isSaving ? t('taifa.admin.alerts.savingBtn') : t('taifa.admin.alerts.saveBtn') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  usePublicAlertsStore,
  type PublicAlert,
  type AlertSeverity,
  type AlertPlacement,
} from '../../../stores/public-alerts'

const { t } = useI18n()
const alertsStore = usePublicAlertsStore()

onMounted(() => {
  alertsStore.fetchAdminAlerts()
})

const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref('')
const isSaving = ref(false)

const modalForm = reactive({
  title: '',
  message: '',
  title_sw: '',
  message_sw: '',
  severity: 'warning' as AlertSeverity,
  placement: 'all' as AlertPlacement,
  is_active: true,
  starts_at: '',
  ends_at: '',
  sort_order: 0,
})

const toLocalInput = (iso: string | null) => (iso ? iso.slice(0, 16) : '')
const toIso = (local: string) => (local ? new Date(local).toISOString() : null)

const formatDate = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleString() : '—')

const severityBadge: Record<AlertSeverity, string> = {
  info: 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-400',
  warning: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400',
  critical: 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-400',
}

const statusBadge: Record<string, string> = {
  active: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400',
  scheduled: 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-400',
  expired: 'bg-gray-100 text-gray-600 dark:bg-zinc-800 dark:text-gray-400',
  inactive: 'bg-gray-100 text-gray-600 dark:bg-zinc-800 dark:text-gray-400',
}

const resetForm = () => {
  modalForm.title = ''
  modalForm.message = ''
  modalForm.title_sw = ''
  modalForm.message_sw = ''
  modalForm.severity = 'warning'
  modalForm.placement = 'all'
  modalForm.is_active = true
  modalForm.starts_at = ''
  modalForm.ends_at = ''
  modalForm.sort_order = 0
}

const openAddModal = () => {
  isEditing.value = false
  editingId.value = ''
  resetForm()
  showModal.value = true
}

const openEditModal = (alert: PublicAlert) => {
  isEditing.value = true
  editingId.value = alert.id
  modalForm.title = alert.title
  modalForm.message = alert.message
  modalForm.title_sw = alert.titleSw
  modalForm.message_sw = alert.messageSw
  modalForm.severity = alert.severity
  modalForm.placement = alert.placement
  modalForm.is_active = alert.isActive
  modalForm.starts_at = toLocalInput(alert.startsAt)
  modalForm.ends_at = toLocalInput(alert.endsAt)
  modalForm.sort_order = alert.sortOrder
  showModal.value = true
}

const saveAlert = async () => {
  isSaving.value = true
  const payload = {
    title: modalForm.title,
    message: modalForm.message,
    title_sw: modalForm.title_sw,
    message_sw: modalForm.message_sw,
    severity: modalForm.severity,
    placement: modalForm.placement,
    is_active: modalForm.is_active,
    starts_at: toIso(modalForm.starts_at),
    ends_at: toIso(modalForm.ends_at),
    sort_order: modalForm.sort_order,
  }
  try {
    if (isEditing.value) {
      await alertsStore.updateAlert(editingId.value, payload)
    } else {
      await alertsStore.createAlert(payload)
    }
    showModal.value = false
  } catch (e) {
    console.error('Failed to save public alert', e)
  } finally {
    isSaving.value = false
  }
}

const toggleActive = async (alert: PublicAlert) => {
  try {
    if (alert.isActive) {
      await alertsStore.deactivateAlert(alert.id)
    } else {
      await alertsStore.activateAlert(alert.id)
    }
  } catch (e) {
    console.error('Failed to toggle public alert', e)
  }
}

const deleteAlert = async (alert: PublicAlert) => {
  if (confirm(t('taifa.admin.alerts.deleteConfirm', { title: alert.title }))) {
    await alertsStore.deleteAlert(alert.id)
  }
}
</script>
