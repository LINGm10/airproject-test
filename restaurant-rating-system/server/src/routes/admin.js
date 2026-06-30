import { Router } from 'express'
import { getUserList, toggleUserStatus, getStats, getScoreDistribution, getReviewTrend } from '../controllers/adminController.js'
import { auth } from '../middleware/auth.js'
import { admin } from '../middleware/admin.js'

const router = Router()

router.get('/users', auth, admin, getUserList)
router.patch('/users/:id/disable', auth, admin, toggleUserStatus)
router.get('/stats', auth, admin, getStats)
router.get('/score-distribution', auth, admin, getScoreDistribution)
router.get('/review-trend', auth, admin, getReviewTrend)

export default router
