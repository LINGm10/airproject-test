import bcrypt from 'bcrypt'
import { User } from '../models/User.js'
import { signToken } from '../utils/jwt.js'
import { isValidEmail, isValidUsername, isValidPassword } from '../utils/validator.js'

export async function register(req, res, next) {
  try {
    const { username, email, password } = req.body
    if (!isValidUsername(username)) return res.status(400).json({ error: '用户名需要2-20个字符' })
    if (!isValidEmail(email)) return res.status(400).json({ error: '邮箱格式不正确' })
    if (!isValidPassword(password)) return res.status(400).json({ error: '密码至少6个字符' })

    if (await User.findByUsername(username)) return res.status(409).json({ error: '用户名已被注册' })
    if (await User.findByEmail(email)) return res.status(409).json({ error: '邮箱已被注册' })

    const hashedPassword = await bcrypt.hash(password, 10)
    const id = await User.create({ username, email, password: hashedPassword })
    const user = await User.findById(id)
    const token = signToken({ id: user.id, role: user.role })

    res.status(201).json({ token, user })
  } catch (err) {
    next(err)
  }
}

export async function login(req, res, next) {
  try {
    const { username, password } = req.body
    const user = await User.findByUsername(username)
    if (!user) return res.status(401).json({ error: '用户名或密码错误' })
    if (user.is_disabled) return res.status(403).json({ error: '账号已被禁用' })

    const valid = await bcrypt.compare(password, user.password)
    if (!valid) return res.status(401).json({ error: '用户名或密码错误' })

    const token = signToken({ id: user.id, role: user.role })
    const { password: _, ...userInfo } = user
    res.json({ token, user: userInfo })
  } catch (err) {
    next(err)
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user.id)
    if (!user) return res.status(404).json({ error: '用户不存在' })
    res.json({ user })
  } catch (err) {
    next(err)
  }
}

export async function updateProfile(req, res, next) {
  try {
    const user = await User.updateProfile(req.user.id, req.body)
    res.json({ user })
  } catch (err) {
    next(err)
  }
}

export async function updatePassword(req, res, next) {
  try {
    const { oldPassword, newPassword } = req.body
    if (!isValidPassword(newPassword)) return res.status(400).json({ error: '新密码至少6个字符' })

    const user = await User.findByUsername(req.user.username)
    const valid = await bcrypt.compare(oldPassword, user.password)
    if (!valid) return res.status(401).json({ error: '原密码错误' })

    const hashed = await bcrypt.hash(newPassword, 10)
    await User.updatePassword(req.user.id, hashed)
    res.json({ message: '密码修改成功' })
  } catch (err) {
    next(err)
  }
}
