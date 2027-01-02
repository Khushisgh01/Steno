import { env } from '../config/env.js'
import { draftModel } from '../models/draft.model.js'
import { sanitizeUser, verifyPassword } from '../models/user.model.js'
import { userRepository } from '../repositories/user.repository.js'
import { isDatabaseConfigured } from '../config/db.js'
import { revokeAuthToken, signAuthToken } from '../utils/token.js'

export const authService = {
  async register({ fullName, displayName, email, password }) {
    const existing = await userRepository.findByEmail(email)
    if (existing) {
      return { error: 'An account with this email already exists.', status: 409 }
    }

    const created = await userRepository.create({ fullName, displayName, email, password })
    const user = sanitizeUser(created)
    const token = signAuthToken(user)
    const refreshToken = await userRepository.createRefreshToken(user.id)
    const verificationToken = await userRepository.createAuthToken(
      user.id,
      'email_verify',
      env.verifyTokenTtlMs,
    )

    return {
      user,
      token,
      refreshToken,
      // Expose token only outside production so verification can be tested without SMTP.
      ...(env.isProduction ? {} : { verificationToken }),
    }
  },

  async login({ email, password }) {
    const userRecord = await userRepository.findByEmail(email)
    if (!userRecord) {
      return { error: 'Invalid email or password.', status: 401 }
    }
    if (!userRecord.passwordHash) {
      return {
        error: 'This account uses Google sign-in. Please continue with Google.',
        status: 401,
      }
    }
    if (!verifyPassword(password, userRecord.passwordHash)) {
      return { error: 'Invalid email or password.', status: 401 }
    }

    const user = sanitizeUser(userRecord)
    const token = signAuthToken(user)
    const refreshToken = await userRepository.createRefreshToken(user.id)
    return { user, token, refreshToken }
  },

  async loginWithGoogle({ googleId, email, fullName, avatarUrl }) {
    const record = await userRepository.findOrCreateGoogleUser({
      googleId,
      email,
      fullName,
      avatarUrl,
    })
    const user = sanitizeUser(record)
    const token = signAuthToken(user)
    const refreshToken = await userRepository.createRefreshToken(user.id)
    return { user, token, refreshToken }
  },

  /**
   * Rotates a valid refresh token and issues a fresh short-lived Access JWT.
   */
  async refreshSession(rawRefreshToken) {
    const consumed = await userRepository.consumeRefreshToken(rawRefreshToken)
    if (!consumed) {
      return { error: 'Refresh session expired or revoked. Please sign in again.', status: 401 }
    }

    const userRecord = await userRepository.findById(consumed.userId)
    if (!userRecord) {
      return { error: 'Authenticated user account no longer exists.', status: 401 }
    }

    const user = sanitizeUser(userRecord)
    const token = signAuthToken(user)
    const refreshToken = await userRepository.createRefreshToken(user.id)
    return { user, token, refreshToken }
  },

  async logout(tokenPayload, rawRefreshToken) {
    revokeAuthToken(tokenPayload)
    if (rawRefreshToken) {
      await userRepository.revokeRefreshToken(rawRefreshToken)
    }
  },

  async verifyEmail(token) {
    const entry = await userRepository.consumeAuthToken(token, 'email_verify')
    if (!entry) {
      return { error: 'Invalid or expired email verification token.', status: 400 }
    }

    const updated = await userRepository.markEmailVerified(entry.userId)
    if (!updated) {
      return { error: 'User not found.', status: 404 }
    }
    return { user: sanitizeUser(updated) }
  },

  async resendVerification(userId) {
    const user = await userRepository.findById(userId)
    if (!user) {
      return { error: 'User not found.', status: 404 }
    }
    if (user.emailVerified) {
      return { message: 'Email is already verified.', alreadyVerified: true }
    }
    const verificationToken = await userRepository.createAuthToken(
      user.id,
      'email_verify',
      env.verifyTokenTtlMs,
    )
    return {
      message: 'Verification token generated.',
      ...(env.isProduction ? {} : { verificationToken }),
    }
  },

  async getProfile(userId) {
    const user = await userRepository.findById(userId)
    if (!user) return null
    return sanitizeUser(user)
  },

  async updateProfile(userId, updates) {
    const updated = await userRepository.updateProfileAndPreferences(userId, updates)
    if (!updated) return null
    return sanitizeUser(updated)
  },

  async requestPasswordReset(email) {
    const user = await userRepository.findByEmail(email)
    // Return a generic message so account existence is never leaked.
    if (!user) {
      return { message: 'If an account matches this email, a reset link has been prepared.' }
    }
    const resetToken = await userRepository.createAuthToken(
      user.id,
      'password_reset',
      env.resetTokenTtlMs,
    )
    return {
      message: 'If an account matches this email, a reset link has been prepared.',
      ...(env.isProduction ? {} : { resetToken }),
    }
  },

  async resetPassword({ token, newPassword }) {
    const entry = await userRepository.consumeAuthToken(token, 'password_reset')
    if (!entry) {
      return { error: 'Invalid or expired reset token.', status: 400 }
    }

    const updated = await userRepository.updatePassword(entry.userId, newPassword)
    if (!updated) {
      return { error: 'User not found.', status: 404 }
    }

    // Invalidate all active refresh sessions after a password reset.
    await userRepository.revokeAllRefreshTokensForUser(entry.userId)
    return { user: sanitizeUser(updated) }
  },

  async changeEmail(userId, newEmail) {
    const normalized = String(newEmail || '').trim().toLowerCase()
    const existingWithEmail = await userRepository.findByEmail(normalized)
    if (existingWithEmail && existingWithEmail.id !== userId) {
      return { error: 'This email is already in use.', status: 409 }
    }
    const updated = await userRepository.updateEmail(userId, normalized, {
      resetVerification: true,
    })
    if (!updated) {
      return { error: 'User not found.', status: 404 }
    }
    const verificationToken = await userRepository.createAuthToken(
      updated.id,
      'email_verify',
      env.verifyTokenTtlMs,
    )
    return {
      user: sanitizeUser(updated),
      ...(env.isProduction ? {} : { verificationToken }),
    }
  },

  async changePassword(userId, currentPassword, newPassword) {
    const user = await userRepository.findById(userId)
    if (!user) {
      return { error: 'User not found.', status: 404 }
    }
    if (!verifyPassword(currentPassword, user.passwordHash)) {
      return { error: 'Current password is incorrect.', status: 401 }
    }
    const updated = await userRepository.updatePassword(userId, newPassword)
    await userRepository.revokeAllRefreshTokensForUser(userId)
    return { user: sanitizeUser(updated) }
  },

  async deleteAccount(userId) {
    const existing = await userRepository.findById(userId)
    if (!existing) return null

    let deletedDrafts = 0
    if (!isDatabaseConfigured()) {
      deletedDrafts = draftModel.removeAllByOwner(userId)
    }
    await userRepository.remove(userId)
    return { deletedDrafts }
  },
}
