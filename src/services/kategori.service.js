const KategoriModel = require('../models/kategori.model');
const AppError = require('../utils/AppError');

module.exports = {
  list: () => KategoriModel.findAll(),
  async detail(id) {
    const k = await KategoriModel.findById(id);
    if (!k) throw new AppError('Kategori tidak ditemukan', 404);
    return k;
  },
  async create(data) {
    return KategoriModel.findById(await KategoriModel.create(data));
  },
  async update(id, data) {
    if (!(await KategoriModel.update(id, data)) && !(await KategoriModel.findById(id))) {
      throw new AppError('Kategori tidak ditemukan', 404);
    }
    return KategoriModel.findById(id);
  },
  async remove(id) {
    if (!(await KategoriModel.remove(id))) throw new AppError('Kategori tidak ditemukan', 404);
  },
};
