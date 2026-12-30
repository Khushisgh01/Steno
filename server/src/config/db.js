import pg from 'pg'
import { env } from './env.js'

const { Pool } = pg

/**
 * Shared PostgreSQL connection pool (reuses connections across requests).
 * Only instantiated when DATABASE_URL is configured.
 */
export const pool = env.isDatabaseConfigured
  ? new Pool({
      connectionString: env.databaseUrl,
      max: env.pgPoolMax,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      ssl: env.pgSsl ? { rejectUnauthorized: false } : false,
    })
  : null

if (pool) {
  pool.on('error', (err) => {
    console.error('[PostgreSQL pool error]', err.message)
  })
}

export function isDatabaseConfigured() {
  return Boolean(pool)
}

/**
 * Executes a parameterized SQL query using the shared pool.
 * Always pass values via `params` ($1, $2, ...) to prevent SQL injection.
 */
export async function query(text, params = []) {
  if (!pool) {
    throw new Error('PostgreSQL pool is not configured. Set DATABASE_URL in server/.env.')
  }
  return pool.query(text, params)
}

/**
 * Runs a callback inside an ACID transaction (BEGIN / COMMIT / ROLLBACK).
 */
export async function withTransaction(callback) {
  if (!pool) {
    throw new Error('PostgreSQL pool is not configured. Set DATABASE_URL in server/.env.')
  }
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await callback(client)
    await client.query('COMMIT')
    return result
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

export async function checkDatabaseHealth() {
  if (!pool) {
    return { provider: 'in-memory', configured: false, status: 'fallback' }
  }
  try {
    await pool.query('SELECT 1')
    return { provider: 'postgresql', configured: true, status: 'connected' }
  } catch (err) {
    return { provider: 'postgresql', configured: true, status: 'error', error: err.message }
  }
}
