import { checkDatabaseHealth } from '../config/db.js'
import { env } from '../config/env.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const startedAt = new Date().toISOString()

export const healthController = {
  check: asyncHandler(async (_req, res) => {
    const memory = process.memoryUsage()
    const database = await checkDatabaseHealth()
    return ApiResponse.send(res, 200, {
      status: database.status === 'error' ? 'degraded' : 'ok',
      service: 'steno-server',
      environment: env.nodeEnv,
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      startedAt,
      uptimeSeconds: Math.floor(process.uptime()),
      database,
      memoryMb: {
        rss: Number((memory.rss / 1024 / 1024).toFixed(2)),
        heapUsed: Number((memory.heapUsed / 1024 / 1024).toFixed(2)),
      },
    })
  }),
}
