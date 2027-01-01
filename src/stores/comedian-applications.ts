import { defineStore } from 'pinia'
import { http, publicHttp } from '../services/api/http'
import { isTerminalPayment, removePendingPayment } from '../lib/pending-payments'
import type { AuthSession } from '../services/api/types'

export interface ComedianApplication {
  id: string
  userId?: string
  firstName: string
  lastName: string
  username: string
  email?: string
  displayName?: string
  university: string
  entertainmentType: string
  entertainmentTypeId: string
  phone: string
  bio?: string
  status: 'pending' | 'pending_payment' | 'paid_pending_review' | 'approved' | 'rejected'
  feeAmount: number
  amountPaid: number
  paymentStatus: 'pending' | 'processing' | 'paid' | 'failed' | 'underpaid' | 'n/a'
  paymentMethod: string
  paymentRef: string
  appliedAt: string
  approvedAt?: string
  rejectedReason?: string
  auditionDate?: string
  auditionVenue?: string
  auditionStatus?: string
  auditionLevel: number
  auditionYear?: string
  participantCode?: string
  voteCount: number
  batchId: number | null
  batchTitle: string | null
  credentialsSentAt?: string
  credentialsSentVia?: string
}

export interface ApplicationStats {
  total: number
  paid: number
  awaiting_fee: number
  pending_review: number
  approved: number
  rejected: number
  revenue: number
  by_university: { university__name: string | null; university__code: string | null; count: number }[]
  by_category: { entertainment_type__name: string | null; count: number }[]
  by_status: { status: string; count: number }[]
  trend: { day: string; count: number }[]
}

export interface ApplicationCreateResult {
  app: ComedianApplication
  credentials?: { username: string; password: string }
  session?: AuthSession
}

/** sessionStorage key carrying a freshly created account's credentials from
 * the registration page to the profile page (shown once, then dismissed). */
export const NEW_CREDENTIALS_KEY = 'taifa.new_credentials'

export interface ApplicationLookup {
  id: string
  firstName: string
  lastName: string
  displayName: string
  university: string
  universityCode: string
  entertainmentType: string
  phoneNumber: string
  email: string
  status: string
  paymentStatus: string
  paymentConfirmed: boolean
  appliedAt: string
}

export interface ApplicationCheckoutDetails {
  id: string
  displayName: string
  firstName: string
  lastName: string
  university: string
  universityCode: string
  entertainmentType: string
  phoneNumber: string
  hasPhone: boolean
  status: string
  paymentStatus: string
  paymentConfirmed: boolean
  feeAmount: number
  appliedAt: string
}

export interface VoteListApplicant {
  id: string
  name: string
  username: string
  university: string
  universityCode: string
  universityBadge: string
  entertainmentType: string
  auditionLevel: number
  votes: number
  batchId: number | null
  batchTitle: string | null
}

export interface VoteBatch {
  id: number
  title: string
  level: number
  applicants: VoteListApplicant[]
}

function normalizeBackendApplication(raw: any): ComedianApplication {
  return {
    id: String(raw.id),
    userId: raw.user_id ? String(raw.user_id) : undefined,
    firstName: raw.first_name || '',
    lastName: raw.last_name || '',
    username: raw.username || '',
    email: raw.email || '',
    displayName: raw.display_name || '',
    university: raw.university || '',
    entertainmentType: raw.entertainment_type || '',
    entertainmentTypeId: raw.entertainment_type_id || '',
    phone: raw.phone || raw.phone_number || '',
    bio: raw.bio || '',
    status: raw.status || 'pending',
    feeAmount: raw.fee_amount ?? 0,
    amountPaid: raw.amount_paid ?? 0,
    paymentStatus: raw.payment_status || 'n/a',
    paymentMethod: raw.payment_method || '',
    paymentRef: raw.payment_reference || '',
    appliedAt: raw.applied_at ? raw.applied_at.replace('T', ' ').slice(0, 16) : '',
    approvedAt: raw.approved_at ? raw.approved_at.replace('T', ' ').slice(0, 16) : undefined,
    rejectedReason: raw.rejected_reason || '',
    auditionDate: raw.audition_date ? raw.audition_date.replace('T', ' ').slice(0, 16) : undefined,
    auditionVenue: raw.audition_venue || '',
    auditionStatus: raw.audition_status || 'pending',
    auditionLevel: raw.audition_level ?? 1,
    auditionYear: raw.audition_year || '',
    participantCode: raw.participant_code || '',
    voteCount: raw.vote_count ?? 0,
    batchId: raw.batch ?? null,
    batchTitle: raw.batch_title ?? null,
    credentialsSentAt: raw.credentials_sent_at || undefined,
    credentialsSentVia: raw.credentials_sent_via || undefined,
  }
}

