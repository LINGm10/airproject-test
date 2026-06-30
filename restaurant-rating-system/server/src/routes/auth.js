import { Router } from 'express'
import { register, login, getMe, updateProfile, updatePassword } from '../controllers/authController.js'
import { auth } from '../middleware/auth.js'

const router = Router()

router.post('/register', register)
router.post('/login', login)
router.get('/me', auth, getMe)
router.put('/profile', auth, updateProfile)
router.put('/password', auth, updatePassword)

export default router
