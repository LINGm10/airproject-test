import pool from '../config/db.js'
import { User } from '../models/User.js'

export async function getUserList(req, res, next) {
  try {
    const users = await User.findAll()
    res.json({ users })
  } catch (err) {
    next(err)
  }
}

export async function toggleUserStatus(req, res, next) {
  try {
    const user = await User.toggleDisable(req.params.id)
    if (!user) return res.status(404).json({ error: '用户不存在' })
    res.json({ user })
  } catch (err) {
    next(err)
  }
}

export async function getStats(req, res, next) {
  try {
    const [[{ totalUsers }]] = await pool.query("SELECT COUNT(*) as totalUsers FROM users WHERE role = 'user'")
    const [[{ totalReviews }]] = await pool.query("SELECT COUNT(*) as totalReviews FROM reviews")
    const [[{ avgScore }]] = await pool.query("SELECT AVG(overall_score) as avgScore FROM reviews WHERE status = 'approved'")
    const [[{ pendingReviews }]] = await pool.query("SELECT COUNT(*) as pendingReviews FROM reviews WHERE status = 'pending'")
    const [[{ totalRestaurants }]] = await pool.query("SELECT COUNT(*) as totalRestaurants FROM restaurants")

    res.json({
      stats: {
        totalUsers,
        totalReviews,
        avgScore: avgScore ? Number(Number(avgScore).toFixed(1)) : 0,
        pendingReviews,
        totalRestaurants
      }
    })
  } catch (err) {
    next(err)
  }
}

export async function getScoreDistribution(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT
        SUM(CASE WHEN overall_score <= 1 THEN 1 ELSE 0 END) as s1,
        SUM(CASE WHEN overall_score > 1 AND overall_score <= 2 THEN 1 ELSE 0 END) as s2,
        SUM(CASE WHEN overall_score > 2 AND overall_score <= 3 THEN 1 ELSE 0 END) as s3,
        SUM(CASE WHEN overall_score > 3 AND overall_score <= 4 THEN 1 ELSE 0 END) as s4,
        SUM(CASE WHEN overall_score > 4 THEN 1 ELSE 0 END) as s5
       FROM reviews WHERE status = 'approved'`
    )
    const d = rows[0]
    res.json({
      distribution: [
        { name: '1星', value: d.s1 || 0 },
        { name: '2星', value: d.s2 || 0 },
        { name: '3星', value: d.s3 || 0 },
        { name: '4星', value: d.s4 || 0 },
        { name: '5星', value: d.s5 || 0 }
      ]
    })
  } catch (err) {
    next(err)
  }
}

export async function getReviewTrend(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT DATE(created_at) as date, COUNT(*) as count
       FROM reviews
       WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
       GROUP BY DATE(created_at)
       ORDER BY date ASC`
    )
    const trend = []
    for (let i = 29; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const label = `${d.getMonth() + 1}/${d.getDate()}`
      const dateStr = d.toISOString().split('T')[0]
      const found = rows.find(r => {
        const rDate = new Date(r.date)
        return rDate.toISOString().split('T')[0] === dateStr
      })
      trend.push({ date: label, count: found ? found.count : 0 })
    }
    res.json({ trend })
  } catch (err) {
    next(err)
  }
}
