const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

const authenticate = (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(new AppError('Token autentikasi tidak ditemukan', 401));
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id_user: payload.id_user, role: payload.role };
    next();
  } catch (err) {
    next(err);
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new AppError('Anda tidak memiliki akses ke resource ini', 403));
  }
  next();
};

module.exports = { authenticate, authorize };
