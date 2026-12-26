import { Router } from 'express'
import { metaController } from '../controllers/meta.controller.js'

const router = Router()

router.get('/', metaController.getConfig)

export default router
