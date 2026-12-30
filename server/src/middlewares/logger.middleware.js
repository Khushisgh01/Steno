import crypto from 'node:crypto'
import { env } from '../config/env.js'

const LOG_LEVELS = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
}

function shouldLog(level) {
  const configured = LOG_LEVELS[env.logLevel] ?? LOG_LEVELS.info
  const target = LOG_LEVELS[level] ?? LOG_LEVELS.info
  return target <= configured
}

export function requestLogger(req, res, next) {
  const incomingId = req.headers['x-request-id']
  const requestId =
    typeof incomingId === 'string' && incomingId.trim()
      ? incomingId.trim()
      : crypto.randomUUID()

  req.id = requestId
  res.setHeader('X-Request-Id', requestId)

  const start = process.hrtime.bigint()

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6
    const status = res.statusCode
    const level = status >= 500 ? 'error' : status >= 400 ? 'warn' : 'info'

    if (!shouldLog(level)) return

    const userPart = req.user?.id ? ` user=${req.user.id}` : ''
    const message = `[${new Date().toISOString()}] ${level.toUpperCase()} ${req.method} ${req.originalUrl} ${status} ${durationMs.toFixed(1)}ms reqId=${requestId}${userPart}`

    if (level === 'error') {
      console.error(message)
    } else if (level === 'warn') {
      console.warn(message)
    } else {
      console.log(message)
    }
  })

  next()
}
