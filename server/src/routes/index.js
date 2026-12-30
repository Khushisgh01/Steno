import { Router } from 'express'
import authRoutes from './auth.routes.js'
import draftRoutes from './draft.routes.js'
import healthRoutes from './health.routes.js'
import metaRoutes from './meta.routes.js'
import templateRoutes from './template.routes.js'

const router = Router()

router.use('/health', healthRoutes)
router.use('/auth', authRoutes)
router.use('/drafts', draftRoutes)
router.use('/templates', templateRoutes)
router.use('/meta', metaRoutes)

export default router
