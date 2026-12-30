import { Router } from 'express'
import { draftController } from '../controllers/draft.controller.js'
import { authenticate } from '../middlewares/auth.middleware.js'
import { authorizeOwner } from '../middlewares/authorize.middleware.js'
import { validate } from '../middlewares/validate.middleware.js'
import { draftModel } from '../models/draft.model.js'
import { draftValidator } from '../validators/draft.validator.js'

const router = Router()

const ensureDraftOwner = authorizeOwner((req) => draftModel.findById(req.params.id)?.ownerId)

// All draft endpoints require authentication.
router.use(authenticate)

router.get('/', validate({ query: draftValidator.listQuery }), draftController.list)
router.post('/', validate({ body: draftValidator.create }), draftController.create)
router.get('/:id', validate({ params: draftValidator.idParam }), ensureDraftOwner, draftController.getById)
router.patch(
  '/:id',
  validate({ params: draftValidator.idParam, body: draftValidator.update }),
  ensureDraftOwner,
  draftController.update,
)
router.delete('/:id', validate({ params: draftValidator.idParam }), ensureDraftOwner, draftController.remove)
router.post(
  '/:id/duplicate',
  validate({ params: draftValidator.idParam }),
  ensureDraftOwner,
  draftController.duplicate,
)
router.post(
  '/:id/summarize',
  validate({ params: draftValidator.idParam }),
  ensureDraftOwner,
  draftController.summarize,
)

export default router
