import { Router } from 'express'
import { getList, getById, create, update, remove, toggleShelf } from '../controllers/restaurantController.js'
import { auth } from '../middleware/auth.js'
import { admin } from '../middleware/admin.js'

const router = Router()

router.get('/', getList)
router.get('/:id', getById)
router.post('/', auth, admin, create)
router.put('/:id', auth, admin, update)
router.delete('/:id', auth, admin, remove)
router.patch('/:id/shelf', auth, admin, toggleShelf)

export default router
