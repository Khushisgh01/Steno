import {
  STORAGE_KEYS,
  generateId,
  readJson,
  removeKey,
  writeJson,
} from '@/models/storage'
import { DEFAULT_LAYOUT } from '@/models/docUtils'
import { normalizeEmail } from '@/models/validation'

/**
 * Simulated frontend-only authentication service.
 * Replace these methods with real backend API calls when connecting a server.
 *
 * Security notice:
 * - This mock does NOT provide real security or server-side access control.
 * - Raw passwords are never stored in localStorage or sessionStorage.
 * - Browser storage only simulates user accounts for frontend workflow testing.
 */

const DEMO_USER_EMAIL = 'demo@steno.app'
const SIMULATED_DELAY_MS = 280

function delay(ms = SIMULATED_DELAY_MS) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function getDefaultPreferences() {
  return {
    defaultLayout: DEFAULT_LAYOUT,
    transcriptionLanguage: 'en-US',
  }
}

function sanitizeUser(record) {
  if (!record) return null
  return {
    id: record.id,
    fullName: record.fullName,
    displayName: record.displayName || record.fullName,
    email: record.email,
    provider: record.provider || 'email',
    avatarUrl: record.avatarUrl || '',
    createdAt: record.createdAt,
    updatedAt: record.updatedAt || record.createdAt,
    preferences: {
      ...getDefaultPreferences(),
      ...(record.preferences || {}),
    },
    isSimulated: true,
  }
}

/**
 * Produces a non-plaintext digest for mock login comparison.
 * This is NOT password hashing for production security — real authentication
 * must perform Argon2/bcrypt verification on a backend server.
 */
async function createMockVerifier(secret, salt) {
  const input = `${salt}::${secret}::steno-mock-v1`
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
    const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  }
  let hash = 2166136261
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return `fb_${(hash >>> 0).toString(16).padStart(8, '0')}`
}

function readUsers() {
  const users = readJson(window.localStorage, STORAGE_KEYS.users, [])
  return Array.isArray(users) ? users : []
}

function saveUsers(users) {
  return writeJson(window.localStorage, STORAGE_KEYS.users, users)
}

function readSessionRecord() {
  const localSession = readJson(window.localStorage, STORAGE_KEYS.session, null)
  if (localSession?.userId) return { session: localSession, storage: window.localStorage }
  const tabSession = readJson(window.sessionStorage, STORAGE_KEYS.session, null)
  if (tabSession?.userId) return { session: tabSession, storage: window.sessionStorage }
  return null
}

function writeSessionRecord(userId, remember) {
  removeKey(window.localStorage, STORAGE_KEYS.session)
  removeKey(window.sessionStorage, STORAGE_KEYS.session)
  const target = remember ? window.localStorage : window.sessionStorage
  return writeJson(target, STORAGE_KEYS.session, {
    userId,
    remember: Boolean(remember),
    token: generateId('mock_sess'),
    createdAt: new Date().toISOString(),
  })
}

function clearSessionRecord() {
  removeKey(window.localStorage, STORAGE_KEYS.session)
  removeKey(window.sessionStorage, STORAGE_KEYS.session)
}

function readResetTokens() {
  const tokens = readJson(window.localStorage, STORAGE_KEYS.resetTokens, [])
  return Array.isArray(tokens) ? tokens : []
}

function saveResetTokens(tokens) {
  return writeJson(window.localStorage, STORAGE_KEYS.resetTokens, tokens)
}

export async function ensureDemoUser() {
  const users = readUsers()
  const existing = users.find((u) => normalizeEmail(u.email) === DEMO_USER_EMAIL)
  if (existing) return existing
  const salt = generateId('salt')
  const mockVerifier = await createMockVerifier('Demo1234', salt)
  const now = new Date().toISOString()
  const demoRecord = {
    id: 'usr_demo_steno',
    fullName: 'Alex Morgan',
    displayName: 'Alex',
    email: DEMO_USER_EMAIL,
    salt,
    mockVerifier,
    createdAt: now,
    updatedAt: now,
    preferences: getDefaultPreferences(),
  }
  saveUsers([demoRecord, ...users])
  return demoRecord
}

const PROVIDER_PROFILES = {
  google: {
    id: 'usr_demo_google',
    fullName: 'Alex Morgan',
    displayName: 'Alex',
    email: 'alex.morgan@gmail.com',
  },
  github: {
    id: 'usr_demo_github',
    fullName: 'Alex Morgan',
    displayName: 'alex-dev',
    email: 'alex@users.noreply.github.com',
  },
  linkedin: {
    id: 'usr_demo_linkedin',
    fullName: 'Alex Morgan',
    displayName: 'Alex Morgan',
    email: 'alex.morgan@linkedin-demo.steno.app',
  },
}

