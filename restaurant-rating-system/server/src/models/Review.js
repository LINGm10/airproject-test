import pool from '../config/db.js'

export const Review = {
  async getByRestaurant(restaurantId) {
    const [rows] = await pool.query(
      `SELECT r.*, u.username, u.avatar as user_avatar
       FROM reviews r JOIN users u ON r.user_id = u.id
       WHERE r.restaurant_id = ? AND r.status = 'approved'
       ORDER BY r.created_at DESC`,
      [restaurantId]
    )
    return rows
  },

  async getByUser(userId) {
    const [rows] = await pool.query(
      `SELECT r.*, res.name as restaurant_name
       FROM reviews r JOIN restaurants res ON r.restaurant_id = res.id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC`,
      [userId]
    )
    return rows
  },

  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM reviews WHERE id = ?', [id])
    return rows[0] || null
  },

  async create(data) {
    const { restaurantId, userId, taste, environment, service, value, overall, content, images, mealDate, tags } = data
    const [result] = await pool.query(
      `INSERT INTO reviews (restaurant_id, user_id, taste_score, environment_score, service_score, value_score, overall_score, content, images, meal_date, tags)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [restaurantId, userId, taste, environment, service, value, overall, content, JSON.stringify(images || []), mealDate || null, JSON.stringify(tags || {})]
    )
    return this.findById(result.insertId)
  },

  async update(id, data) {
    const fields = []
    const values = []
    if (data.content !== undefined) { fields.push('content = ?'); values.push(data.content) }
    if (data.images !== undefined) { fields.push('images = ?'); values.push(JSON.stringify(data.images)) }
    if (data.tags !== undefined) { fields.push('tags = ?'); values.push(JSON.stringify(data.tags)) }
    if (data.taste !== undefined) { fields.push('taste_score = ?'); values.push(data.taste) }
    if (data.environment !== undefined) { fields.push('environment_score = ?'); values.push(data.environment) }
    if (data.service !== undefined) { fields.push('service_score = ?'); values.push(data.service) }
    if (data.value !== undefined) { fields.push('value_score = ?'); values.push(data.value) }
    if (data.overall !== undefined) { fields.push('overall_score = ?'); values.push(data.overall) }
    if (fields.length === 0) return null
    values.push(id)
    await pool.query(`UPDATE reviews SET ${fields.join(', ')} WHERE id = ?`, values)
    return this.findById(id)
  },

  async delete(id) {
    const [result] = await pool.query('DELETE FROM reviews WHERE id = ?', [id])
    return result.affectedRows > 0
  },

  async getPending() {
    const [rows] = await pool.query(
      `SELECT r.*, u.username, res.name as restaurant_name
       FROM reviews r JOIN users u ON r.user_id = u.id JOIN restaurants res ON r.restaurant_id = res.id
       WHERE r.status = 'pending'
       ORDER BY r.created_at DESC`
    )
    return rows
  },

  async updateStatus(id, status) {
    await pool.query("UPDATE reviews SET status = ? WHERE id = ?", [status, id])
    return this.findById(id)
  },

  async hasReviewed(userId, restaurantId) {
    const [rows] = await pool.query('SELECT id FROM reviews WHERE user_id = ? AND restaurant_id = ?', [userId, restaurantId])
    return rows.length > 0
  },

  async recalculateRestaurantScores(restaurantId) {
    const [rows] = await pool.query(
      `SELECT AVG(taste_score) as taste, AVG(environment_score) as env, AVG(service_score) as svc,
              AVG(value_score) as val, AVG(overall_score) as overall, COUNT(*) as count
       FROM reviews WHERE restaurant_id = ? AND status = 'approved'`,
      [restaurantId]
    )
    const { taste, env, svc, val, overall, count } = rows[0]
    await pool.query(
      `UPDATE restaurants SET taste_score = ?, environment_score = ?, service_score = ?, value_score = ?, overall_score = ?, review_count = ? WHERE id = ?`,
      [taste || 0, env || 0, svc || 0, val || 0, overall || 0, count || 0, restaurantId]
    )
  }
}