function normalizeApplicationLookup(raw: any): ApplicationLookup {
  return {
    id: String(raw.id),
    firstName: raw.first_name || '',
    lastName: raw.last_name || '',
    displayName: raw.display_name || `${raw.first_name || ''} ${raw.last_name || ''}`.trim(),
    university: raw.university || '',
    universityCode: raw.university_code || '',
    entertainmentType: raw.entertainment_type || '',
    phoneNumber: raw.phone_number || '',
    email: raw.email || '',
    status: raw.status || '',
    paymentStatus: raw.payment_status || '',
    paymentConfirmed: Boolean(raw.payment_confirmed) || raw.payment_status === 'paid',
    appliedAt: raw.applied_at ? raw.applied_at.replace('T', ' ').slice(0, 16) : '',
  }
}

function normalizeApplicationCheckoutDetails(raw: any): ApplicationCheckoutDetails {
  return {
    id: String(raw.id),
    displayName: raw.display_name || `${raw.first_name || ''} ${raw.last_name || ''}`.trim(),
    firstName: raw.first_name || '',
    lastName: raw.last_name || '',
    university: raw.university || '',
    universityCode: raw.university_code || '',
    entertainmentType: raw.entertainment_type || '',
    phoneNumber: raw.phone_number || '',
    hasPhone: Boolean(raw.has_phone),
    status: raw.status || '',
    paymentStatus: raw.payment_status || '',
    paymentConfirmed: Boolean(raw.payment_confirmed),
    feeAmount: raw.fee_amount ?? 0,
    appliedAt: raw.applied_at ? raw.applied_at.replace('T', ' ').slice(0, 16) : '',
  }
}

const VOTER_KEY_STORAGE = 'taifa_voter_key'

let configFetchPromise: Promise<unknown> | null = null

function getVoterKey(): string {
  let key = localStorage.getItem(VOTER_KEY_STORAGE)
  if (!key) {
    key = crypto.randomUUID()
    localStorage.setItem(VOTER_KEY_STORAGE, key)
  }
  return key
}

