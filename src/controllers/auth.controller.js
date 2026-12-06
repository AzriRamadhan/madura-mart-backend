const AuthService = require('../services/auth.service');
const asyncHandler = require('../utils/asyncHandler');

exports.register = asyncHandler(async (req, res) => {
  const user = await AuthService.register(req.body);
  res.status(201).json({ success: true, message: 'Registrasi berhasil', data: user });
});
exports.login = asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Login berhasil', data: await AuthService.login(req.body) });
});
exports.me = asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Data akun', data: await AuthService.me(req.user.id_user) });
});
