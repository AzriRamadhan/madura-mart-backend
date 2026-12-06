const fs = require('fs/promises');
const path = require('path');
const ProdukModel = require('../models/produk.model');
const KategoriModel = require('../models/kategori.model');
const AppError = require('../utils/AppError');
const { UPLOAD_DIR } = require('../middleware/upload');
const {
  deleteProductImage,
  isProductImagePublicId,
} = require('../config/cloudinary');

const deleteImages = async (images) => {
  await Promise.all(
    images.map(async (image) => {
      if (isProductImagePublicId(image)) {
        await deleteProductImage(image);
        return;
      }

      try {
        await fs.unlink(path.join(UPLOAD_DIR, path.basename(image)));
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
    }),
  );
};

const ensureKategori = async (id) => {
  if (!(await KategoriModel.findById(id))) {
    throw new AppError('Validasi gagal', 422, [{ field: 'id_kategori', message: 'Kategori tidak ditemukan' }]);
  }
};

module.exports = {
  async list({ search, id_kategori, page, limit }) {
    const { rows, total } = await ProdukModel.findAll({ search, id_kategori, limit, offset: (page - 1) * limit });
    return { rows, meta: { page, limit, total, total_pages: Math.ceil(total / limit) } };
  },

  async detail(id) {
    const p = await ProdukModel.findById(id);
    if (!p) throw new AppError('Produk tidak ditemukan', 404);
    return p;
  },

  async create(data, id_user) {
    await ensureKategori(data.id_kategori);
    const id = await ProdukModel.create({ ...data, id_user });
    return ProdukModel.findById(id);
  },

  async update(id, data) {
    if (!(await ProdukModel.findById(id))) throw new AppError('Produk tidak ditemukan', 404);
    await ensureKategori(data.id_kategori);
    // data.gambar === undefined -> gambar tidak diubah; null -> gambar dihapus
    const replaced = await ProdukModel.update(id, data);
    await deleteImages(replaced);
    return ProdukModel.findById(id);
  },

  async remove(id) {
    if (!(await ProdukModel.findById(id))) throw new AppError('Produk tidak ditemukan', 404);
    const files = await ProdukModel.imageFiles(id);
    await ProdukModel.remove(id);
    await deleteImages(files);
  },
};
