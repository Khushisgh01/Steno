import { draftModel } from '../models/draft.model.js'
import { sanitizeUser, userModel, verifyPassword } from '../models/user.model.js'
import { revokeAuthToken, signAuthToken } from '../utils/token.js'

export const authService = {
  register({ fullName, displayName, email, password }) {
    if (userModel.findByEmail(email)) {
      return { error: 'An account with this email already exists.', status: 409 }
    }
    const created = userModel.create({ fullName, displayName, email, password })
    const user = sanitizeUser(created)
    const token = signAuthToken(user)
    return { user, token }
  },

  login({ email, password }) {
    const userRecord = userModel.findByEmail(email)
    if (!userRecord || !verifyPassword(password, userRecord.passwordHash)) {
      return { error: 'Invalid email or password.', status: 401 }
    }
    const user = sanitizeUser(userRecord)
    const token = signAuthToken(user)
    return { user, token }
  },

  logout(tokenPayload) {
    revokeAuthToken(tokenPayload)
  },

  getProfile(userId) {
    const user = userModel.findById(userId)
    if (!user) return null
    return sanitizeUser(user)
  },

  updateProfile(userId, updates) {
    const updated = userModel.update(userId, updates)
    if (!updated) return null
    return sanitizeUser(updated)
  },

  requestPasswordReset(email) {
    const user = userModel.findByEmail(email)
    // Return a generic message so account existence isn't leaked.
    if (!user) {
      return { message: 'If an account matches this email, a reset link has been prepared.' }
    }
    const resetToken = userModel.createResetToken(user.id, user.email)
    return {
      message: 'Password reset token generated.',
      // Returned only in dev/demo until email delivery is wired.
      resetToken,
    }
  },

  resetPassword({ token, newPassword }) {
    const entry = userModel.consumeResetToken(token)
    if (!entry) {
      return { error: 'Invalid or expired reset token.', status: 400 }
    }
    const updated = userModel.updatePassword(entry.userId, newPassword)
    if (!updated) {
      return { error: 'User not found.', status: 404 }
    }
    return { user: sanitizeUser(updated) }
  },

  changeEmail(userId, newEmail) {
    const normalized = String(newEmail || '').trim().toLowerCase()
    const existingWithEmail = userModel.findByEmail(normalized)
    if (existingWithEmail && existingWithEmail.id !== userId) {
      return { error: 'This email is already in use.', status: 409 }
    }
    const updated = userModel.updateEmail(userId, normalized)
    if (!updated) {
      return { error: 'User not found.', status: 404 }
    }
    return { user: sanitizeUser(updated) }
  },

  changePassword(userId, currentPassword, newPassword) {
    const user = userModel.findById(userId)
    if (!user) {
      return { error: 'User not found.', status: 404 }
    }
    if (!verifyPassword(currentPassword, user.passwordHash)) {
      return { error: 'Current password is incorrect.', status: 401 }
    }
    const updated = userModel.updatePassword(userId, newPassword)
    return { user: sanitizeUser(updated) }
  },

  deleteAccount(userId) {
    const existing = userModel.findById(userId)
    if (!existing) return null
    const deletedDrafts = draftModel.removeAllByOwner(userId)
    userModel.remove(userId)
    return { deletedDrafts }
  },
}
