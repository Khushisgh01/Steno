import { authService } from '../services/auth.service.js'
import { ApiError } from '../utils/ApiError.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const authController = {
  register: asyncHandler(async (req, res) => {
    const { fullName, displayName, email, password } = req.body
    const result = authService.register({ fullName, displayName, email, password })
    if (result.error) {
      throw new ApiError(result.status, result.error)
    }
    return ApiResponse.send(
      res,
      201,
      { user: result.user, token: result.token },
      'Account created successfully.',
    )
  }),

  login: asyncHandler(async (req, res) => {
    const { email, password } = req.body
    const result = authService.login({ email, password })
    if (result.error) {
      throw new ApiError(result.status, result.error)
    }
    return ApiResponse.send(res, 200, { user: result.user, token: result.token })
  }),

  logout: asyncHandler(async (req, res) => {
    authService.logout(req.tokenPayload)
    return ApiResponse.send(res, 200, null, 'Signed out successfully.')
  }),

  forgotPassword: asyncHandler(async (req, res) => {
    const { email } = req.body
    const result = authService.requestPasswordReset(email)
    return ApiResponse.send(res, 200, result)
  }),

  resetPassword: asyncHandler(async (req, res) => {
    const { token, newPassword } = req.body
    const result = authService.resetPassword({ token, newPassword })
    if (result.error) {
      throw new ApiError(result.status, result.error)
    }
    return ApiResponse.send(res, 200, { user: result.user }, 'Password has been reset.')
  }),

  getMe: asyncHandler(async (req, res) => {
    const user = authService.getProfile(req.user.id)
    if (!user) {
      throw ApiError.notFound('User not found.')
    }
    return ApiResponse.send(res, 200, { user })
  }),

  updateMe: asyncHandler(async (req, res) => {
    const user = authService.updateProfile(req.user.id, req.body || {})
    if (!user) {
      throw ApiError.notFound('User not found.')
    }
    return ApiResponse.send(res, 200, { user })
  }),

  changeEmail: asyncHandler(async (req, res) => {
    const { newEmail } = req.body
    const result = authService.changeEmail(req.user.id, newEmail)
    if (result.error) {
      throw new ApiError(result.status, result.error)
    }
    return ApiResponse.send(res, 200, { user: result.user })
  }),

  changePassword: asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body
    const result = authService.changePassword(req.user.id, currentPassword, newPassword)
    if (result.error) {
      throw new ApiError(result.status, result.error)
    }
    return ApiResponse.send(res, 200, { user: result.user }, 'Password updated successfully.')
  }),

  deleteMe: asyncHandler(async (req, res) => {
    const result = authService.deleteAccount(req.user.id)
    if (!result) {
      throw ApiError.notFound('User not found.')
    }
    authService.logout(req.tokenPayload)
    return ApiResponse.send(res, 200, result, 'Account and associated drafts deleted.')
  }),
}
