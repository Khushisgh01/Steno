import { env } from '../config/env.js'
import { ApiResponse } from '../utils/ApiResponse.js'

const startedAt = new Date().toISOString()

export const healthController = {
  check(_req, res) {
    const memory = process.memoryUsage()
    return ApiResponse.send(res, 200, {
      status: 'ok',
      service: 'steno-server',
      environment: env.nodeEnv,
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      startedAt,
      uptimeSeconds: Math.floor(process.uptime()),
      memoryMb: {
        rss: Number((memory.rss / 1024 / 1024).toFixed(2)),
        heapUsed: Number((memory.heapUsed / 1024 / 1024).toFixed(2)),
      },
    })
  },
}