export const useComedianApplicationsStore = defineStore('comedianApplications', {
  state: () => ({
    applications: [] as ComedianApplication[],
    stats: null as ApplicationStats | null,
    applicationsOpen: true,
    cycleStatus: 'open' as 'open' | 'closed' | 'orientation' | 'audition' | 'voting',
    voteFee: 1000,
    applicationFee: 10000,
    /** Active backend payment gateway: 'payit' | 'snippe'. */
    paymentGateway: 'payit' as 'payit' | 'snippe',
    celebration: {
      active: false,
      emoji: '',
      title: '',
      titleSw: '',
      message: '',
      messageSw: '',
    },
    configLoaded: false,
    voteList: [] as VoteListApplicant[],
    voteBatches: [] as VoteBatch[],
    myApplication: null as ComedianApplication | null,
    myApplicationLoaded: false,
    isLoading: false,
    error: null as string | null,
  }),

  getters: {
    totalApplications: (state) => state.applications.length,
    pendingPaymentCount: (state) => state.applications.filter((a) => a.paymentStatus === 'pending').length,
    pendingReviewCount: (state) =>
      state.applications.filter((a) => a.status === 'pending' || a.status === 'paid_pending_review').length,
    paidCount: (state) => state.applications.filter((a) => a.paymentStatus === 'paid').length,
    approvedCount: (state) => state.applications.filter((a) => a.status === 'approved').length,
    rejectedCount: (state) => state.applications.filter((a) => a.status === 'rejected').length,
    totalFeeRevenue: (state) => state.applications.reduce((sum, a) => sum + a.amountPaid, 0),
  },

  actions: {
    async fetchApplicationsFromBackend() {
      this.isLoading = true
      this.error = null
      try {
        const apps: ComedianApplication[] = []
        let page = 1
        for (;;) {
          const { data } = await http.get('/applications/', {
            params: { page, page_size: 100 },
          })
          const results = Array.isArray(data) ? data : data?.results || []
          apps.push(...results.map(normalizeBackendApplication))
          if (!data?.next || !results.length) break
          page += 1
        }
        this.applications = apps
      } catch (e: any) {
        this.error = e?.message || 'Failed to load applications'
        console.warn('Failed to fetch applications from backend', e)
      } finally {
        this.isLoading = false
      }
    },

    /** Aggregated dashboard metrics (totals, per-university, per-category, trend). */
    async fetchStats() {
      try {
        const { data } = await http.get<ApplicationStats>('/applications/stats/')
        this.stats = data
      } catch (e) {
        console.warn('Failed to fetch application stats', e)
      }
    },

    /** Regions (from university locations) that have applications — for the
     * audition export's region picker. */
    async fetchApplicationRegions(): Promise<{ region: string; count: number }[]> {
      const { data } = await http.get('/applications/regions/')
      return Array.isArray(data) ? data : []
    },

    /** Download a filtered applications report (PDF or Excel) generated by the backend. */
    async exportApplications(params: {
      format: 'pdf' | 'xlsx'
      status?: string
      batch?: string
      university?: string
      region?: string
      group?: string
      search?: string
    }): Promise<Blob> {
      const { data } = await http.get('/applications/export/', {
        params: {
          file_format: params.format,
          ...(params.status && params.status !== 'all' ? { status: params.status } : {}),
          ...(params.batch && params.batch !== 'all' ? { batch: params.batch } : {}),
          ...(params.university && params.university !== 'all' ? { university: params.university } : {}),
          ...(params.region && params.region !== 'all' ? { region: params.region } : {}),
          ...(params.group ? { group: params.group } : {}),
          ...(params.search ? { search: params.search } : {}),
        },
        responseType: 'blob',
        timeout: 60000,
      })
      return data as Blob
    },

    /** Download the backend-generated universities share report (PNG, PDF or Excel). */
    async downloadUniversitiesReport(format: 'png' | 'pdf' | 'xlsx'): Promise<Blob> {
      const { data } = await http.get('/applications/universities-report/', {
        params: { file_format: format },
        responseType: 'blob',
        timeout: 60000,
      })
      return data as Blob
    },

    /** Download the backend-generated shareable dashboard report (PDF). */
    async downloadDashboardReport(): Promise<Blob> {
      const { data } = await http.get('/applications/dashboard-report/', {
        responseType: 'blob',
        timeout: 90000,
      })
      return data as Blob
    },

    /** Public privacy-safe lookup for applications that can be resumed or accessed. */
    async lookupApplications(search: string): Promise<ApplicationLookup[]> {
      const { data } = await publicHttp.get('/applications/lookup/', { params: { search } })
      return Array.isArray(data) ? data.map(normalizeApplicationLookup) : []
    },

    /** Backward-compatible name for the registration lookup. */
    async lookupUnpaidApplications(search: string): Promise<ApplicationLookup[]> {
      return this.lookupApplications(search)
    },

    /** Minimal public details needed to resume an application checkout. */
    async fetchApplicationCheckoutDetails(applicationId: string): Promise<ApplicationCheckoutDetails> {
      const { data } = await publicHttp.get(`/applications/${applicationId}/checkout/`)
      return normalizeApplicationCheckoutDetails(data)
    },

    /** Email a private sign-in link for an already-paid application. */
    async requestProgressAccess(applicationId: string): Promise<{ detail: string }> {
      const { data } = await publicHttp.post('/applications/progress-access/', { application_id: applicationId })
      return data
    },

    /** Exchange the emailed private token for a normal JWT session. */
    async verifyProgressAccess(token: string): Promise<AuthSession> {
      const { data } = await publicHttp.post('/applications/progress-access/verify/', { token })
      return data
    },

    async createApplication(payload: {
      firstName: string
      lastName: string
      username: string
      email?: string
      university: string
      entertainmentType?: string
      phone: string
      bio?: string
    }): Promise<ApplicationCreateResult> {
      // Public endpoint — sent without the session token so the backend
      // doesn't bind the application to a logged-in account.
      const { data } = await publicHttp.post('/applications/', {
        first_name: payload.firstName.trim(),
        last_name: payload.lastName.trim(),
        ...(payload.username.trim() ? { username: payload.username.trim().replace(/^@/, '') } : {}),
        ...(payload.email?.trim() ? { email: payload.email.trim() } : {}),
        university: payload.university,
        ...(payload.entertainmentType ? { entertainment_type: payload.entertainmentType } : {}),
        phone: payload.phone.trim(),
        phone_number: payload.phone.trim(),
        bio: payload.bio || '',
      })
      const newApp = normalizeBackendApplication(data)
      const existingIndex = this.applications.findIndex((a) => a.id === newApp.id)
      if (existingIndex !== -1) this.applications[existingIndex] = newApp
      else this.applications.unshift(newApp)
      return {
        app: newApp,
        // Present only when a brand-new account was created server-side.
        credentials: data.credentials as ApplicationCreateResult['credentials'],
        session: data.auth as AuthSession | undefined,
      }
    },

    /** Ask the backend to push a mobile-money prompt to the payer's phone. */
    async initiatePayment(
      id: string,
      mobileNumber: string,
      { force = false }: { force?: boolean } = {},
    ): Promise<{ payment_id: string; status: string; already_initiated?: boolean }> {
      const { data } = await http.post('/payments/initiate/', {
        purpose: 'application_fee',
        reference_id: id,
        mobile_number: mobileNumber,
        ...(force ? { force: true } : {}),
      })
      return data
    },

    /** Single payment-state read by Pay-IT payment_id (cs_...). */
    async fetchPaymentStatus(paymentId: string): Promise<{
      confirmed: boolean
      payment_status: string
      payment_reference: string
      status: string
      purpose?: string
      application_id?: string
    } | null> {
      try {
        const { data } = await http.get(`/payments/${paymentId}/status/`)
        if (isTerminalPayment(data)) removePendingPayment(paymentId)
        if (data?.purpose === 'application_fee' && (data.confirmed || data.payment_status === 'paid')) {
          try {
            localStorage.removeItem('pending_application_id')
            sessionStorage.removeItem('pending_application_id')
          } catch {
            /* ignore storage access error */
          }
        }
        return data
      } catch {
        return null
      }
    },

    /** Poll until the Pay-IT webhook confirms the payment (or timeout). */
    async waitForPaymentConfirmation(
      paymentId: string,
      { intervalMs = 2500, timeoutMs = 60_000 }: { intervalMs?: number; timeoutMs?: number } = {},
    ): Promise<boolean> {
      const deadline = Date.now() + timeoutMs
      while (Date.now() < deadline) {
        const s = await this.fetchPaymentStatus(paymentId)
        if (s?.confirmed || s?.payment_status === 'paid') return true
        await new Promise((resolve) => setTimeout(resolve, intervalMs))
      }
      return false
    },

    /** Public config — is the application window open? */
    async fetchConfig(): Promise<boolean> {
      if (!configFetchPromise) {
        configFetchPromise = http
          .get('/application-config/')
          .then(({ data }) => {
            this.applicationsOpen = !!data?.applications_open
            this.cycleStatus = data?.cycle_status || (this.applicationsOpen ? 'open' : 'closed')
            this.voteFee = data?.vote_fee ?? this.voteFee
            this.applicationFee = data?.application_fee ?? this.applicationFee
            this.paymentGateway = data?.payment_gateway === 'snippe' ? 'snippe' : 'payit'
            const c = data?.celebration || {}
            this.celebration = {
              active: !!c.active,
              emoji: c.emoji || '',
              title: c.title || '',
              titleSw: c.title_sw || '',
              message: c.message || '',
              messageSw: c.message_sw || '',
            }
            this.configLoaded = true
          })
          .catch(() => {
            // Default to open if the config endpoint is unreachable.
          })
          .finally(() => {
            configFetchPromise = null
          })
      }
      await configFetchPromise
      return this.applicationsOpen
    },

    /** Admin: open/close the application window (legacy — maps onto the
     * cycle status; prefer updateConfig({ cycle_status }). */
    async setApplicationsOpen(open: boolean): Promise<void> {
      const { data } = await http.patch('/application-config/', {
        cycle_status: open ? 'open' : 'closed',
      })
      this.applicationsOpen = !!data?.applications_open
      this.cycleStatus = data?.cycle_status || (this.applicationsOpen ? 'open' : 'closed')
    },

    /** Admin: set the price of one public vote (TZS). */
    async setVoteFee(fee: number): Promise<void> {
      const { data } = await http.patch('/application-config/', { vote_fee: fee })
      this.voteFee = data?.vote_fee ?? this.voteFee
    },

    /** Admin: set the application fee (TZS). */
    async setApplicationFee(fee: number): Promise<void> {
      const { data } = await http.patch('/application-config/', { application_fee: fee })
      this.applicationFee = data?.application_fee ?? this.applicationFee
    },

    /** Admin: patch any config fields (fees, window, celebration_*). */
    async updateConfig(payload: Record<string, unknown>): Promise<void> {
      const { data } = await http.patch('/application-config/', payload)
      this.applicationsOpen = !!data?.applications_open
      this.cycleStatus = data?.cycle_status || (this.applicationsOpen ? 'open' : 'closed')
      this.voteFee = data?.vote_fee ?? this.voteFee
      this.applicationFee = data?.application_fee ?? this.applicationFee
      const c = data?.celebration || {}
      this.celebration = {
        active: !!c.active,
        emoji: c.emoji || '',
        title: c.title || '',
        titleSw: c.title_sw || '',
        message: c.message || '',
        messageSw: c.message_sw || '',
      }
    },

    /** Admin: move an application through audition levels 1-4. */
    async setAuditionLevel(id: string, level: number): Promise<void> {
      const { data } = await http.post(`/applications/${id}/set-level/`, { level })
      const updated = normalizeBackendApplication(data)
      const idx = this.applications.findIndex((a) => a.id === id)
      if (idx !== -1) {
        this.applications[idx] = updated
      }
    },

    /** Admin: override an application's audition season (e.g. '2026-2027'). */
    async setAuditionYear(id: string, year: string): Promise<void> {
      const { data } = await http.patch(`/applications/${id}/`, { audition_year: year })
      const updated = normalizeBackendApplication(data)
      const idx = this.applications.findIndex((a) => a.id === id)
      if (idx !== -1) {
        this.applications[idx] = updated
      }
    },

    /** Admin: set one audition level on many applications at once.
     * Returns { skipped } — ids not updated because they aren't approved. */
    async bulkSetAuditionLevel(ids: string[], level: number): Promise<{ skipped: string[] }> {
      const { data } = await http.post('/applications/bulk-set-level/', { ids, level })
      const updated: ComedianApplication[] = (data?.updated || []).map(normalizeBackendApplication)
      for (const upd of updated) {
        const idx = this.applications.findIndex((a) => a.id === upd.id)
        if (idx !== -1) {
          this.applications[idx] = upd
        }
      }
      return { skipped: data?.skipped || [] }
    },

    /** Public vote list — applicants in open voting batches. */
    async fetchVoteList(): Promise<void> {
      const { data } = await http.get('/applications/vote-list/')
      this.applicationsOpen = !!data?.applications_open
      this.voteFee = data?.vote_fee ?? this.voteFee
      const normalizeVoteApplicant = (a: any): VoteListApplicant => ({
        id: String(a.id),
        name: a.name || '',
        username: a.username || '',
        university: a.university || '',
        universityCode: a.university_code || '',
        universityBadge: a.university_badge || '',
        entertainmentType: a.entertainment_type || '',
        auditionLevel: a.audition_level ?? 2,
        votes: a.votes ?? 0,
        batchId: a.batch_id ?? null,
        batchTitle: a.batch_title ?? null,
      })
      this.voteList = (data?.applicants || []).map(normalizeVoteApplicant)
      this.voteBatches = (data?.batches || []).map((batch: any) => ({
        id: batch.id,
        title: batch.title,
        level: batch.level,
        applicants: (batch.applicants || []).map(normalizeVoteApplicant),
      }))
    },

    /** Buy votes: pushes a Pay-IT mobile-money prompt for quantity x package,
     * or for a custom vote count priced at the configured per-vote fee when
     * packageId is empty and `votes` is given. Votes are only added once the
     * webhook confirms the payment. */
    async buyVotes(
      id: string,
      packageId: string,
      quantity: number,
      amount: number,
      mobileNumber: string,
      votes?: number,
    ): Promise<{ vote_id: number; payment_id: string; amount: number; votes_count: number }> {
      const { data } = await http.post('/payments/initiate/', {
        purpose: 'comedian_vote',
        reference_id: id,
        package_id: packageId || undefined,
        quantity,
        votes: votes || undefined,
        amount,
        mobile_number: mobileNumber,
        voter_key: getVoterKey(),
      })
      return data
    },

    /** Single read of a vote purchase's payment state, by Pay-IT payment_id. */
    async fetchVoteStatus(paymentId: string): Promise<{
      confirmed: boolean
      payment_status: string
      votes_count: number
      applicant_votes: number
    } | null> {
      try {
        const { data } = await http.get(`/payments/${paymentId}/status/`)
        if (isTerminalPayment(data)) removePendingPayment(paymentId)
        return data
      } catch {
        return null
      }
    },

    async approveApplication(id: string): Promise<boolean> {
      const { data } = await http.post(`/applications/${id}/approve/`)
      const updated = normalizeBackendApplication(data)
      const idx = this.applications.findIndex((a) => a.id === id)
      if (idx !== -1) {
        this.applications[idx] = updated
      }
      return true
    },

    async rejectApplication(id: string, reason = 'Application requirements not met'): Promise<boolean> {
      await http.post(`/applications/${id}/reject/`, { reason })

      const app = this.applications.find((a) => a.id === id)
      if (app) {
        app.status = 'rejected'
        app.rejectedReason = reason
      }
      return true
    },

    /** Authenticated applicant finishing their details from the profile —
     * the session binds the application to their account (no creds flow). */
    async createMyApplication(payload: {
      university: string
      entertainmentType?: string
      phone: string
      bio?: string
    }): Promise<ComedianApplication> {
      const { data } = await http.post('/applications/', {
        university: payload.university,
        ...(payload.entertainmentType ? { entertainment_type: payload.entertainmentType } : {}),
        phone: payload.phone.trim(),
        phone_number: payload.phone.trim(),
        bio: payload.bio || '',
      })
      const newApp = normalizeBackendApplication(data)
      const existingIndex = this.applications.findIndex((a) => a.id === newApp.id)
      if (existingIndex !== -1) this.applications[existingIndex] = newApp
      else this.applications.unshift(newApp)
      this.myApplication = newApp
      return newApp
    },

    async fetchMyApplication() {
      try {
        const { data } = await http.get('/applications/my/')
        this.myApplication = normalizeBackendApplication(data)
      } catch (e: any) {
        if (e?.response?.status !== 404) throw e
        this.myApplication = null
      } finally {
        this.myApplicationLoaded = true
      }
    },

    async sendCredentials(id: string): Promise<any | null> {
      const { data } = await http.post(`/applications/${id}/send_credentials/`)
      if (data?.application) {
        const updated = normalizeBackendApplication(data.application)
        const idx = this.applications.findIndex((a) => a.id === id)
        if (idx !== -1) {
          this.applications[idx] = updated
        }
      }
      return data
    },

    async deleteApplication(id: string): Promise<boolean> {
      await http.delete(`/applications/${id}/`)
      const idx = this.applications.findIndex((a) => a.id === id)
      if (idx === -1) return false
      this.applications.splice(idx, 1)
      return true
    },

    async resetToDefault() {
      await this.fetchApplicationsFromBackend()
    },
  },
})
