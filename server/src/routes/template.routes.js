import { Router } from 'express'
import { templateController } from '../controllers/template.controller.js'
import { authenticate } from '../middlewares/auth.middleware.js'
import { validate } from '../middlewares/validate.middleware.js'
import { templateValidator } from '../validators/template.validator.js'

const router = Router()

router.get('/', templateController.list)
router.get('/:id', validate({ params: templateValidator.idParam }), templateController.getById)
router.post(
  '/:id/use',
  authenticate,
  validate({ params: templateValidator.idParam, body: templateValidator.use }),
  templateController.use,
)

export default router
