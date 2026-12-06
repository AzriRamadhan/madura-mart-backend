const ProdukModel = require('../models/produk.model');
const KategoriModel = require('../models/kategori.model');
const UserModel = require('../models/user.model');

module.exports = {
  async stats() {
    const threshold = Number(process.env.STOK_RENDAH) || 10;
    const [total_produk, total_kategori, total_pengguna, jumlah_stok_rendah, produk_stok_rendah] =
      await Promise.all([
        ProdukModel.count(), KategoriModel.count(), UserModel.count(),
        ProdukModel.countLowStock(threshold), ProdukModel.lowStock(threshold, 10),
      ]);
    return { total_produk, total_kategori, total_pengguna, batas_stok_rendah: threshold,
      jumlah_stok_rendah, produk_stok_rendah };
  },
};
