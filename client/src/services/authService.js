import {
  apiClient,
  clearAuthToken,
  getAuthToken,
  isRememberedSession,
  setAuthToken,
} from '@/services/apiClient'
import { STORAGE_KEYS, removeKey } from '@/models/storage'

/**
 * Frontend authentication service connected to the Steno Node.js/Express REST API.
 */
const DEMO_USER_EMAIL = 'demo@steno.app'

export const authService = {
  demoHint: {
    email: DEMO_USER_EMAIL,
  },

  async getCurrentSession() {
    const token = getAuthToken()
    if (!token) return null
    try {
      const res = await apiClient.get('/auth/me')
      if (!res.data?.user) {
        clearAuthToken()
        return null
      }
      return {
        user: res.data.user,
        remember: isRememberedSession(),
      }
    } catch {
      clearAuthToken()
      return null
    }
  },

  async register({ fullName, displayName, email, password, remember = true }) {
    try {
      const res = await apiClient.post(
        '/auth/register',
        { fullName, displayName, email, password },
        { auth: false },
      )
      setAuthToken(res.data?.token, remember)
      return { ok: true, user: res.data.user }
    } catch (err) {
      return { ok: false, error: err.message }
    }
  },

  async login({ email, password, remember = true }) {
    try {
      const res = await apiClient.post('/auth/login', { email, password }, { auth: false })
      setAuthToken(res.data?.token, remember)
      return { ok: true, user: res.data.user }
    } catch (err) {
      return { ok: false, error: err.message }
    }
  },

  async loginWithProvider(_provider) {
    return {
      ok: false,
      error: 'Social sign-in is not yet enabled on the backend API.',
    }
  },

  async logout() {
    try {
      await apiClient.post('/auth/logout')
    } catch {
      // Clear local token even if server logout request fails.
    } finally {
      clearAuthToken()
    }
    return { ok: true }
  },

  async requestPasswordReset(email) {
    try {
      const res = await apiClient.post('/auth/forgot-password', { email }, { auth: false })
      return {
        ok: true,
        simulatedToken: res.data?.resetToken || null,
        email,
        message: res.data?.message || '',
      }
    } catch (err) {
      return { ok: false, error: err.message }
    }
  },

  async resetPassword({ token, newPassword }) {
    try {
      const res = await apiClient.post(
        '/auth/reset-password',
        { token, newPassword },
        { auth: false },
      )
      return { ok: true, user: res.data?.user }
    } catch (err) {
      return { ok: false, error: err.message }
    }
  },

  async updateProfile(_userId, updates) {
    try {
      const res = await apiClient.patch('/auth/me', updates)
      return { ok: true, user: res.data.user }
    } catch (err) {
      return { ok: false, error: err.message }
    }
  },

  async updatePreferences(_userId, preferenceUpdates) {
    try {
      const res = await apiClient.patch('/auth/me', { preferences: preferenceUpdates })
      return { ok: true, user: res.data.user }
    } catch (err) {
      return { ok: false, error: err.message }
    }
  },

  async changeEmail(_userId, newEmail) {
    try {
      const res = await apiClient.post('/auth/change-email', { newEmail })
      return { ok: true, user: res.data.user }
    } catch (err) {
      return { ok: false, error: err.message }
    }
  },

  async changePassword(_userId, currentPassword, newPassword) {
    try {
      await apiClient.post('/auth/change-password', { currentPassword, newPassword })
      return { ok: true }
    } catch (err) {
      return { ok: false, error: err.message }
    }
  },

  async deleteAccount(userId) {
    try {
      await apiClient.delete('/auth/me')
      removeKey(window.localStorage, `${STORAGE_KEYS.draftsPrefix}${userId}`)
      clearAuthToken()
      return { ok: true }
    } catch (err) {
      return { ok: false, error: err.message }
    }
  },
}
