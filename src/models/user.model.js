const db = require('../config/db');
const SAFE = 'id_user, nama, email, role, created_at, updated_at';

module.exports = {
  async findByEmail(email) {
    const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
  },
  async findById(id) {
    const [rows] = await db.execute(`SELECT ${SAFE} FROM users WHERE id_user = ?`, [id]);
    return rows[0] || null;
  },
  async create({ nama, email, password, role = 'pengguna' }) {
    const [r] = await db.execute(
      'INSERT INTO users (nama, email, password, role) VALUES (?, ?, ?, ?)',
      [nama, email, password, role]
    );
    return r.insertId;
  },
  async count() {
    const [rows] = await db.execute('SELECT COUNT(*) AS total FROM users');
    return rows[0].total;
  },
};
