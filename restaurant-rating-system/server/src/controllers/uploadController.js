import { config } from '../config/index.js'

export function uploadImage(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ error: '请上传图片文件' })
    const url = `/uploads/${req.file.filename}`
    res.json({ url })
  } catch (err) {
    next(err)
  }
}
