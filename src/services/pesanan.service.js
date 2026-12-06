const AppError = require('../utils/AppError');
const PesananModel = require('../models/pesanan.model');

const PAYMENT_METHODS = ['tunai', 'transfer', 'qris'];
const ORDER_STATUSES = ['Menunggu', 'Diproses', 'Selesai', 'Dibatalkan'];

module.exports = {
  async list({ userId, isAdmin, page, limit }) {
    const { orders, total } = await PesananModel.findAll({
      userId,
      isAdmin,
      page,
      limit,
    });
    return {
      orders,
      meta: { page, limit, total, total_pages: Math.ceil(total / limit) },
    };
  },

  async detail(id, user) {
    const order = await PesananModel.findById(id);
    if (!order) throw new AppError('Pesanan tidak ditemukan.', 404);
    if (user.role !== 'admin' && order.id_user !== user.id_user) {
      throw new AppError('Anda tidak memiliki akses ke pesanan ini.', 403);
    }
    return order;
  },

  async create(data, userId) {
    if (!PAYMENT_METHODS.includes(data.metode_pembayaran)) {
      throw new AppError('Metode pembayaran tidak valid.', 422);
    }
    const quantities = new Map();
    for (const item of data.items) {
      quantities.set(
        item.id_produk,
        (quantities.get(item.id_produk) || 0) + item.jumlah,
      );
    }
    if ([...quantities.values()].some((quantity) => quantity > 99)) {
      throw new AppError('Jumlah produk maksimal 99 per produk.', 422);
    }

    const id = await PesananModel.create({
      userId,
      phone: data.nomor_hp,
      address: data.alamat_pengiriman,
      paymentMethod: data.metode_pembayaran,
      products: [...quantities].map(([id_produk, jumlah]) => ({
        id_produk,
        jumlah,
      })),
    });
    return PesananModel.findById(id);
  },

  async updateStatus(id, status) {
    if (!ORDER_STATUSES.includes(status)) {
      throw new AppError('Status pesanan tidak valid.', 422);
    }
    await PesananModel.updateStatus(id, status);
    return PesananModel.findById(id);
  },

  async cancel(id, userId) {
    await PesananModel.updateStatus(id, 'Dibatalkan', userId);
    return PesananModel.findById(id);
  },
};
