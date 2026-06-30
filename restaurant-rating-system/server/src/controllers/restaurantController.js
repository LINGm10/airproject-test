import { Restaurant } from '../models/Restaurant.js'

export async function getList(req, res, next) {
  try {
    const result = await Restaurant.getList(req.query)
    res.json(result)
  } catch (err) {
    next(err)
  }
}

export async function getById(req, res, next) {
  try {
    const restaurant = await Restaurant.getById(req.params.id)
    if (!restaurant) return res.status(404).json({ error: '餐厅不存在' })
    res.json({ restaurant })
  } catch (err) {
    next(err)
  }
}

export async function create(req, res, next) {
  try {
    const restaurant = await Restaurant.create(req.body)
    res.status(201).json({ restaurant })
  } catch (err) {
    next(err)
  }
}

export async function update(req, res, next) {
  try {
    const restaurant = await Restaurant.update(req.params.id, req.body)
    if (!restaurant) return res.status(404).json({ error: '餐厅不存在' })
    res.json({ restaurant })
  } catch (err) {
    next(err)
  }
}

export async function remove(req, res, next) {
  try {
    const deleted = await Restaurant.delete(req.params.id)
    if (!deleted) return res.status(404).json({ error: '餐厅不存在' })
    res.json({ message: '删除成功' })
  } catch (err) {
    next(err)
  }
}

export async function toggleShelf(req, res, next) {
  try {
    const restaurant = await Restaurant.toggleShelf(req.params.id)
    if (!restaurant) return res.status(404).json({ error: '餐厅不存在' })
    res.json({ restaurant })
  } catch (err) {
    next(err)
  }
}
