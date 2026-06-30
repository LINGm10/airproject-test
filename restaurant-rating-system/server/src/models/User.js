import pool from '../config/db.js'

export const User = {
  async findByUsername(username) {
    const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username])
    return rows[0] || null
  },

  async findByEmail(email) {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email])
    return rows[0] || null
  },

  async findById(id) {
    const [rows] = await pool.query('SELECT id, username, email, avatar, role, is_disabled, created_at FROM users WHERE id = ?', [id])
    return rows[0] || null
  },

  async create({ username, email, password }) {
    const [result] = await pool.query(
      'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
      [username, email, password]
    )
    return result.insertId
  },

  async updateProfile(id, data) {
    const fields = []
    const values = []
    if (data.username !== undefined) { fields.push('username = ?'); values.push(data.username) }
    if (data.avatar !== undefined) { fields.push('avatar = ?'); values.push(data.avatar) }
    if (fields.length === 0) return null
    values.push(id)
    await pool.query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values)
    return this.findById(id)
  },

  async updatePassword(id, hashedPassword) {
    await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, id])
  },

  async findAll() {
    const [rows] = await pool.query('SELECT id, username, email, avatar, role, is_disabled, created_at FROM users ORDER BY created_at DESC')
    return rows
  },

  async toggleDisable(id) {
    await pool.query('UPDATE users SET is_disabled = !is_disabled WHERE id = ?', [id])
    return this.findById(id)
  }
}
