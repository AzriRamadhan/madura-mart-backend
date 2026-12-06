const db = require('../config/db');

const SELECT = `
  SELECT p.id_produk, p.id_kategori, k.nama_kategori, p.id_user, p.nama_produk, p.deskripsi,
         p.harga, p.stok, p.created_at, p.updated_at,
         (SELECT g.nama_file FROM gambar_produk g WHERE g.id_produk = p.id_produk
          ORDER BY g.id_gambar LIMIT 1) AS gambar
  FROM produk p JOIN kategori k ON k.id_kategori = p.id_kategori`;

module.exports = {
  async findAll({ search, id_kategori, limit, offset }) {
    const where = [];
    const params = [];
    if (search) { where.push('p.nama_produk LIKE ?'); params.push(`%${search}%`); }
    if (id_kategori) { where.push('p.id_kategori = ?'); params.push(id_kategori); }
    const clause = where.length ? ` WHERE ${where.join(' AND ')}` : '';

    const [rows] = await db.query(`${SELECT}${clause} ORDER BY p.created_at DESC, p.id_produk DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]);
    const [cnt] = await db.query(`SELECT COUNT(*) AS total FROM produk p${clause}`, params);
    return { rows, total: cnt[0].total };
  },

  async findById(id) {
    const [rows] = await db.execute(`${SELECT} WHERE p.id_produk = ?`, [id]);
    return rows[0] || null;
  },

  async create({ id_kategori, id_user, nama_produk, deskripsi, harga, stok, gambar }) {
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      const [r] = await conn.execute(
        `INSERT INTO produk (id_kategori, id_user, nama_produk, deskripsi, harga, stok)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [id_kategori, id_user, nama_produk, deskripsi ?? null, harga, stok]);
      if (gambar) {
        await conn.execute('INSERT INTO gambar_produk (id_produk, nama_file) VALUES (?, ?)', [r.insertId, gambar]);
      }
      await conn.commit();
      return r.insertId;
    } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
  },

  // Mengembalikan daftar file gambar lama yang tergantikan (untuk dihapus dari disk)
  async update(id, { id_kategori, nama_produk, deskripsi, harga, stok, gambar }) {
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      await conn.execute(
        `UPDATE produk SET id_kategori = ?, nama_produk = ?, deskripsi = ?, harga = ?, stok = ?
         WHERE id_produk = ?`,
        [id_kategori, nama_produk, deskripsi ?? null, harga, stok, id]);

      let replaced = [];
      if (gambar !== undefined) {
        const [old] = await conn.execute('SELECT nama_file FROM gambar_produk WHERE id_produk = ?', [id]);
        replaced = old.map((o) => o.nama_file).filter((f) => f !== gambar);
        await conn.execute('DELETE FROM gambar_produk WHERE id_produk = ?', [id]);
        if (gambar) await conn.execute('INSERT INTO gambar_produk (id_produk, nama_file) VALUES (?, ?)', [id, gambar]);
      }
      await conn.commit();
      return replaced;
    } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
  },

  async imageFiles(id) {
    const [rows] = await db.execute('SELECT nama_file FROM gambar_produk WHERE id_produk = ?', [id]);
    return rows.map((r) => r.nama_file);
  },

  async remove(id) {
    const [r] = await db.execute('DELETE FROM produk WHERE id_produk = ?', [id]);
    return r.affectedRows;
  },

  async count() {
    const [rows] = await db.execute('SELECT COUNT(*) AS total FROM produk');
    return rows[0].total;
  },

  async lowStock(threshold, limit = 10) {
    const [rows] = await db.query(`${SELECT} WHERE p.stok <= ? ORDER BY p.stok ASC, p.nama_produk LIMIT ?`,
      [threshold, limit]);
    return rows;
  },

  async countLowStock(threshold) {
    const [rows] = await db.execute('SELECT COUNT(*) AS total FROM produk WHERE stok <= ?', [threshold]);
    return rows[0].total;
  },
};
