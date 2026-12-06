const AppError = require('../utils/AppError');

const notFound = (req, res, next) =>
  next(new AppError(`Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`, 404));

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message || 'Terjadi kesalahan pada server';
  const errors = err.errors || null;

  if (err.name === 'TokenExpiredError') { status = 401; message = 'Sesi login telah berakhir, silakan login ulang'; }
  else if (err.name === 'NotBeforeError') { status = 401; message = 'Token belum berlaku'; }
  else if (err.name === 'JsonWebTokenError') { status = 401; message = 'Token tidak valid'; }
  else if (err.name === 'MulterError') {
    status = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'Ukuran gambar maksimal 2 MB' : `Upload gagal: ${err.message}`;
  }
  else if (err.code === 'ER_DUP_ENTRY') { status = 409; message = 'Data sudah ada (duplikat)'; }
  else if (err.code === 'ER_ROW_IS_REFERENCED_2') { status = 409; message = 'Data masih digunakan oleh data lain sehingga tidak dapat dihapus'; }
  else if (err.code === 'ER_NO_REFERENCED_ROW_2') { status = 400; message = 'Referensi data (mis. kategori) tidak valid'; }
  else if (err.type === 'entity.parse.failed') { status = 400; message = 'Format JSON tidak valid'; }

  if (status >= 500) {
    console.error(err);
    if (process.env.NODE_ENV === 'production') message = 'Terjadi kesalahan pada server';
  }
  res.status(status).json({ success: false, message, ...(errors && { errors }) });
};

module.exports = { notFound, errorHandler };
