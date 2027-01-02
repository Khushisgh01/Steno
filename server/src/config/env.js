import dotenv from 'dotenv'
import path from 'node:path'

// Always load server/.env regardless of the current working directory.
dotenv.config({ path: path.resolve(import.meta.dirname, '../../.env') })

function toPositiveInt(value, fallback, name) {
  if (value === undefined || value === '') return fallback
  const parsed = Number.parseInt(value, 10)
  if (Number.isNaN(parsed) || parsed <= 0) {
    throw new Error(`Invalid environment variable ${name}: expected a positive integer, got "${value}"`)
  }
  return parsed
}

const nodeEnv = process.env.NODE_ENV || 'development'
const isProduction = nodeEnv === 'production'
const tokenSecret = process.env.TOKEN_SECRET || ''

if (isProduction && (!tokenSecret || tokenSecret === 'change-me-in-production')) {
  throw new Error('TOKEN_SECRET must be set to a strong value when NODE_ENV=production')
}

const clientOrigins = (
  process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://localhost:8443'
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

const databaseUrl = (process.env.DATABASE_URL || '').trim()
const pgSsl = String(process.env.PG_SSL || 'false').toLowerCase() === 'true'

export const env = {
  nodeEnv,
  isProduction,
  isDevelopment: nodeEnv === 'development',
  port: toPositiveInt(process.env.PORT, 5000, 'PORT'),
  apiPrefix: process.env.API_PREFIX || '/api/v1',
  jsonBodyLimit: process.env.JSON_BODY_LIMIT || '1mb',
  clientOrigins,
  tokenSecret: tokenSecret || 'steno-dev-fallback-secret',
  tokenTtlSeconds: toPositiveInt(process.env.TOKEN_TTL_SECONDS, 900, 'TOKEN_TTL_SECONDS'),
  refreshTokenTtlMs: toPositiveInt(
    process.env.REFRESH_TOKEN_TTL_MS,
    604800000,
    'REFRESH_TOKEN_TTL_MS',
  ),
  resetTokenTtlMs: toPositiveInt(process.env.RESET_TOKEN_TTL_MS, 900000, 'RESET_TOKEN_TTL_MS'),
  verifyTokenTtlMs: toPositiveInt(process.env.VERIFY_TOKEN_TTL_MS, 86400000, 'VERIFY_TOKEN_TTL_MS'),
  refreshCookieName: process.env.REFRESH_COOKIE_NAME || 'steno_refresh_token',
  googleClientId: (process.env.GOOGLE_CLIENT_ID || '').trim(),
  googleClientSecret: (process.env.GOOGLE_CLIENT_SECRET || '').trim(),
  googleRedirectUri: (
    process.env.GOOGLE_REDIRECT_URI || 'http://localhost:5000/api/v1/auth/google/callback'
  ).trim(),
  logLevel: process.env.LOG_LEVEL || 'info',
  databaseUrl,
  pgSsl,
  pgPoolMax: toPositiveInt(process.env.PG_POOL_MAX, 10, 'PG_POOL_MAX'),
  isDatabaseConfigured: Boolean(databaseUrl),
}
