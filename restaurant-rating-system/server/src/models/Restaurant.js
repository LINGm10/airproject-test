import pool from '../config/db.js'

export const Restaurant = {
  async getList({ page = 1, pageSize = 10, keyword = '', category = '', area = '', sortBy = 'default' }) {
    let where = 'WHERE is_on_shelf = 1'
    const params = []

    if (keyword) {
      where += ' AND (name LIKE ? OR address LIKE ?)'
      params.push(`%${keyword}%`, `%${keyword}%`)
    }
    if (category) {
      where += ' AND category = ?'
      params.push(category)
    }
    if (area) {
      where += ' AND area = ?'
      params.push(area)
    }

    let orderBy = 'ORDER BY created_at DESC'
    if (sortBy === 'rating') orderBy = 'ORDER BY overall_score DESC'
    else if (sortBy === 'price') orderBy = 'ORDER BY avg_price ASC'
    else if (sortBy === 'reviews') orderBy = 'ORDER BY review_count DESC'

    const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM restaurants ${where}`, params)
    const total = countRows[0].total

    params.push(parseInt(pageSize), (page - 1) * parseInt(pageSize))
    const [rows] = await pool.query(`SELECT * FROM restaurants ${where} ${orderBy} LIMIT ? OFFSET ?`, params)

    return { data: rows, total, page: parseInt(page), pageSize: parseInt(pageSize) }
  },

  async getById(id) {
    const [rows] = await pool.query('SELECT * FROM restaurants WHERE id = ?', [id])
    return rows[0] || null
  },

  async getAll() {
    const [rows] = await pool.query('SELECT * FROM restaurants ORDER BY created_at DESC')
    return rows
  },

  async create(data) {
    const { name, cover_image, images, category, area, address, phone, business_hours, avg_price } = data
    const [result] = await pool.query(
      `INSERT INTO restaurants (name, cover_image, images, category, area, address, phone, business_hours, avg_price)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, cover_image || '', JSON.stringify(images || []), category || '', area || '', address || '', phone || '', business_hours || '', avg_price || 0]
    )
    return this.getById(result.insertId)
  },

  async update(id, data) {
    const fields = []
    const values = []
    const allowedFields = ['name', 'cover_image', 'images', 'category', 'area', 'address', 'phone', 'business_hours', 'avg_price']
    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        fields.push(`${field} = ?`)
        values.push(field === 'images' ? JSON.stringify(data[field]) : data[field])
      }
    }
    if (fields.length === 0) return null
    values.push(id)
    await pool.query(`UPDATE restaurants SET ${fields.join(', ')} WHERE id = ?`, values)
    return this.getById(id)
  },

  async delete(id) {
    const [result] = await pool.query('DELETE FROM restaurants WHERE id = ?', [id])
    return result.affectedRows > 0
  },

  async toggleShelf(id) {
    await pool.query('UPDATE restaurants SET is_on_shelf = !is_on_shelf WHERE id = ?', [id])
    return this.getById(id)
  },

  async updateScores(id, { taste, environment, service, value, overall, reviewCount }) {
    await pool.query(
      'UPDATE restaurants SET taste_score = ?, environment_score = ?, service_score = ?, value_score = ?, overall_score = ?, review_count = ? WHERE id = ?',
      [taste, environment, service, value, overall, reviewCount, id]
    )
  }
}
