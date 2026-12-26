import { Router } from 'express'
import { draftController } from '../controllers/draft.controller.js'

const router = Router()

router.get('/', draftController.list)
router.post('/', draftController.create)
router.get('/:id', draftController.getById)
router.patch('/:id', draftController.update)
router.delete('/:id', draftController.remove)
router.post('/:id/duplicate', draftController.duplicate)
router.post('/:id/summarize', draftController.summarize)

export default router
