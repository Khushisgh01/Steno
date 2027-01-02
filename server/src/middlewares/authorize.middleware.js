import { ApiError } from '../utils/ApiError.js'

/**
 * Role-based access control middleware.
 * Must be placed after `authenticate`.
 */
export function authorizeRoles(...allowedRoles) {
  const allowed = new Set(allowedRoles)
  return function roleGuard(req, _res, next) {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentication required.'))
    }
    const role = req.user.role || 'user'
    if (allowed.size > 0 && !allowed.has(role)) {
      return next(
        ApiError.forbidden(`Role "${role}" is not authorized to access this resource.`),
      )
    }
    return next()
  }
}

/**
 * Ownership guard for user-scoped resources.
 * Admins bypass ownership checks.
 */
export function authorizeOwner(resolveOwnerId) {
  return function ownerGuard(req, _res, next) {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentication required.'))
    }
    if (req.user.role === 'admin') {
      return next()
    }
    const ownerId = resolveOwnerId(req)
    if (!ownerId || ownerId !== req.user.id) {
      return next(ApiError.forbidden('You do not have permission to access this resource.'))
    }
    return next()
  }
}
