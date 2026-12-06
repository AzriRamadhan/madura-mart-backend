const S = require('../services/produk.service');
const asyncHandler = require('../utils/asyncHandler');
const {
  isProductImagePublicId,
  productImageUrl,
} = require('../config/cloudinary');

const withUrl = (req) => (product) => {
  let gambarUrl = null;
  if (product.gambar) {
    gambarUrl = isProductImagePublicId(product.gambar)
      ? productImageUrl(product.gambar)
      : `${req.protocol}://${req.get('host')}/uploads/${encodeURIComponent(product.gambar)}`;
  }
  return { ...product, gambar_url: gambarUrl };
};

exports.list = asyncHandler(async (req, res) => {
  const { rows, meta } = await S.list(req.validatedQuery);
  res.json({ success: true, message: 'Daftar produk', data: rows.map(withUrl(req)), meta });
});
exports.detail = asyncHandler(async (req, res) =>
  res.json({ success: true, message: 'Detail produk', data: withUrl(req)(await S.detail(req.params.id)) }));
exports.create = asyncHandler(async (req, res) =>
  res.status(201).json({ success: true, message: 'Produk berhasil ditambahkan',
    data: withUrl(req)(await S.create(req.body, req.user.id_user)) }));
exports.update = asyncHandler(async (req, res) =>
  res.json({ success: true, message: 'Produk berhasil diperbarui',
    data: withUrl(req)(await S.update(req.params.id, req.body)) }));
exports.remove = asyncHandler(async (req, res) => {
  await S.remove(req.params.id);
  res.json({ success: true, message: 'Produk berhasil dihapus' });
});
