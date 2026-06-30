import pool from '../config/db.js'

export const History = {
  async getByUser(userId) {
    const [rows] = await pool.query(
      `SELECT h.*, r.name, r.cover_image, r.category, r.area, r.overall_score
       FROM history h JOIN restaurants r ON h.restaurant_id = r.id
       WHERE h.user_id = ?
       ORDER BY h.viewed_at DESC
       LIMIT 50`,
      [userId]
    )
    return rows
  },

  async add(userId, restaurantId) {
    const [existing] = await pool.query('SELECT id FROM history WHERE user_id = ? AND restaurant_id = ?', [userId, restaurantId])
    if (existing.length > 0) {
      await pool.query('UPDATE history SET viewed_at = CURRENT_TIMESTAMP WHERE user_id = ? AND restaurant_id = ?', [userId, restaurantId])
    } else {
      await pool.query('INSERT INTO history (user_id, restaurant_id) VALUES (?, ?)', [userId, restaurantId])
    }
  }
}
