const S = require('../services/kategori.service');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (req, res) =>
  res.json({ success: true, message: 'Daftar kategori', data: await S.list() }));
exports.detail = asyncHandler(async (req, res) =>
  res.json({ success: true, message: 'Detail kategori', data: await S.detail(req.params.id) }));
exports.create = asyncHandler(async (req, res) =>
  res.status(201).json({ success: true, message: 'Kategori berhasil ditambahkan', data: await S.create(req.body) }));
exports.update = asyncHandler(async (req, res) =>
  res.json({ success: true, message: 'Kategori berhasil diperbarui', data: await S.update(req.params.id, req.body) }));
exports.remove = asyncHandler(async (req, res) => {
  await S.remove(req.params.id);
  res.json({ success: true, message: 'Kategori berhasil dihapus' });
});
