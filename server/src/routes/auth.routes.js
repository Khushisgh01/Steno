import { Router } from 'express'
import { authController } from '../controllers/auth.controller.js'

const router = Router()

// Public auth routes
router.post('/register', authController.register)
router.post('/login', authController.login)
router.post('/logout', authController.logout)
router.post('/forgot-password', authController.forgotPassword)
router.post('/reset-password', authController.resetPassword)

// Account / profile / settings routes
router.get('/me', authController.getMe)
router.patch('/me', authController.updateMe)
router.post('/change-email', authController.changeEmail)
router.post('/change-password', authController.changePassword)
router.delete('/me', authController.deleteMe)

export default router
