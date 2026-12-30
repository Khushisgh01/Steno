import { Router } from 'express'
import { draftController } from '../controllers/draft.controller.js'
import { authenticate } from '../middlewares/auth.middleware.js'
import { authorizeOwner } from '../middlewares/authorize.middleware.js'
import { validate } from '../middlewares/validate.middleware.js'
import { documentRepository } from '../repositories/document.repository.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { draftValidator } from '../validators/draft.validator.js'

const router = Router()

const ensureDraftOwner = asyncHandler(async (req, res, next) => {
  const doc = await documentRepository.findById(req.params.id)
  if (!doc) {
    return next() // Let controller respond with 404 Not Found.
  }
  return authorizeOwner(() => doc.ownerId)(req, res, next)
})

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

// Document version history endpoints
router.get(
  '/:id/versions',
  validate({ params: draftValidator.idParam }),
  ensureDraftOwner,
  draftController.listVersions,
)
router.post(
  '/:id/versions',
  validate({ params: draftValidator.idParam }),
  ensureDraftOwner,
  draftController.createVersion,
)
router.post(
  '/:id/versions/:versionId/restore',
  validate({ params: draftValidator.idParam }),
  ensureDraftOwner,
  draftController.restoreVersion,
)

export default router
