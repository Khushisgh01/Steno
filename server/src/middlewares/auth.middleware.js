import { userRepository } from '../repositories/user.repository.js'
import { sanitizeUser } from '../models/user.model.js'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { verifyAuthToken } from '../utils/token.js'

function extractBearerToken(req) {
  const header = req.headers.authorization || ''
  if (!header.startsWith('Bearer ')) return null
  const token = header.slice('Bearer '.length).trim()
  return token || null
}

/**
 * Authentication middleware: verifies the Bearer Access JWT and attaches
 * the sanitized user (`req.user`) and decoded token (`req.tokenPayload`).
 * Authorization (roles, resource ownership) is handled separately.
 */
export const authenticate = asyncHandler(async (req, _res, next) => {
  const token = extractBearerToken(req)
  if (!token) {
    throw ApiError.unauthorized('Missing Bearer authentication token.')
  }

  const payload = verifyAuthToken(token)
  if (!payload) {
    throw ApiError.unauthorized('Invalid or expired authentication token.')
  }

  const user = await userRepository.findById(payload.sub)
  if (!user) {
    throw ApiError.unauthorized('Authenticated user account no longer exists.')
  }

  req.user = sanitizeUser(user)
  req.tokenPayload = payload
  next()
})

/**
 * Attaches req.user when a valid Bearer token is present, without failing otherwise.
 */
export const optionalAuthenticate = asyncHandler(async (req, _res, next) => {
  const token = extractBearerToken(req)
  if (!token) return next()

  const payload = verifyAuthToken(token)
  if (!payload) return next()

  const user = await userRepository.findById(payload.sub)
  if (user) {
    req.user = sanitizeUser(user)
    req.tokenPayload = payload
  }
  return next()
})
