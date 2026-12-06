const S = require('../services/dashboard.service');
const asyncHandler = require('../utils/asyncHandler');

exports.stats = asyncHandler(async (req, res) => {
  const data = await S.stats();
  data.produk_stok_rendah = data.produk_stok_rendah.map((p) => ({
    ...p,
    gambar_url: p.gambar ? `${req.protocol}://${req.get('host')}/uploads/${p.gambar}` : null,
  }));
  res.json({ success: true, message: 'Statistik dashboard', data });
});
