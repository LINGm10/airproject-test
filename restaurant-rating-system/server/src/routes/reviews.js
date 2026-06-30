import { Router } from 'express'
import {
  getByRestaurant, getByUser, create, update, remove,
  toggleLike, getPending, updateStatus
} from '../controllers/reviewController.js'
import { auth } from '../middleware/auth.js'
import { admin } from '../middleware/admin.js'

const router = Router()

router.get('/pending', auth, admin, getPending)
router.get('/user', auth, getByUser)
router.post('/', auth, create)
router.put('/:id', auth, update)
router.delete('/:id', auth, remove)
router.post('/:id/like', auth, toggleLike)
router.patch('/:id/status', auth, admin, updateStatus)
router.get('/restaurant/:id', getByRestaurant)

export default router
