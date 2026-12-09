import { defineStore } from 'pinia'
import { http, publicHttp } from '../services/api/http'

export type AlertSeverity = 'info' | 'warning' | 'critical'
export type AlertPlacement = 'all' | 'application' | 'checkout'
export type AlertStatus = 'active' | 'scheduled' | 'expired' | 'inactive'

export interface PublicAlert {
  id: string
  title: string
  message: string
  titleSw: string
  messageSw: string
  severity: AlertSeverity
  placement: AlertPlacement
  isActive: boolean
  startsAt: string | null
  endsAt: string | null
  sortOrder: number
  isLive?: boolean
  status?: AlertStatus
  createdAt?: string
  updatedAt?: string
}

export interface PublicAlertPayload {
  title: string
  message: string
  title_sw?: string
  message_sw?: string
  severity: AlertSeverity
  placement: AlertPlacement
  is_active: boolean
  starts_at: string | null
  ends_at: string | null
  sort_order: number
}

// The API emits snake_case; components use camelCase.
const normalizeAlert = (raw: any): PublicAlert => ({
  id: raw.id,
  title: raw.title,
  message: raw.message,
  titleSw: raw.title_sw ?? '',
  messageSw: raw.message_sw ?? '',
  severity: raw.severity,
  placement: raw.placement,
  isActive: raw.is_active,
  startsAt: raw.starts_at ?? null,
  endsAt: raw.ends_at ?? null,
  sortOrder: raw.sort_order ?? 0,
  isLive: raw.is_live,
  status: raw.status,
  createdAt: raw.created_at,
  updatedAt: raw.updated_at,
})

export const usePublicAlertsStore = defineStore('public-alerts', {
  state: () => ({
    alertsByPlacement: {} as Record<string, PublicAlert[]>,
    fetchedPlacements: {} as Record<string, boolean>,
    adminAlerts: [] as PublicAlert[],
    isLoading: false,
  }),

  getters: {
    alertsFor: (state) => (placement: 'application' | 'checkout') => state.alertsByPlacement[placement] ?? [],
  },

  actions: {
    /** Public fetch — failures must never break the page, so they are silent.
     * Deduped per placement so remounts do not refetch. */
    async fetchAlerts(placement: 'application' | 'checkout') {
      if (this.fetchedPlacements[placement]) {
        return
      }
      this.fetchedPlacements[placement] = true
      try {
        const { data } = await publicHttp.get('/public-alerts/', {
          params: { placement },
        })
        if (Array.isArray(data)) {
          this.alertsByPlacement[placement] = data.map(normalizeAlert)
        }
      } catch (e) {
        console.warn('Failed to load public alerts', e)
        this.alertsByPlacement[placement] = []
        this.fetchedPlacements[placement] = false
      }
    },

    /** Admin: full list, including inactive/scheduled/expired alerts. */
    async fetchAdminAlerts() {
      this.isLoading = true
      try {
        const { data } = await http.get('/public-alerts/')
        if (Array.isArray(data)) {
          this.adminAlerts = data.map(normalizeAlert)
        }
      } catch (e) {
        console.warn('Failed to load public alerts for admin', e)
      } finally {
        this.isLoading = false
      }
    },

    async createAlert(payload: PublicAlertPayload) {
      const { data } = await http.post('/public-alerts/', payload)
      this.adminAlerts.unshift(normalizeAlert(data))
      return data
    },

    async updateAlert(id: string, payload: Partial<PublicAlertPayload>) {
      const { data } = await http.patch(`/public-alerts/${id}/`, payload)
      const idx = this.adminAlerts.findIndex((a) => a.id === id)
      if (idx !== -1) {
        this.adminAlerts[idx] = normalizeAlert(data)
      }
      return data
    },

    async activateAlert(id: string) {
      const { data } = await http.post(`/public-alerts/${id}/activate/`)
      const idx = this.adminAlerts.findIndex((a) => a.id === id)
      if (idx !== -1) {
        this.adminAlerts[idx] = normalizeAlert(data)
      }
      return data
    },

    async deactivateAlert(id: string) {
      const { data } = await http.post(`/public-alerts/${id}/deactivate/`)
      const idx = this.adminAlerts.findIndex((a) => a.id === id)
      if (idx !== -1) {
        this.adminAlerts[idx] = normalizeAlert(data)
      }
      return data
    },

    async deleteAlert(id: string) {
      await http.delete(`/public-alerts/${id}/`)
      const idx = this.adminAlerts.findIndex((a) => a.id === id)
      if (idx !== -1) {
        this.adminAlerts.splice(idx, 1)
      }
    },
  },
})
