const db = require('../config/db');
const AppError = require('../utils/AppError');

const ORDER_SELECT = `
  SELECT p.id_pesanan, p.id_user, u.nama AS nama_pelanggan, u.email,
         p.nomor_hp, p.alamat_pengiriman, p.metode_pembayaran, p.status,
         p.total_harga, p.created_at, p.updated_at
  FROM pesanan p
  JOIN users u ON u.id_user = p.id_user`;

async function addItems(conn, orders) {
  if (orders.length === 0) return orders;
  const placeholders = orders.map(() => '?').join(', ');
  const [items] = await conn.execute(
    `SELECT id_pesanan, id_produk, nama_produk, harga_satuan, jumlah, subtotal
     FROM detail_pesanan WHERE id_pesanan IN (${placeholders})
     ORDER BY id_detail`,
    orders.map((order) => order.id_pesanan),
  );
  const itemsByOrder = new Map(orders.map((order) => [order.id_pesanan, []]));
  for (const item of items) {
    itemsByOrder.get(item.id_pesanan).push(item);
  }
  return orders.map((order) => ({
    ...order,
    items: itemsByOrder.get(order.id_pesanan),
  }));
}

module.exports = {
  async findAll({ userId, isAdmin, page, limit }) {
    const where = isAdmin ? '' : ' WHERE p.id_user = ?';
    const values = isAdmin ? [] : [userId];
    const [orders] = await db.execute(
      `${ORDER_SELECT}${where} ORDER BY p.created_at DESC, p.id_pesanan DESC LIMIT ? OFFSET ?`,
      [...values, limit, (page - 1) * limit],
    );
    const [count] = await db.execute(
      `SELECT COUNT(*) AS total FROM pesanan p${where}`,
      values,
    );
    return {
      orders: await addItems(db, orders),
      total: count[0].total,
    };
  },

  async findById(id) {
    const [orders] = await db.execute(
      `${ORDER_SELECT} WHERE p.id_pesanan = ?`,
      [id],
    );
    if (orders.length === 0) return null;
    return (await addItems(db, orders))[0];
  },

  async create({ userId, phone, address, paymentMethod, products }) {
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      const ids = products.map((item) => item.id_produk).sort((a, b) => a - b);
      const placeholders = ids.map(() => '?').join(', ');
      const [lockedProducts] = await conn.execute(
        `SELECT id_produk, nama_produk, harga, stok
         FROM produk WHERE id_produk IN (${placeholders})
         ORDER BY id_produk FOR UPDATE`,
        ids,
      );
      const productsById = new Map(
        lockedProducts.map((product) => [product.id_produk, product]),
      );

      for (const item of products) {
        const product = productsById.get(item.id_produk);
        if (!product) {
          throw new AppError(
            `Produk dengan ID ${item.id_produk} tidak ditemukan.`,
            422,
          );
        }
        if (product.stok < item.jumlah) {
          throw new AppError(
            `Stok ${product.nama_produk} tidak mencukupi.`,
            409,
          );
        }
      }

      const pricedProducts = products.map((item) => {
        const product = productsById.get(item.id_produk);
        const priceInCents = Math.round(Number(product.harga) * 100);
        return {
          ...item,
          nama_produk: product.nama_produk,
          harga_satuan: priceInCents / 100,
          subtotal: (priceInCents * item.jumlah) / 100,
        };
      });
      const total = pricedProducts.reduce((sum, item) => sum + item.subtotal, 0);
      const [result] = await conn.execute(
        `INSERT INTO pesanan
         (id_user, nomor_hp, alamat_pengiriman, metode_pembayaran, total_harga)
         VALUES (?, ?, ?, ?, ?)`,
        [userId, phone, address, paymentMethod, total],
      );

      for (const item of pricedProducts) {
        await conn.execute(
          `INSERT INTO detail_pesanan
           (id_pesanan, id_produk, nama_produk, harga_satuan, jumlah, subtotal)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            result.insertId,
            item.id_produk,
            item.nama_produk,
            item.harga_satuan,
            item.jumlah,
            item.subtotal,
          ],
        );
        await conn.execute(
          'UPDATE produk SET stok = stok - ? WHERE id_produk = ?',
          [item.jumlah, item.id_produk],
        );
      }

      await conn.commit();
      return result.insertId;
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  },

  async updateStatus(id, status, expectedUserId) {
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      const [orders] = await conn.execute(
        'SELECT id_user, status FROM pesanan WHERE id_pesanan = ? FOR UPDATE',
        [id],
      );
      if (orders.length === 0) {
        throw new AppError('Pesanan tidak ditemukan.', 404);
      }

      const order = orders[0];
      if (expectedUserId != null && order.id_user !== expectedUserId) {
        throw new AppError('Anda tidak memiliki akses ke pesanan ini.', 403);
      }
      const currentStatus = order.status;
      if (expectedUserId != null && currentStatus !== 'Menunggu') {
        throw new AppError(
          'Pesanan hanya dapat dibatalkan sebelum diproses.',
          409,
        );
      }
      if (currentStatus === status) {
        await conn.commit();
        return;
      }
      const allowedNextStatuses = {
        Menunggu: ['Diproses', 'Selesai', 'Dibatalkan'],
        Diproses: ['Selesai', 'Dibatalkan'],
        Selesai: [],
        Dibatalkan: [],
      };
      if (!allowedNextStatuses[currentStatus]?.includes(status)) {
        throw new AppError(
          `Status ${currentStatus} tidak dapat diubah menjadi ${status}.`,
          409,
        );
      }

      if (status === 'Dibatalkan') {
        const [items] = await conn.execute(
          `SELECT id_produk, jumlah FROM detail_pesanan
           WHERE id_pesanan = ? AND id_produk IS NOT NULL`,
          [id],
        );
        for (const item of items) {
          await conn.execute(
            'UPDATE produk SET stok = stok + ? WHERE id_produk = ?',
            [item.jumlah, item.id_produk],
          );
        }
      }
      await conn.execute(
        'UPDATE pesanan SET status = ? WHERE id_pesanan = ?',
        [status, id],
      );
      await conn.commit();
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  },
};
