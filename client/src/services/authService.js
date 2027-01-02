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
export const authService = {

  async getCurrentSession() {
    try {
      let token = getAuthToken()
      if (!token) {
        // Try silent refresh via HttpOnly cookie when access token isn't in storage.
        const refreshRes = await apiClient.post('/auth/refresh', undefined, { auth: false })
        if (refreshRes.data?.token) {
          setAuthToken(refreshRes.data.token, true)
          return {
            user: refreshRes.data.user,
            remember: true,
          }
        }
        return null
      }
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
        { fullName, displayName, email, password, remember },
        { auth: false },
      )
      setAuthToken(res.data?.token, remember)
      return {
        ok: true,
        user: res.data.user,
        verificationToken: res.data?.verificationToken || null,
      }
    } catch (err) {
      return { ok: false, error: err.message }
    }
  },

  async login({ email, password, remember = true }) {
    try {
      const res = await apiClient.post('/auth/login', { email, password, remember }, { auth: false })
      setAuthToken(res.data?.token, remember)
      return { ok: true, user: res.data.user }
    } catch (err) {
      return { ok: false, error: err.message }
    }
  },

  async loginWithProvider(provider) {
    if (provider !== 'google') {
      return {
        ok: false,
        error: 'Only Google sign-in is enabled.',
      }
    }
    window.location.assign(`${apiClient.baseUrl}/auth/google`)
    return { ok: true, redirecting: true }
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

  async verifyEmail(token) {
    try {
      const res = await apiClient.post('/auth/verify-email', { token }, { auth: false })
      return { ok: true, user: res.data?.user }
    } catch (err) {
      return { ok: false, error: err.message }
    }
  },

  async resendVerification() {
    try {
      const res = await apiClient.post('/auth/resend-verification')
      return {
        ok: true,
        alreadyVerified: Boolean(res.data?.alreadyVerified),
        verificationToken: res.data?.verificationToken || null,
        message: res.data?.message || '',
      }
    } catch (err) {
      return { ok: false, error: err.message }
    }
  },

  async changeEmail(_userId, newEmail) {
    try {
      const res = await apiClient.post('/auth/change-email', { newEmail })
      return {
        ok: true,
        user: res.data.user,
        verificationToken: res.data?.verificationToken || null,
      }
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
