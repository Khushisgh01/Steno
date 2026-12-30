import { sanitizeUser, userModel } from '../models/user.model.js'
import { ApiError } from '../utils/ApiError.js'
import { verifyAuthToken } from '../utils/token.js'

function extractBearerToken(req) {
  const header = req.headers.authorization || ''
  if (!header.startsWith('Bearer ')) return null
  const token = header.slice('Bearer '.length).trim()
  return token || null
}

/**
 * Requires a valid Bearer JWT in the Authorization header.
 * Populates req.user (sanitized) and req.tokenPayload.
 */
export function authenticate(req, _res, next) {
  const token = extractBearerToken(req)
  if (!token) {
    return next(ApiError.unauthorized('Missing Bearer authentication token.'))
  }

  const payload = verifyAuthToken(token)
  if (!payload) {
    return next(ApiError.unauthorized('Invalid or expired authentication token.'))
  }

  const user = userModel.findById(payload.sub)
  if (!user) {
    return next(ApiError.unauthorized('Authenticated user account no longer exists.'))
  }

  req.user = sanitizeUser(user)
  req.tokenPayload = payload
  return next()
}

/**
 * Attaches req.user when a valid Bearer token is present, without failing otherwise.
 */
export function optionalAuthenticate(req, _res, next) {
  const token = extractBearerToken(req)
  if (!token) return next()

  const payload = verifyAuthToken(token)
  if (!payload) return next()

  const user = userModel.findById(payload.sub)
  if (user) {
    req.user = sanitizeUser(user)
    req.tokenPayload = payload
  }
  return next()
}
