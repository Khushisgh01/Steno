import crypto from 'node:crypto'
import { env } from '../config/env.js'
import { authService } from '../services/auth.service.js'
import { ApiError } from '../utils/ApiError.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const OAUTH_STATE_COOKIE = 'steno_oauth_state'

function extractCookie(req, name) {
  const raw = req.headers.cookie || ''
  if (!raw) return null
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=')
    if (idx === -1) continue
    const key = part.slice(0, idx).trim()
    if (key === name) {
      return decodeURIComponent(part.slice(idx + 1).trim())
    }
  }
  return null
}

function setRefreshCookie(res, refreshToken, remember = true) {
  const options = {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProduction,
    path: '/',
  }
  if (remember) {
    options.maxAge = env.refreshTokenTtlMs
  }
  res.cookie(env.refreshCookieName, refreshToken, options)
}

function clearRefreshCookie(res) {
  res.clearCookie(env.refreshCookieName, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProduction,
    path: '/',
  })
}

export const authController = {
  register: asyncHandler(async (req, res) => {
    const { fullName, displayName, email, password, remember = true } = req.body
    const result = await authService.register({ fullName, displayName, email, password })
    if (result.error) {
      throw new ApiError(result.status, result.error)
    }
    setRefreshCookie(res, result.refreshToken, Boolean(remember))
    return ApiResponse.send(
      res,
      201,
      {
        user: result.user,
        token: result.token,
        ...(result.verificationToken ? { verificationToken: result.verificationToken } : {}),
      },
      'Account created successfully.',
    )
  }),

  login: asyncHandler(async (req, res) => {
    const { email, password, remember = true } = req.body
    const result = await authService.login({ email, password })
    if (result.error) {
      throw new ApiError(result.status, result.error)
    }
    setRefreshCookie(res, result.refreshToken, Boolean(remember))
    return ApiResponse.send(res, 200, { user: result.user, token: result.token })
  }),

  refresh: asyncHandler(async (req, res) => {
    const refreshToken = extractCookie(req, env.refreshCookieName)
    if (!refreshToken) {
      throw ApiError.unauthorized('No active refresh session.')
    }
    const result = await authService.refreshSession(refreshToken)
    if (result.error) {
      clearRefreshCookie(res)
      throw new ApiError(result.status, result.error)
    }
    setRefreshCookie(res, result.refreshToken, true)
    return ApiResponse.send(res, 200, { user: result.user, token: result.token })
  }),

  logout: asyncHandler(async (req, res) => {
    const refreshToken = extractCookie(req, env.refreshCookieName)
    await authService.logout(req.tokenPayload, refreshToken)
    clearRefreshCookie(res)
    return ApiResponse.send(res, 200, null, 'Signed out successfully.')
  }),

  verifyEmail: asyncHandler(async (req, res) => {
    const { token } = req.body
    const result = await authService.verifyEmail(token)
    if (result.error) {
      throw new ApiError(result.status, result.error)
    }
    return ApiResponse.send(res, 200, { user: result.user }, 'Email verified successfully.')
  }),

  resendVerification: asyncHandler(async (req, res) => {
    const result = await authService.resendVerification(req.user.id)
    if (result.error) {
      throw new ApiError(result.status, result.error)
    }
    return ApiResponse.send(res, 200, result)
  }),

  forgotPassword: asyncHandler(async (req, res) => {
    const { email } = req.body
    const result = await authService.requestPasswordReset(email)
    return ApiResponse.send(res, 200, result)
  }),

  resetPassword: asyncHandler(async (req, res) => {
    const { token, newPassword } = req.body
    const result = await authService.resetPassword({ token, newPassword })
    if (result.error) {
      throw new ApiError(result.status, result.error)
    }
    clearRefreshCookie(res)
    return ApiResponse.send(res, 200, { user: result.user }, 'Password has been reset.')
  }),

  getMe: asyncHandler(async (req, res) => {
    const user = await authService.getProfile(req.user.id)
    if (!user) {
      throw ApiError.notFound('User not found.')
    }
    return ApiResponse.send(res, 200, { user })
  }),

  updateMe: asyncHandler(async (req, res) => {
    const user = await authService.updateProfile(req.user.id, req.body || {})
    if (!user) {
      throw ApiError.notFound('User not found.')
    }
    return ApiResponse.send(res, 200, { user })
  }),

  changeEmail: asyncHandler(async (req, res) => {
    const { newEmail } = req.body
    const result = await authService.changeEmail(req.user.id, newEmail)
    if (result.error) {
      throw new ApiError(result.status, result.error)
    }
    return ApiResponse.send(res, 200, result)
  }),

  changePassword: asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body
    const result = await authService.changePassword(req.user.id, currentPassword, newPassword)
    if (result.error) {
      throw new ApiError(result.status, result.error)
    }
    clearRefreshCookie(res)
    return ApiResponse.send(res, 200, { user: result.user }, 'Password updated successfully.')
  }),

  deleteMe: asyncHandler(async (req, res) => {
    const refreshToken = extractCookie(req, env.refreshCookieName)
    const result = await authService.deleteAccount(req.user.id)
    if (!result) {
      throw ApiError.notFound('User not found.')
    }
    await authService.logout(req.tokenPayload, refreshToken)
    clearRefreshCookie(res)
    return ApiResponse.send(res, 200, result, 'Account and associated drafts deleted.')
  }),

  googleStart: asyncHandler(async (_req, res) => {
    if (!env.googleClientId || !env.googleClientSecret) {
      throw new ApiError(
        503,
        'Google OAuth is not configured yet. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in server/.env.',
      )
    }

    const state = crypto.randomBytes(24).toString('hex')
    res.cookie(OAUTH_STATE_COOKIE, state, {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.isProduction,
      maxAge: 10 * 60 * 1000,
      path: '/',
    })

    const params = new URLSearchParams({
      client_id: env.googleClientId,
      redirect_uri: env.googleRedirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      prompt: 'select_account',
    })

    return res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`)
  }),

  googleCallback: asyncHandler(async (req, res) => {
    const frontendOrigin = env.clientOrigins[0] || 'http://localhost:5173'
    const redirectWithError = (msg) =>
      res.redirect(`${frontendOrigin}/login?oauth_error=${encodeURIComponent(msg)}`)

    if (!env.googleClientId || !env.googleClientSecret) {
      return redirectWithError('Google OAuth is not configured on the server.')
    }

    const { code, state, error } = req.query
    const expectedState = extractCookie(req, OAUTH_STATE_COOKIE)
    res.clearCookie(OAUTH_STATE_COOKIE, { httpOnly: true, sameSite: 'lax', path: '/' })

    if (error) {
      return redirectWithError('Google sign-in was cancelled.')
    }
    if (!code || !state || !expectedState || state !== expectedState) {
      return redirectWithError('Invalid OAuth state. Please try signing in again.')
    }

    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: String(code),
        client_id: env.googleClientId,
        client_secret: env.googleClientSecret,
        redirect_uri: env.googleRedirectUri,
        grant_type: 'authorization_code',
      }),
    })
    const tokenData = await tokenResponse.json().catch(() => null)
    if (!tokenResponse.ok || !tokenData?.access_token) {
      return redirectWithError('Failed to exchange Google authorization code.')
    }

    const profileResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    })
    const profile = await profileResponse.json().catch(() => null)
    if (!profileResponse.ok || !profile?.sub || !profile?.email) {
      return redirectWithError('Could not retrieve Google account email.')
    }

    const result = await authService.loginWithGoogle({
      googleId: profile.sub,
      email: profile.email,
      fullName: profile.name || profile.given_name || '',
      avatarUrl: profile.picture || '',
    })

    setRefreshCookie(res, result.refreshToken, true)
    return res.redirect(`${frontendOrigin}/workspace`)
  }),
}
