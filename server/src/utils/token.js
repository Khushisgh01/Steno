import crypto from 'node:crypto'
import { env } from '../config/env.js'

const revokedTokens = new Set()

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString('base64')
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')
}

function base64UrlDecode(input) {
  const padded = input.replaceAll('-', '+').replaceAll('_', '/')
  const padLength = (4 - (padded.length % 4)) % 4
  return Buffer.from(padded + '='.repeat(padLength), 'base64').toString('utf8')
}

function signSegment(data, secret) {
  return crypto
    .createHmac('sha256', secret)
    .update(data)
    .digest('base64')
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')
}

/**
 * Signs a compact HS256 JWT token using Node's built-in crypto module.
 */
export function signAuthToken(user, ttlSeconds = env.tokenTtlSeconds) {
  const nowSec = Math.floor(Date.now() / 1000)
  const header = { alg: 'HS256', typ: 'JWT' }
  const payload = {
    sub: user.id,
    email: user.email,
    role: user.role || 'user',
    jti: crypto.randomUUID(),
    iat: nowSec,
    exp: nowSec + ttlSeconds,
  }
  const encodedHeader = base64UrlEncode(JSON.stringify(header))
  const encodedPayload = base64UrlEncode(JSON.stringify(payload))
  const signingInput = `${encodedHeader}.${encodedPayload}`
  const signature = signSegment(signingInput, env.tokenSecret)
  return `${signingInput}.${signature}`
}

/**
 * Verifies an HS256 JWT token and checks expiration and revocation.
 * Returns the decoded payload or null if invalid.
 */
export function verifyAuthToken(token) {
  if (!token || typeof token !== 'string') return null
  const parts = token.split('.')
  if (parts.length !== 3) return null

  const [encodedHeader, encodedPayload, signature] = parts
  const signingInput = `${encodedHeader}.${encodedPayload}`
  const expectedSig = signSegment(signingInput, env.tokenSecret)

  const sigBuf = Buffer.from(signature)
  const expectedBuf = Buffer.from(expectedSig)
  if (sigBuf.length !== expectedBuf.length) return null
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null

  try {
    const header = JSON.parse(base64UrlDecode(encodedHeader))
    if (header.alg !== 'HS256' || header.typ !== 'JWT') return null

    const payload = JSON.parse(base64UrlDecode(encodedPayload))
    const nowSec = Math.floor(Date.now() / 1000)
    if (!payload.sub || typeof payload.exp !== 'number' || payload.exp <= nowSec) {
      return null
    }
    if (payload.jti && revokedTokens.has(payload.jti)) {
      return null
    }
    return payload
  } catch {
    return null
  }
}

export function revokeAuthToken(payload) {
  if (payload?.jti) {
    revokedTokens.add(payload.jti)
  }
}
