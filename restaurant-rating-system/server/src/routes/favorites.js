import { Router } from 'express'
import { getFavorites, addFavorite, removeFavorite, getHistory, addHistory } from '../controllers/favoriteController.js'
import { auth } from '../middleware/auth.js'

const router = Router()

router.get('/', auth, getFavorites)
router.post('/', auth, addFavorite)
router.delete('/:restaurantId', auth, removeFavorite)
router.get('/history', auth, getHistory)
router.post('/history', auth, addHistory)

export default router
