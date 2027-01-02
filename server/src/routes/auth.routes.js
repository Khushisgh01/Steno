import { Router } from 'express'
import { authController } from '../controllers/auth.controller.js'
import { authenticate, optionalAuthenticate } from '../middlewares/auth.middleware.js'
import { validate } from '../middlewares/validate.middleware.js'
import { authValidator } from '../validators/auth.validator.js'

const router = Router()

// Public authentication routes
router.post('/register', validate({ body: authValidator.register }), authController.register)
router.post('/login', validate({ body: authValidator.login }), authController.login)
router.post('/refresh', authController.refresh)
router.post('/logout', optionalAuthenticate, authController.logout)
router.get('/google', authController.googleStart)
router.get('/google/callback', authController.googleCallback)
router.post(
  '/verify-email',
  validate({ body: authValidator.verifyEmail }),
  authController.verifyEmail,
)
router.post(
  '/forgot-password',
  validate({ body: authValidator.forgotPassword }),
  authController.forgotPassword,
)
router.post(
  '/reset-password',
  validate({ body: authValidator.resetPassword }),
  authController.resetPassword,
)

// Protected account / profile / settings routes
router.use(authenticate)
router.get('/me', authController.getMe)
router.patch('/me', validate({ body: authValidator.updateProfile }), authController.updateMe)
router.post('/resend-verification', authController.resendVerification)
router.post(
  '/change-email',
  validate({ body: authValidator.changeEmail }),
  authController.changeEmail,
)
router.post(
  '/change-password',
  validate({ body: authValidator.changePassword }),
  authController.changePassword,
)
router.delete('/me', authController.deleteMe)

export default router
