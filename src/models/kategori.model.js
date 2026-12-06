const db = require('../config/db');

module.exports = {
  async findAll() {
    const [rows] = await db.execute(`
      SELECT k.*, COUNT(p.id_produk) AS jumlah_produk
      FROM kategori k LEFT JOIN produk p ON p.id_kategori = k.id_kategori
      GROUP BY k.id_kategori ORDER BY k.nama_kategori`);
    return rows;
  },
  async findById(id) {
    const [rows] = await db.execute('SELECT * FROM kategori WHERE id_kategori = ?', [id]);
    return rows[0] || null;
  },
  async create({ nama_kategori, deskripsi }) {
    const [r] = await db.execute('INSERT INTO kategori (nama_kategori, deskripsi) VALUES (?, ?)',
      [nama_kategori, deskripsi ?? null]);
    return r.insertId;
  },
  async update(id, { nama_kategori, deskripsi }) {
    const [r] = await db.execute('UPDATE kategori SET nama_kategori = ?, deskripsi = ? WHERE id_kategori = ?',
      [nama_kategori, deskripsi ?? null, id]);
    return r.affectedRows;
  },
  async remove(id) {
    const [r] = await db.execute('DELETE FROM kategori WHERE id_kategori = ?', [id]);
    return r.affectedRows;
  },
  async count() {
    const [rows] = await db.execute('SELECT COUNT(*) AS total FROM kategori');
    return rows[0].total;
  },
};
