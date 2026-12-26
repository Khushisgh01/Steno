import { Router } from 'express'
import authRoutes from './auth.routes.js'
import draftRoutes from './draft.routes.js'
import metaRoutes from './meta.routes.js'
import templateRoutes from './template.routes.js'

const router = Router()

router.use('/auth', authRoutes)
router.use('/drafts', draftRoutes)
router.use('/templates', templateRoutes)
router.use('/meta', metaRoutes)

export default router
