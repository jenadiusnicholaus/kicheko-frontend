<template>
  <div v-if="visibleAlerts.length" class="space-y-2.5" v-bind="$attrs">
    <div
      v-for="alert in visibleAlerts"
      :key="alert.id"
      :role="alert.severity === 'critical' ? 'alert' : 'status'"
      class="p-3 lg:p-4 rounded-2xl border flex items-start gap-2.5 lg:gap-3 shadow-sm"
      :class="severityClasses[alert.severity].box"
    >
      <span class="material-icons text-xl shrink-0 mt-px" :class="severityClasses[alert.severity].icon">
        {{ severityClasses[alert.severity].iconName }}
      </span>
      <div class="flex-1 min-w-0">
        <p class="text-sm sm:text-base font-black" :class="severityClasses[alert.severity].title">
          {{ alertTitle(alert) }}
        </p>
        <p
          v-if="alertMessage(alert)"
          class="text-[13px] sm:text-sm font-medium leading-relaxed whitespace-pre-line mt-1"
          :class="severityClasses[alert.severity].body"
        >
          {{ alertMessage(alert) }}
        </p>
      </div>
      <button
        v-if="alert.severity !== 'critical'"
        type="button"
        :aria-label="t('taifa.alerts.dismiss')"
        class="shrink-0 cursor-pointer opacity-60 hover:opacity-100 transition-opacity"
        :class="severityClasses[alert.severity].icon"
        @click="dismiss(alert)"
      >
        <span class="material-icons text-lg">close</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePublicAlertsStore, type PublicAlert } from '../stores/public-alerts'

defineOptions({ inheritAttrs: false })

const props = defineProps<{
  placement: 'application' | 'checkout'
}>()

const { t, locale } = useI18n()
const alertsStore = usePublicAlertsStore()

onMounted(() => {
  alertsStore.fetchAlerts(props.placement)
})

// Dismissals live in memory only, so alerts come back on page refresh.
const dismissed = ref<Record<string, string>>({})

const alerts = computed(() => alertsStore.alertsFor(props.placement))
const visibleAlerts = computed(() => alerts.value.filter((a) => dismissed.value[a.id] !== (a.updatedAt ?? '')))

const alertTitle = (alert: PublicAlert) => (locale.value === 'sw' && alert.titleSw ? alert.titleSw : alert.title)
const alertMessage = (alert: PublicAlert) =>
  locale.value === 'sw' && alert.messageSw ? alert.messageSw : alert.message

const dismiss = (alert: PublicAlert) => {
  dismissed.value = { ...dismissed.value, [alert.id]: alert.updatedAt ?? '' }
}

const severityClasses = {
  info: {
    box: 'bg-sky-50 dark:bg-sky-950/30 border-sky-200 dark:border-sky-800/60',
    icon: 'text-sky-500',
    iconName: 'info',
    title: 'text-sky-900 dark:text-sky-200',
    body: 'text-sky-900 dark:text-sky-100',
  },
  warning: {
    box: 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/60',
    icon: 'text-amber-500',
    iconName: 'warning',
    title: 'text-amber-900 dark:text-amber-200',
    body: 'text-amber-900 dark:text-amber-100',
  },
  critical: {
    box: 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800/60',
    icon: 'text-red-500',
    iconName: 'error',
    title: 'text-red-900 dark:text-red-200',
    body: 'text-red-900 dark:text-red-100',
  },
} as const
</script>
