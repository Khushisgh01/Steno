import { DEMO_USER_ID } from '../models/user.model.js'
import { authService } from '../services/auth.service.js'

// Temporary until Task 8 (authentication middleware) sets req.user.
function resolveActiveUserId(req) {
  return req.user?.id || req.headers['x-user-id'] || DEMO_USER_ID
}

export const authController = {
  register(req, res) {
    const { fullName, displayName, email, password } = req.body || {}
    if (!fullName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'fullName, email, and password are required.',
      })
    }
    const result = authService.register({ fullName, displayName, email, password })
    if (result.error) {
      return res.status(result.status).json({ success: false, message: result.error })
    }
    return res.status(201).json({ success: true, data: { user: result.user } })
  },

  login(req, res) {
    const { email, password } = req.body || {}
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'email and password are required.',
      })
    }
    const result = authService.login({ email, password })
    if (result.error) {
      return res.status(result.status).json({ success: false, message: result.error })
    }
    return res.status(200).json({ success: true, data: { user: result.user } })
  },

  logout(_req, res) {
    return res.status(200).json({ success: true, message: 'Signed out successfully.' })
  },

  forgotPassword(req, res) {
    const { email } = req.body || {}
    if (!email) {
      return res.status(400).json({ success: false, message: 'email is required.' })
    }
    const result = authService.requestPasswordReset(email)
    return res.status(200).json({ success: true, data: result })
  },

  resetPassword(req, res) {
    const { token, newPassword } = req.body || {}
    if (!token || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'token and newPassword are required.',
      })
    }
    const result = authService.resetPassword({ token, newPassword })
    if (result.error) {
      return res.status(result.status).json({ success: false, message: result.error })
    }
    return res.status(200).json({
      success: true,
      message: 'Password has been reset.',
      data: { user: result.user },
    })
  },

  getMe(req, res) {
    const user = authService.getProfile(resolveActiveUserId(req))
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' })
    }
    return res.status(200).json({ success: true, data: { user } })
  },

  updateMe(req, res) {
    const user = authService.updateProfile(resolveActiveUserId(req), req.body || {})
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' })
    }
    return res.status(200).json({ success: true, data: { user } })
  },

  changeEmail(req, res) {
    const { newEmail } = req.body || {}
    if (!newEmail) {
      return res.status(400).json({ success: false, message: 'newEmail is required.' })
    }
    const result = authService.changeEmail(resolveActiveUserId(req), newEmail)
    if (result.error) {
      return res.status(result.status).json({ success: false, message: result.error })
    }
    return res.status(200).json({ success: true, data: { user: result.user } })
  },

  changePassword(req, res) {
    const { currentPassword, newPassword } = req.body || {}
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'currentPassword and newPassword are required.',
      })
    }
    const result = authService.changePassword(
      resolveActiveUserId(req),
      currentPassword,
      newPassword,
    )
    if (result.error) {
      return res.status(result.status).json({ success: false, message: result.error })
    }
    return res.status(200).json({
      success: true,
      message: 'Password updated successfully.',
      data: { user: result.user },
    })
  },

  deleteMe(req, res) {
    const result = authService.deleteAccount(resolveActiveUserId(req))
    if (!result) {
      return res.status(404).json({ success: false, message: 'User not found.' })
    }
    return res.status(200).json({
      success: true,
      message: 'Account and associated drafts deleted.',
      data: result,
    })
  },
}