export const authService = {
  demoHint: {
    email: DEMO_USER_EMAIL,
  },

  async getCurrentSession() {
    await ensureDemoUser()
    const found = readSessionRecord()
    if (!found) return null
    const users = readUsers()
    const user = users.find((u) => u.id === found.session.userId)
    if (!user) {
      clearSessionRecord()
      return null
    }
    return {
      user: sanitizeUser(user),
      remember: Boolean(found.session.remember),
    }
  },

  async register({ fullName, email, password, remember = true }) {
    await delay()
    await ensureDemoUser()
    const normalized = normalizeEmail(email)
    const users = readUsers()
    if (users.some((u) => normalizeEmail(u.email) === normalized)) {
      return {
        ok: false,
        error: 'An account with this email already exists. Try signing in instead.',
      }
    }
    const salt = generateId('salt')
    const mockVerifier = await createMockVerifier(password, salt)
    const now = new Date().toISOString()
    const trimmedName = fullName.trim()
    const record = {
      id: generateId('usr'),
      fullName: trimmedName,
      displayName: trimmedName.split(/\s+/)[0] || trimmedName,
      email: normalized,
      salt,
      mockVerifier,
      createdAt: now,
      updatedAt: now,
      preferences: getDefaultPreferences(),
    }
    const saved = saveUsers([...users, record])
    if (!saved.ok) {
      return { ok: false, error: saved.error }
    }
    const sessionSaved = writeSessionRecord(record.id, remember)
    if (!sessionSaved.ok) {
      return { ok: false, error: sessionSaved.error }
    }
    return { ok: true, user: sanitizeUser(record) }
  },

  async login({ email, password, remember = true }) {
    await delay()
    await ensureDemoUser()
    const normalized = normalizeEmail(email)
    const users = readUsers()
    const record = users.find((u) => normalizeEmail(u.email) === normalized)
    if (!record) {
      return {
        ok: false,
        error: 'No account found with that email address.',
      }
    }
    const candidate = await createMockVerifier(password, record.salt)
    if (candidate !== record.mockVerifier) {
      return {
        ok: false,
        error: 'Incorrect password. Please try again.',
      }
    }
    const sessionSaved = writeSessionRecord(record.id, remember)
    if (!sessionSaved.ok) {
      return { ok: false, error: sessionSaved.error }
    }
    return { ok: true, user: sanitizeUser(record) }
  },

  async loginWithProvider(provider, { remember = true } = {}) {
    await delay()
    await ensureDemoUser()
    const profile = PROVIDER_PROFILES[provider]
    if (!profile) {
      return { ok: false, error: 'Unsupported sign-in provider.' }
    }
    const users = readUsers()
    let record = users.find((u) => u.id === profile.id)
    if (!record) {
      const now = new Date().toISOString()
      record = {
        id: profile.id,
        fullName: profile.fullName,
        displayName: profile.displayName,
        email: profile.email,
        provider,
        salt: null,
        mockVerifier: null,
        createdAt: now,
        updatedAt: now,
        preferences: getDefaultPreferences(),
      }
      const saved = saveUsers([...users, record])
      if (!saved.ok) return { ok: false, error: saved.error }
    }
    const sessionSaved = writeSessionRecord(record.id, remember)
    if (!sessionSaved.ok) {
      return { ok: false, error: sessionSaved.error }
    }
    return { ok: true, user: sanitizeUser(record) }
  },

  async logout() {
    clearSessionRecord()
    return { ok: true }
  },

  async requestPasswordReset(email) {
    await delay()
    await ensureDemoUser()
    const normalized = normalizeEmail(email)
    const users = readUsers()
    const record = users.find((u) => normalizeEmail(u.email) === normalized)
    const token = generateId('reset')
    if (record) {
      const expiresAt = Date.now() + 30 * 60 * 1000
      const tokens = readResetTokens().filter((t) => t.userId !== record.id && t.expiresAt > Date.now())
      tokens.push({ token, userId: record.id, email: record.email, expiresAt })
      saveResetTokens(tokens)
    }
    return {
      ok: true,
      simulatedToken: record ? token : null,
      email: normalized,
    }
  },

  async resetPassword({ token, email, newPassword }) {
    await delay()
    await ensureDemoUser()
    const users = readUsers()
    const tokens = readResetTokens().filter((t) => t.expiresAt > Date.now())
    let targetIndex = -1

    if (token) {
      const tokenEntry = tokens.find((t) => t.token === token)
      if (!tokenEntry) {
        return {
          ok: false,
          error: 'This simulated reset link is invalid or has expired. Request a new one.',
        }
      }
      targetIndex = users.findIndex((u) => u.id === tokenEntry.userId)
      saveResetTokens(tokens.filter((t) => t.token !== token))
    } else if (email) {
      const normalized = normalizeEmail(email)
      targetIndex = users.findIndex((u) => normalizeEmail(u.email) === normalized)
    }

    if (targetIndex === -1) {
      return {
        ok: false,
        error: 'Unable to find a matching mock account for this password reset.',
      }
    }

    const salt = generateId('salt')
    const mockVerifier = await createMockVerifier(newPassword, salt)
    users[targetIndex] = {
      ...users[targetIndex],
      salt,
      mockVerifier,
      updatedAt: new Date().toISOString(),
    }
    const saved = saveUsers(users)
    if (!saved.ok) {
      return { ok: false, error: saved.error }
    }
    return { ok: true }
  },

  async updateProfile(userId, updates) {
    await delay(180)
    const users = readUsers()
    const idx = users.findIndex((u) => u.id === userId)
    if (idx === -1) return { ok: false, error: 'Account not found.' }
    users[idx] = {
      ...users[idx],
      fullName: updates.fullName !== undefined ? updates.fullName.trim() : users[idx].fullName,
      displayName:
        updates.displayName !== undefined ? updates.displayName.trim() : users[idx].displayName,
      updatedAt: new Date().toISOString(),
    }
    const saved = saveUsers(users)
    if (!saved.ok) return { ok: false, error: saved.error }
    return { ok: true, user: sanitizeUser(users[idx]) }
  },

  async updatePreferences(userId, preferenceUpdates) {
    const users = readUsers()
    const idx = users.findIndex((u) => u.id === userId)
    if (idx === -1) return { ok: false, error: 'Account not found.' }
    users[idx] = {
      ...users[idx],
      preferences: {
        ...getDefaultPreferences(),
        ...(users[idx].preferences || {}),
        ...preferenceUpdates,
      },
      updatedAt: new Date().toISOString(),
    }
    const saved = saveUsers(users)
    if (!saved.ok) return { ok: false, error: saved.error }
    return { ok: true, user: sanitizeUser(users[idx]) }
  },

  async changeEmail(userId, newEmail) {
    await delay(200)
    const normalized = normalizeEmail(newEmail)
    const users = readUsers()
    const idx = users.findIndex((u) => u.id === userId)
    if (idx === -1) return { ok: false, error: 'Account not found.' }
    if (users.some((u, i) => i !== idx && normalizeEmail(u.email) === normalized)) {
      return { ok: false, error: 'That email address is already in use by another mock account.' }
    }
    users[idx] = {
      ...users[idx],
      email: normalized,
      updatedAt: new Date().toISOString(),
    }
    const saved = saveUsers(users)
    if (!saved.ok) return { ok: false, error: saved.error }
    return { ok: true, user: sanitizeUser(users[idx]) }
  },

  async changePassword(userId, currentPassword, newPassword) {
    await delay(220)
    const users = readUsers()
    const idx = users.findIndex((u) => u.id === userId)
    if (idx === -1) return { ok: false, error: 'Account not found.' }
    const currentVerifier = await createMockVerifier(currentPassword, users[idx].salt)
    if (currentVerifier !== users[idx].mockVerifier) {
      return { ok: false, error: 'Current password is incorrect.' }
    }
    const salt = generateId('salt')
    const mockVerifier = await createMockVerifier(newPassword, salt)
    users[idx] = {
      ...users[idx],
      salt,
      mockVerifier,
      updatedAt: new Date().toISOString(),
    }
    const saved = saveUsers(users)
    if (!saved.ok) return { ok: false, error: saved.error }
    return { ok: true }
  },

  async deleteAccount(userId) {
    await delay(220)
    const users = readUsers()
    const nextUsers = users.filter((u) => u.id !== userId)
    const saved = saveUsers(nextUsers)
    if (!saved.ok) return { ok: false, error: saved.error }
    removeKey(window.localStorage, `${STORAGE_KEYS.draftsPrefix}${userId}`)
    clearSessionRecord()
    return { ok: true }
  },
}
