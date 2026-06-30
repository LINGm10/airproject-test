import pool from '../config/db.js'

export const Favorite = {
  async getByUser(userId) {
    const [rows] = await pool.query(
      `SELECT f.*, r.name, r.cover_image, r.category, r.area, r.overall_score, r.avg_price
       FROM favorites f JOIN restaurants r ON f.restaurant_id = r.id
       WHERE f.user_id = ?
       ORDER BY f.created_at DESC`,
      [userId]
    )
    return rows
  },

  async isFavorited(userId, restaurantId) {
    const [rows] = await pool.query('SELECT id FROM favorites WHERE user_id = ? AND restaurant_id = ?', [userId, restaurantId])
    return rows.length > 0
  },

  async add(userId, restaurantId) {
    if (await this.isFavorited(userId, restaurantId)) return false
    await pool.query('INSERT INTO favorites (user_id, restaurant_id) VALUES (?, ?)', [userId, restaurantId])
    return true
  },

  async remove(userId, restaurantId) {
    const [result] = await pool.query('DELETE FROM favorites WHERE user_id = ? AND restaurant_id = ?', [userId, restaurantId])
    return result.affectedRows > 0
  }
}
