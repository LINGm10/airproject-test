import pool from '../config/db.js'
import { Review } from '../models/Review.js'
import { calculateOverall } from '../utils/rating.js'

export async function getByRestaurant(req, res, next) {
  try {
    const reviews = await Review.getByRestaurant(req.params.id)
    res.json({ reviews })
  } catch (err) {
    next(err)
  }
}

export async function getByUser(req, res, next) {
  try {
    const reviews = await Review.getByUser(req.user.id)
    res.json({ reviews })
  } catch (err) {
    next(err)
  }
}

export async function create(req, res, next) {
  try {
    const { restaurantId, taste, environment, service, value, content, images, mealDate, tags } = req.body
    if (await Review.hasReviewed(req.user.id, restaurantId)) {
      return res.status(409).json({ error: '您已评价过该餐厅' })
    }
    const overall = calculateOverall({ taste, environment, service, value })
    const review = await Review.create({
      restaurantId, userId: req.user.id, taste, environment, service, value, overall, content, images, mealDate, tags
    })
    await Review.recalculateRestaurantScores(restaurantId)
    res.status(201).json({ review })
  } catch (err) {
    next(err)
  }
}

export async function update(req, res, next) {
  try {
    const review = await Review.findById(req.params.id)
    if (!review) return res.status(404).json({ error: '评价不存在' })
    if (review.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: '无权修改此评价' })
    }
    const data = { ...req.body }
    if (data.taste !== undefined && data.environment !== undefined && data.service !== undefined && data.value !== undefined) {
      data.overall = calculateOverall({ taste: data.taste, environment: data.environment, service: data.service, value: data.value })
    }
    const updated = await Review.update(req.params.id, data)
    await Review.recalculateRestaurantScores(review.restaurant_id)
    res.json({ review: updated })
  } catch (err) {
    next(err)
  }
}

export async function remove(req, res, next) {
  try {
    const review = await Review.findById(req.params.id)
    if (!review) return res.status(404).json({ error: '评价不存在' })
    if (review.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: '无权删除此评价' })
    }
    const restaurantId = review.restaurant_id
    await Review.delete(req.params.id)
    await Review.recalculateRestaurantScores(restaurantId)
    res.json({ message: '删除成功' })
  } catch (err) {
    next(err)
  }
}

export async function toggleLike(req, res, next) {
  try {
    const review = await Review.findById(req.params.id)
    if (!review) return res.status(404).json({ error: '评价不存在' })

    const [existing] = await pool.query(
      'SELECT id FROM likes WHERE user_id = ? AND review_id = ?',
      [req.user.id, req.params.id]
    )

    if (existing.length > 0) {
      await pool.query('DELETE FROM likes WHERE user_id = ? AND review_id = ?', [req.user.id, req.params.id])
      await pool.query('UPDATE reviews SET likes = GREATEST(likes - 1, 0) WHERE id = ?', [req.params.id])
      res.json({ liked: false })
    } else {
      await pool.query('INSERT INTO likes (user_id, review_id) VALUES (?, ?)', [req.user.id, req.params.id])
      await pool.query('UPDATE reviews SET likes = likes + 1 WHERE id = ?', [req.params.id])
      res.json({ liked: true })
    }
  } catch (err) {
    next(err)
  }
}

export async function getPending(req, res, next) {
  try {
    const reviews = await Review.getPending()
    res.json({ reviews })
  } catch (err) {
    next(err)
  }
}

export async function updateStatus(req, res, next) {
  try {
    const { status } = req.body
    if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ error: '无效的状态' })
    const review = await Review.updateStatus(req.params.id, status)
    if (!review) return res.status(404).json({ error: '评价不存在' })
    if (status === 'approved') {
      await Review.recalculateRestaurantScores(review.restaurant_id)
    }
    res.json({ review })
  } catch (err) {
    next(err)
  }
}
