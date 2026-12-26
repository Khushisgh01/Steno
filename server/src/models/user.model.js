import crypto from 'node:crypto'
import { env } from '../config/env.js'

export const DEMO_USER_ID = 'user_demo'

const DEFAULT_PREFERENCES = {
  defaultLayout: 'Plain paper',
  defaultFont: 'courier',
  transcriptionLanguage: 'en-US',
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex')
  return `${salt}:${derived}`
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false
  const [salt, keyHex] = storedHash.split(':')
  const keyBuf = Buffer.from(keyHex, 'hex')
  const derivedBuf = crypto.scryptSync(String(password), salt, 64)
  if (keyBuf.length !== derivedBuf.length) return false
  return crypto.timingSafeEqual(keyBuf, derivedBuf)
}

export function sanitizeUser(record) {
  if (!record) return null
  return {
    id: record.id,
    fullName: record.fullName,
    displayName: record.displayName || record.fullName,
    email: record.email,
    role: record.role || 'user',
    avatarUrl: record.avatarUrl || '',
    preferences: { ...DEFAULT_PREFERENCES, ...(record.preferences || {}) },
    createdAt: record.createdAt,
    updatedAt: record.updatedAt || record.createdAt,
  }
}

// In-memory stores (replaceable with MongoDB/PostgreSQL later).
const users = new Map()
const resetTokens = new Map() // token -> { userId, email, expiresAt }

const now = new Date().toISOString()
users.set(DEMO_USER_ID, {
  id: DEMO_USER_ID,
  fullName: 'Demo Writer',
  displayName: 'Demo',
  email: 'demo@steno.app',
  passwordHash: hashPassword('password123'),
  role: 'user',
  avatarUrl: '',
  preferences: { ...DEFAULT_PREFERENCES },
  createdAt: now,
  updatedAt: now,
})

export const userModel = {
  findById(id) {
    return users.get(id) || null
  },

  findByEmail(email) {
    const normalized = String(email || '').trim().toLowerCase()
    for (const user of users.values()) {
      if (user.email === normalized) return user
    }
    return null
  },

  create({ fullName, displayName, email, password, role = 'user' }) {
    const ts = new Date().toISOString()
    const record = {
      id: `user_${crypto.randomUUID()}`,
      fullName: String(fullName || '').trim(),
      displayName: String(displayName || fullName || '').trim(),
      email: String(email || '').trim().toLowerCase(),
      passwordHash: hashPassword(password),
      role,
      avatarUrl: '',
      preferences: { ...DEFAULT_PREFERENCES },
      createdAt: ts,
      updatedAt: ts,
    }
    users.set(record.id, record)
    return record
  },

  update(id, updates = {}) {
    const existing = users.get(id)
    if (!existing) return null
    const updated = {
      ...existing,
      ...(updates.fullName !== undefined ? { fullName: String(updates.fullName).trim() } : {}),
      ...(updates.displayName !== undefined ? { displayName: String(updates.displayName).trim() } : {}),
      ...(updates.avatarUrl !== undefined ? { avatarUrl: String(updates.avatarUrl) } : {}),
      ...(updates.preferences
        ? { preferences: { ...existing.preferences, ...updates.preferences } }
        : {}),
      updatedAt: new Date().toISOString(),
    }
    users.set(id, updated)
    return updated
  },

  updateEmail(id, newEmail) {
    const existing = users.get(id)
    if (!existing) return null
    const updated = {
      ...existing,
      email: String(newEmail).trim().toLowerCase(),
      updatedAt: new Date().toISOString(),
    }
    users.set(id, updated)
    return updated
  },

  updatePassword(id, newPassword) {
    const existing = users.get(id)
    if (!existing) return null
    const updated = {
      ...existing,
      passwordHash: hashPassword(newPassword),
      updatedAt: new Date().toISOString(),
    }
    users.set(id, updated)
    return updated
  },

  remove(id) {
    return users.delete(id)
  },

  createResetToken(userId, email, ttlMs = env.resetTokenTtlMs) {
    const token = crypto.randomBytes(24).toString('hex')
    resetTokens.set(token, {
      userId,
      email: String(email).trim().toLowerCase(),
      expiresAt: Date.now() + ttlMs,
    })
    return token
  },

  consumeResetToken(token) {
    const entry = resetTokens.get(token)
    if (!entry) return null
    resetTokens.delete(token)
    if (Date.now() > entry.expiresAt) return null
    return entry
  },
}
