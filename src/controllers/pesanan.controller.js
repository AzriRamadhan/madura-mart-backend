const asyncHandler = require('../utils/asyncHandler');
const PesananService = require('../services/pesanan.service');

exports.list = asyncHandler(async (req, res) => {
  const result = await PesananService.list({
    userId: req.user.id_user,
    isAdmin: req.user.role === 'admin',
    ...req.validatedQuery,
  });
  res.json({ success: true, message: 'Daftar pesanan', data: result.orders, meta: result.meta });
});

exports.detail = asyncHandler(async (req, res) => {
  const order = await PesananService.detail(req.params.id, req.user);
  res.json({ success: true, message: 'Detail pesanan', data: order });
});

exports.create = asyncHandler(async (req, res) => {
  const order = await PesananService.create(req.body, req.user.id_user);
  res.status(201).json({ success: true, message: 'Pesanan berhasil dibuat', data: order });
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const order = await PesananService.updateStatus(
    req.params.id,
    req.body.status,
  );
  res.json({ success: true, message: 'Status pesanan diperbarui', data: order });
});

exports.cancel = asyncHandler(async (req, res) => {
  const order = await PesananService.cancel(req.params.id, req.user.id_user);
  res.json({ success: true, message: 'Pesanan berhasil dibatalkan', data: order });
});
