import { Router } from 'express'
import { upload } from '../middleware/upload.js'
import { uploadImage } from '../controllers/uploadController.js'
import { auth } from '../middleware/auth.js'

const router = Router()

router.post('/image', auth, upload.single('image'), uploadImage)

export default router
