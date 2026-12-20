import { defineStore } from 'pinia'
import {
  authApi,
  normalizeUser,
  tokenStorage,
  type AuthSession,
  type CurrentUser,
  type LoginPayload,
  type RegisterPayload,
  type UpdateProfilePayload,
} from '../services/api'
import { clearPendingPayments } from '../lib/pending-payments'

/** Reset device-local applicant payment state (pending fee record,
 * unfinished-application id, undismissed credentials card). Called when a
 * session starts or ends so the next visitor on this device doesn't
 * inherit the previous person's payment or credentials. */
const clearDevicePaymentState = () => {
  clearPendingPayments('application_fee')
  try {
    localStorage.removeItem('pending_application_id')
    sessionStorage.removeItem('pending_application_id')
    sessionStorage.removeItem('taifa.new_credentials')
  } catch {
    /* storage unavailable */
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: tokenStorage.getUser<CurrentUser>(),
    accessToken: tokenStorage.getAccess() as string | null,
    refreshToken: tokenStorage.getRefresh() as string | null,
  }),

  getters: {
    isAuthenticated: (state) => Boolean(state.accessToken),
    isAdmin: (state) => Boolean(state.user?.is_staff),
    isComedian: (state) => Boolean(state.user?.is_comedian),
  },

  actions: {
    async login(payload: LoginPayload) {
      this.setSession(await authApi.login(payload))
    },

    async register(payload: RegisterPayload) {
      this.setSession(await authApi.register(payload))
    },

    async googleLogin(credential: string) {
      this.setSession(await authApi.googleLogin(credential))
    },

    async fetchMe() {
      try {
        this.setUser(normalizeUser(await authApi.me()))
        return this.user
      } catch (e) {
        this.logout()
        throw e
      }
    },

    async updateProfile(payload: UpdateProfilePayload | FormData) {
      this.setUser(normalizeUser(await authApi.updateMe(payload)))
    },

    setSession(session: AuthSession) {
      const user = normalizeUser(session.user)
      tokenStorage.setSession(session.access, session.refresh, user)
      this.accessToken = session.access
      this.refreshToken = session.refresh
      this.user = user
      // A signed-in applicant pays inside their profile — drop any
      // application-fee payment record + unfinished-application id left
      // behind on this device (it may belong to a different person).
      clearDevicePaymentState()
    },

    logout() {
      tokenStorage.clear()
      this.user = null
      this.accessToken = null
      this.refreshToken = null
      clearDevicePaymentState()
    },

    setUser(user: CurrentUser) {
      this.user = user
      tokenStorage.setUser(user)
    },
  },
})
