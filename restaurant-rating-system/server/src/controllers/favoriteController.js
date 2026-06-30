import { Favorite } from '../models/Favorite.js'
import { History } from '../models/History.js'

export async function getFavorites(req, res, next) {
  try {
    const favorites = await Favorite.getByUser(req.user.id)
    res.json({ favorites })
  } catch (err) {
    next(err)
  }
}

export async function addFavorite(req, res, next) {
  try {
    const { restaurantId } = req.body
    const added = await Favorite.add(req.user.id, restaurantId)
    if (!added) return res.status(409).json({ error: '已收藏该餐厅' })
    res.json({ message: '收藏成功' })
  } catch (err) {
    next(err)
  }
}

export async function removeFavorite(req, res, next) {
  try {
    const removed = await Favorite.remove(req.user.id, req.params.restaurantId)
    if (!removed) return res.status(404).json({ error: '收藏不存在' })
    res.json({ message: '取消收藏成功' })
  } catch (err) {
    next(err)
  }
}

export async function getHistory(req, res, next) {
  try {
    const history = await History.getByUser(req.user.id)
    res.json({ history })
  } catch (err) {
    next(err)
  }
}

export async function addHistory(req, res, next) {
  try {
    const { restaurantId } = req.body
    await History.add(req.user.id, restaurantId)
    res.json({ message: 'ok' })
  } catch (err) {
    next(err)
  }
}
