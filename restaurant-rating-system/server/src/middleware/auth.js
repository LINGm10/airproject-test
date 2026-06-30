import { verifyToken } from '../utils/jwt.js'

export function auth(req, res, next) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: '未提供认证令牌' })
  }
  try {
    const decoded = verifyToken(header.slice(7))
    req.user = decoded
    next()
  } catch {
    res.status(401).json({ error: '认证令牌无效或已过期' })
  }
}
