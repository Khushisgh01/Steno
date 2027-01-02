import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { SESSION_EXPIRED_EVENT } from '@/services/apiClient'
import { authService } from '@/services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [rememberSession, setRememberSession] = useState(true)
  const beforeLogoutCallbacks = useRef(new Set())

  useEffect(() => {
    let active = true
    authService
      .getCurrentSession()
      .then((session) => {
        if (!active) return
        if (session?.user) {
          setUser(session.user)
          setRememberSession(session.remember)
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    function handleSessionExpired() {
      setUser(null)
    }
    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired)
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired)
  }, [])

  const registerBeforeLogout = useCallback((fn) => {
    beforeLogoutCallbacks.current.add(fn)
    return () => beforeLogoutCallbacks.current.delete(fn)
  }, [])

  const login = useCallback(async ({ email, password, remember = true }) => {
    const result = await authService.login({ email, password, remember })
    if (result.ok) {
      setUser(result.user)
      setRememberSession(Boolean(remember))
    }
    return result
  }, [])

  const loginWithProvider = useCallback(async (provider, { remember = true } = {}) => {
    const result = await authService.loginWithProvider(provider, { remember })
    if (result.ok) {
      setUser(result.user)
      setRememberSession(Boolean(remember))
    }
    return result
  }, [])

  const register = useCallback(async ({ fullName, email, password, remember = true }) => {
    const result = await authService.register({ fullName, email, password, remember })
    if (result.ok) {
      setUser(result.user)
      setRememberSession(Boolean(remember))
    }
    return result
  }, [])

  const logout = useCallback(async () => {
    for (const cb of beforeLogoutCallbacks.current) {
      try {
        cb()
      } catch {
        // Ignore cleanup callback errors so logout still completes.
      }
    }
    await authService.logout()
    setUser(null)
  }, [])

  const updateProfile = useCallback(
    async (updates) => {
      if (!user) return { ok: false, error: 'You must be signed in.' }
      const result = await authService.updateProfile(user.id, updates)
      if (result.ok) setUser(result.user)
      return result
    },
    [user],
  )

  const updatePreferences = useCallback(
    async (preferenceUpdates) => {
      if (!user) return { ok: false, error: 'You must be signed in.' }
      const result = await authService.updatePreferences(user.id, preferenceUpdates)
      if (result.ok) setUser(result.user)
      return result
    },
    [user],
  )

  const changeEmail = useCallback(
    async (newEmail) => {
      if (!user) return { ok: false, error: 'You must be signed in.' }
      const result = await authService.changeEmail(user.id, newEmail)
      if (result.ok) setUser(result.user)
      return result
    },
    [user],
  )

  const changePassword = useCallback(
    async (currentPassword, newPassword) => {
      if (!user) return { ok: false, error: 'You must be signed in.' }
      return authService.changePassword(user.id, currentPassword, newPassword)
    },
    [user],
  )

  const deleteAccount = useCallback(async () => {
    if (!user) return { ok: false, error: 'You must be signed in.' }
    const result = await authService.deleteAccount(user.id)
    if (result.ok) setUser(null)
    return result
  }, [user])

  const requestPasswordReset = useCallback(async (email) => {
    return authService.requestPasswordReset(email)
  }, [])

  const resetPassword = useCallback(async (payload) => {
    return authService.resetPassword(payload)
  }, [])

  const verifyEmail = useCallback(async (token) => {
    const result = await authService.verifyEmail(token)
    if (result.ok && result.user) setUser(result.user)
    return result
  }, [])

  const resendVerification = useCallback(async () => {
    return authService.resendVerification()
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      rememberSession,
      login,
      loginWithProvider,
      register,
      logout,
      updateProfile,
      updatePreferences,
      changeEmail,
      changePassword,
      deleteAccount,
      requestPasswordReset,
      resetPassword,
      verifyEmail,
      resendVerification,
      registerBeforeLogout,
    }),
    [
      user,
      isLoading,
      rememberSession,
      login,
      loginWithProvider,
      register,
      logout,
      updateProfile,
      updatePreferences,
      changeEmail,
      changePassword,
      deleteAccount,
      requestPasswordReset,
      resetPassword,
      verifyEmail,
      resendVerification,
      registerBeforeLogout,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
