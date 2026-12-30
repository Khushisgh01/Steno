import { env } from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'

export function notFoundHandler(req, _res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`))
}

// Express identifies error-handling middleware by its 4-parameter signature.
export function errorHandler(err, req, res, _next) {
  let statusCode = err?.statusCode || err?.status || 500
  let message = err?.message || 'Internal server error.'
  let details = err?.details

  // Handle malformed JSON bodies from express.json().
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400
    message = 'Malformed JSON request body.'
  }

  // Handle body-parser payload limit errors.
  if (err?.type === 'entity.too.large') {
    statusCode = 413
    message = `Request body exceeds maximum allowed size (${env.jsonBodyLimit}).`
  }

  const isServerError = statusCode >= 500
  if (isServerError) {
    console.error(`[ERROR] reqId=${req?.id || 'n/a'}`, err)
  }

  const payload = {
    success: false,
    message: isServerError && env.isProduction ? 'Internal server error.' : message,
    ...(details ? { errors: details } : {}),
    ...(req?.id ? { requestId: req.id } : {}),
    ...(!env.isProduction && isServerError && err?.stack ? { stack: err.stack } : {}),
  }

  return res.status(statusCode).json(payload)
}
