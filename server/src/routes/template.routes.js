import { Router } from 'express'
import { templateController } from '../controllers/template.controller.js'

const router = Router()

router.get('/', templateController.list)
router.get('/:id', templateController.getById)
router.post('/:id/use', templateController.use)

export default router
