import { ApiError } from '../utils/ApiError.js'

/**
 * Runs validator functions for request body, query, and/or params.
 * Each validator returns an array of error strings (or empty array if valid).
 */
export function validate(validators = {}) {
  return function validationMiddleware(req, _res, next) {
    const errors = []

    if (typeof validators.params === 'function') {
      errors.push(...validators.params(req.params || {}))
    }
    if (typeof validators.query === 'function') {
      errors.push(...validators.query(req.query || {}))
    }
    if (typeof validators.body === 'function') {
      errors.push(...validators.body(req.body || {}))
    }

    if (errors.length > 0) {
      return next(ApiError.badRequest('Request validation failed.', errors))
    }
    return next()
  }
}
