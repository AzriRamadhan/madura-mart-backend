const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/user.model');
const AppError = require('../utils/AppError');

const signToken = (u) =>
  jwt.sign({ id_user: u.id_user, role: u.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

module.exports = {
  async register({ nama, email, password }) {
    if (await UserModel.findByEmail(email)) {
      throw new AppError('Email sudah terdaftar', 409, [{ field: 'email', message: 'Email sudah terdaftar' }]);
    }
    const hashed = await bcrypt.hash(password, 10);
    const id = await UserModel.create({ nama, email, password: hashed, role: 'pengguna' });
    return UserModel.findById(id);
  },
  async login({ email, password }) {
    const user = await UserModel.findByEmail(email);
    const ok = user && (await bcrypt.compare(password, user.password));
    if (!ok) throw new AppError('Email atau password salah', 401);
    const { password: _omit, ...safeUser } = user;
    return { token: signToken(user), user: safeUser };
  },
  async me(id) {
    const user = await UserModel.findById(id);
    if (!user) throw new AppError('Pengguna tidak ditemukan', 404);
    return user;
  },
};
