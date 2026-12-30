import { env } from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'

const POSTGRES_ERROR_MAP = {
  '23505': { status: 409, message: 'A record with that unique value already exists.' },
  '23503': { status: 400, message: 'Referenced database record does not exist.' },
  '23514': { status: 400, message: 'Data violates a database constraint.' },
  '22P02': { status: 400, message: 'Invalid input syntax for database field.' },
  '42501': { status: 403, message: 'Database permission denied.' },
  PGRST116: { status: 404, message: 'Requested record was not found.' },
  '08006': { status: 503, message: 'Database connection failed.' },
  '57014': { status: 504, message: 'Database query timed out.' },
}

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

  // Handle PostgreSQL / PostgREST errors from Supabase.
  if (err?.code && POSTGRES_ERROR_MAP[err.code]) {
    const mapped = POSTGRES_ERROR_MAP[err.code]
    statusCode = mapped.status
    message = mapped.message
    if (!env.isProduction && err.message) {
      details = details || [err.message]
    }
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
