import cors from 'cors'
import { env } from './env.js'

const allowedOrigins = new Set(env.clientOrigins)

/**
 * Strict, allowlist-based CORS configuration driven by CLIENT_ORIGIN env var.
 * Follows least-privilege principles: never pairs wildcard '*' with credentials.
 */
export const corsOptions = {
  origin(origin, callback) {
    // Allow same-origin / non-browser clients (Postman, curl, health probes).
    if (!origin) {
      return callback(null, true)
    }
    if (allowedOrigins.has(origin)) {
      return callback(null, true)
    }
    const err = new Error(`CORS policy blocked origin: ${origin}`)
    err.statusCode = 403
    return callback(err)
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id', 'X-User-Id'],
  exposedHeaders: ['X-Request-Id'],
  credentials: true,
  maxAge: 600, // Cache preflight responses for 10 minutes to reduce round-trips.
  optionsSuccessStatus: 204,
}

export const corsMiddleware = cors(corsOptions)
