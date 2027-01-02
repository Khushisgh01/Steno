import crypto from 'node:crypto'
import { isDatabaseConfigured, query, withTransaction } from '../config/db.js'
import { env } from '../config/env.js'
import { hashPassword, userModel } from '../models/user.model.js'

const DEFAULT_PREFERENCES = {
  defaultLayout: 'Plain paper',
  defaultFont: 'courier',
  transcriptionLanguage: 'en-US',
}

function hashOpaqueToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex')
}

function rowToUser(row) {
  if (!row) return null
  return {
    id: row.user_id,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role || 'user',
    authProvider: row.auth_provider || 'email',
    googleId: row.google_id || null,
    emailVerified: Boolean(row.email_verified),
    emailVerifiedAt: row.email_verified_at || null,
    fullName: row.full_name || '',
    displayName: row.display_name || row.full_name || '',
    avatarUrl: row.avatar_url || '',
    preferences: {
      defaultLayout: row.default_layout || DEFAULT_PREFERENCES.defaultLayout,
      defaultFont: row.default_font || DEFAULT_PREFERENCES.defaultFont,
      transcriptionLanguage:
        row.transcription_language || DEFAULT_PREFERENCES.transcriptionLanguage,
    },
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

const USER_SELECT_SQL = `
  SELECT
    u.user_id,
    u.email,
    u.password_hash,
    u.role,
    u.auth_provider,
    u.google_id,
    u.email_verified,
    u.email_verified_at,
    u.created_at,
    u.updated_at,
    p.full_name,
    p.display_name,
    p.avatar_url,
    pr.default_layout,
    pr.default_font,
    pr.transcription_language
  FROM users u
  LEFT JOIN profiles p ON p.user_id = u.user_id
  LEFT JOIN preferences pr ON pr.user_id = u.user_id
`

// In-memory fallback stores for refresh tokens & verification tokens when DATABASE_URL is unset
const memoryRefreshTokens = new Map() // tokenHash -> { userId, expiresAt, revokedAt }
const memoryAuthTokens = new Map() // tokenHash -> { userId, purpose, expiresAt, usedAt }

export const userRepository = {
  mode() {
    return isDatabaseConfigured() ? 'postgresql' : 'in-memory'
  },

  async findById(userId) {
    if (!isDatabaseConfigured()) {
      return userModel.findById(userId)
    }
    const { rows } = await query(`${USER_SELECT_SQL} WHERE u.user_id = $1 LIMIT 1`, [userId])
    return rowToUser(rows[0] || null)
  },

  async findByEmail(email) {
    const normalized = String(email || '').trim().toLowerCase()
    if (!isDatabaseConfigured()) {
      return userModel.findByEmail(normalized)
    }
    const { rows } = await query(`${USER_SELECT_SQL} WHERE LOWER(u.email) = $1 LIMIT 1`, [
      normalized,
    ])
    return rowToUser(rows[0] || null)
  },

  /**
   * Creates user, profile, and default preferences atomically inside a transaction.
   */
  async create({ fullName, displayName, email, password, role = 'user' }) {
    if (!isDatabaseConfigured()) {
      return userModel.create({ fullName, displayName, email, password, role })
    }
    const normalizedEmail = String(email || '').trim().toLowerCase()
    const cleanFullName = String(fullName || '').trim()
    const cleanDisplayName = String(displayName || cleanFullName).trim()
    const passwordHash = hashPassword(password)

    const userId = await withTransaction(async (client) => {
      const { rows } = await client.query(
        `INSERT INTO users (email, password_hash, role, email_verified)
         VALUES ($1, $2, $3, false)
         RETURNING user_id`,
        [normalizedEmail, passwordHash, role],
      )
      const newUserId = rows[0].user_id

      await client.query(
        `INSERT INTO profiles (user_id, full_name, display_name, avatar_url)
         VALUES ($1, $2, $3, '')`,
        [newUserId, cleanFullName, cleanDisplayName],
      )

      await client.query(`INSERT INTO preferences (user_id) VALUES ($1)`, [newUserId])
      return newUserId
    })

    return this.findById(userId)
  },

  async updateProfileAndPreferences(userId, updates = {}) {
    if (!isDatabaseConfigured()) {
      return userModel.update(userId, updates)
    }

    await withTransaction(async (client) => {
      const profileFields = []
      const profileParams = []

      if (updates.fullName !== undefined) {
        profileParams.push(String(updates.fullName).trim())
        profileFields.push(`full_name = $${profileParams.length}`)
      }
      if (updates.displayName !== undefined) {
        profileParams.push(String(updates.displayName).trim())
        profileFields.push(`display_name = $${profileParams.length}`)
      }
      if (updates.avatarUrl !== undefined) {
        profileParams.push(String(updates.avatarUrl))
        profileFields.push(`avatar_url = $${profileParams.length}`)
      }

      if (profileFields.length > 0) {
        profileParams.push(userId)
        await client.query(
          `UPDATE profiles SET ${profileFields.join(', ')} WHERE user_id = $${profileParams.length}`,
          profileParams,
        )
      }

      const prefs = updates.preferences
      if (prefs && typeof prefs === 'object') {
        const prefFields = []
        const prefParams = []
        if (prefs.defaultLayout !== undefined) {
          prefParams.push(String(prefs.defaultLayout))
          prefFields.push(`default_layout = $${prefParams.length}`)
        }
        if (prefs.defaultFont !== undefined) {
          prefParams.push(String(prefs.defaultFont))
          prefFields.push(`default_font = $${prefParams.length}`)
        }
        if (prefs.transcriptionLanguage !== undefined) {
          prefParams.push(String(prefs.transcriptionLanguage))
          prefFields.push(`transcription_language = $${prefParams.length}`)
        }
        if (prefFields.length > 0) {
          prefParams.push(userId)
          await client.query(
            `UPDATE preferences SET ${prefFields.join(', ')} WHERE user_id = $${prefParams.length}`,
            prefParams,
          )
        }
      }
    })

    return this.findById(userId)
  },

  async updateEmail(userId, newEmail, { resetVerification = true } = {}) {
    const normalized = String(newEmail || '').trim().toLowerCase()
    if (!isDatabaseConfigured()) {
      const updated = userModel.updateEmail(userId, normalized)
      if (updated && resetVerification) {
        updated.emailVerified = false
        updated.emailVerifiedAt = null
      }
      return updated
    }

    await query(
      `UPDATE users
       SET email = $1,
           email_verified = CASE WHEN $2 THEN false ELSE email_verified END,
           email_verified_at = CASE WHEN $2 THEN null ELSE email_verified_at END
       WHERE user_id = $3`,
      [normalized, resetVerification, userId],
    )
    return this.findById(userId)
  },

  async updatePassword(userId, newPassword) {
    if (!isDatabaseConfigured()) {
      return userModel.updatePassword(userId, newPassword)
    }
    const passwordHash = hashPassword(newPassword)
    await query(`UPDATE users SET password_hash = $1 WHERE user_id = $2`, [passwordHash, userId])
    return this.findById(userId)
  },

  async markEmailVerified(userId) {
    if (!isDatabaseConfigured()) {
      const user = userModel.findById(userId)
      if (!user) return null
      user.emailVerified = true
      user.emailVerifiedAt = new Date().toISOString()
      return user
    }
    await query(
      `UPDATE users
       SET email_verified = true, email_verified_at = COALESCE(email_verified_at, now())
       WHERE user_id = $1`,
      [userId],
    )
    return this.findById(userId)
  },

  /**
   * Finds an existing user by google_id or email (linking google_id), or creates
   * a new Google-authenticated user with profile and default preferences.
   */
  async findOrCreateGoogleUser({ googleId, email, fullName, avatarUrl = '' }) {
    const normalizedEmail = String(email || '').trim().toLowerCase()
    if (!isDatabaseConfigured()) {
      const existing = userModel.findByEmail(normalizedEmail)
      if (existing) {
        existing.googleId = googleId
        existing.emailVerified = true
        existing.emailVerifiedAt = existing.emailVerifiedAt || new Date().toISOString()
        return existing
      }
      const created = userModel.create({
        fullName: fullName || normalizedEmail.split('@')[0],
        email: normalizedEmail,
        password: crypto.randomBytes(24).toString('hex'),
      })
      created.authProvider = 'google'
      created.googleId = googleId
      created.emailVerified = true
      created.emailVerifiedAt = new Date().toISOString()
      created.avatarUrl = avatarUrl
      return created
    }

    const { rows: byGoogle } = await query(`${USER_SELECT_SQL} WHERE u.google_id = $1 LIMIT 1`, [
      googleId,
    ])
    if (byGoogle[0]) {
      return rowToUser(byGoogle[0])
    }

    const existingByEmail = await this.findByEmail(normalizedEmail)
    if (existingByEmail) {
      await query(
        `UPDATE users
         SET google_id = $1,
             email_verified = true,
             email_verified_at = COALESCE(email_verified_at, now())
         WHERE user_id = $2`,
        [googleId, existingByEmail.id],
      )
      return this.findById(existingByEmail.id)
    }

    const cleanName = String(fullName || normalizedEmail.split('@')[0]).trim()
    const userId = await withTransaction(async (client) => {
      const { rows } = await client.query(
        `INSERT INTO users (email, password_hash, role, auth_provider, google_id, email_verified, email_verified_at)
         VALUES ($1, null, 'user', 'google', $2, true, now())
         RETURNING user_id`,
        [normalizedEmail, googleId],
      )
      const newUserId = rows[0].user_id
      await client.query(
        `INSERT INTO profiles (user_id, full_name, display_name, avatar_url)
         VALUES ($1, $2, $3, $4)`,
        [newUserId, cleanName, cleanName, String(avatarUrl || '').slice(0, 500)],
      )
      await client.query(`INSERT INTO preferences (user_id) VALUES ($1)`, [newUserId])
      return newUserId
    })

    return this.findById(userId)
  },

  async remove(userId) {
    if (!isDatabaseConfigured()) {
      for (const [hash, entry] of memoryRefreshTokens.entries()) {
        if (entry.userId === userId) memoryRefreshTokens.delete(hash)
      }
      return userModel.remove(userId)
    }
    // ON DELETE CASCADE removes profiles, preferences, documents, versions, and tokens.
    const { rowCount } = await query(`DELETE FROM users WHERE user_id = $1`, [userId])
    return rowCount > 0
  },

  // --------------------------------------------------------------------------
  // Refresh tokens (stored as SHA-256 hashes; supports rotation & revocation)
  // --------------------------------------------------------------------------

  async createRefreshToken(userId, ttlMs = env.refreshTokenTtlMs) {
    const rawToken = crypto.randomBytes(32).toString('hex')
    const tokenHash = hashOpaqueToken(rawToken)
    const expiresAt = new Date(Date.now() + ttlMs)

    if (!isDatabaseConfigured()) {
      memoryRefreshTokens.set(tokenHash, {
        userId,
        expiresAt: expiresAt.getTime(),
        revokedAt: null,
      })
      return rawToken
    }

    await query(
      `INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
       VALUES ($1, $2, $3)`,
      [userId, tokenHash, expiresAt.toISOString()],
    )
    return rawToken
  },

  async consumeRefreshToken(rawToken) {
    if (!rawToken) return null
    const tokenHash = hashOpaqueToken(rawToken)

    if (!isDatabaseConfigured()) {
      const entry = memoryRefreshTokens.get(tokenHash)
      if (!entry || entry.revokedAt || Date.now() > entry.expiresAt) return null
      entry.revokedAt = Date.now()
      return { userId: entry.userId }
    }

    const { rows } = await query(
      `UPDATE refresh_tokens
       SET revoked_at = now()
       WHERE token_hash = $1
         AND revoked_at IS NULL
         AND expires_at > now()
       RETURNING user_id`,
      [tokenHash],
    )
    return rows[0] ? { userId: rows[0].user_id } : null
  },

  async revokeRefreshToken(rawToken) {
    if (!rawToken) return
    const tokenHash = hashOpaqueToken(rawToken)

    if (!isDatabaseConfigured()) {
      const entry = memoryRefreshTokens.get(tokenHash)
      if (entry) entry.revokedAt = Date.now()
      return
    }

    await query(
      `UPDATE refresh_tokens SET revoked_at = now() WHERE token_hash = $1 AND revoked_at IS NULL`,
      [tokenHash],
    )
  },

  async revokeAllRefreshTokensForUser(userId) {
    if (!isDatabaseConfigured()) {
      for (const entry of memoryRefreshTokens.values()) {
        if (entry.userId === userId && !entry.revokedAt) entry.revokedAt = Date.now()
      }
      return
    }
    await query(
      `UPDATE refresh_tokens SET revoked_at = now() WHERE user_id = $1 AND revoked_at IS NULL`,
      [userId],
    )
  },

  // --------------------------------------------------------------------------
  // Single-use auth tokens (email verification & password reset)
  // --------------------------------------------------------------------------

  async createAuthToken(userId, purpose, ttlMs = env.resetTokenTtlMs) {
    const rawToken = crypto.randomBytes(24).toString('hex')
    const tokenHash = hashOpaqueToken(rawToken)
    const expiresAt = new Date(Date.now() + ttlMs)

    if (!isDatabaseConfigured()) {
      memoryAuthTokens.set(tokenHash, {
        userId,
        purpose,
        expiresAt: expiresAt.getTime(),
        usedAt: null,
      })
      return rawToken
    }

    await withTransaction(async (client) => {
      // Invalidate any prior unused tokens for the same user & purpose.
      await client.query(
        `UPDATE auth_tokens
         SET used_at = now()
         WHERE user_id = $1 AND purpose = $2 AND used_at IS NULL`,
        [userId, purpose],
      )
      await client.query(
        `INSERT INTO auth_tokens (user_id, purpose, token_hash, expires_at)
         VALUES ($1, $2, $3, $4)`,
        [userId, purpose, tokenHash, expiresAt.toISOString()],
      )
    })

    return rawToken
  },

  async consumeAuthToken(rawToken, purpose) {
    if (!rawToken) return null
    const tokenHash = hashOpaqueToken(rawToken)

    if (!isDatabaseConfigured()) {
      const entry = memoryAuthTokens.get(tokenHash)
      if (!entry || entry.purpose !== purpose || entry.usedAt || Date.now() > entry.expiresAt) {
        return null
      }
      entry.usedAt = Date.now()
      return { userId: entry.userId }
    }

    const { rows } = await query(
      `UPDATE auth_tokens
       SET used_at = now()
       WHERE token_hash = $1
         AND purpose = $2
         AND used_at IS NULL
         AND expires_at > now()
       RETURNING user_id`,
      [tokenHash, purpose],
    )
    return rows[0] ? { userId: rows[0].user_id } : null
  },
}
