import { Router } from 'express'
import { getMe, login, register } from '../controllers/authController'
import { authenticate } from '../middleware/authMiddleware'
import { authRateLimiter } from '../middleware/rateLimitMiddleware'

const router = Router()

router.post('/register', authRateLimiter, register)
router.post('/login', authRateLimiter, login)
router.get('/me', authenticate, getMe)

export default router
