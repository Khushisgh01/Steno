import express from 'express'
import { corsMiddleware } from './config/cors.js'
import { env } from './config/env.js'
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js'
import { requestLogger } from './middlewares/logger.middleware.js'
import apiRoutes from './routes/index.js'

const app = express()

// Attach request ID and structured request logging.
app.use(requestLogger)

// Enforce strict CORS allowlist before parsing bodies or handling routes.
app.use(corsMiddleware)

// Parse incoming JSON request bodies using configured limit.
app.use(express.json({ limit: env.jsonBodyLimit }))

// API overview on root route.
app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'Steno REST API is running.',
    environment: env.nodeEnv,
    version: 'v1',
    endpoints: {
      health: `${env.apiPrefix}/health`,
      auth: `${env.apiPrefix}/auth`,
      drafts: `${env.apiPrefix}/drafts`,
      templates: `${env.apiPrefix}/templates`,
      meta: `${env.apiPrefix}/meta`,
    },
  })
})

// Versioned REST API routes.
app.use(env.apiPrefix, apiRoutes)

// 404 handler for unmatched routes.
app.use(notFoundHandler)

// Centralized error handler.
app.use(errorHandler)

export default app
