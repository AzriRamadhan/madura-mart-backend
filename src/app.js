
const express = require('express');
const cors = require('cors');
const path = require('path');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { authenticate } = require('./middleware/auth');

const app = express();

app.use(cors());
app.use(express.json());

// Health check publik
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Madura Mart API berjalan'
  });
});

// Middleware autentikasi
app.use((req, res, next) => {
  const isPublicAuthRoute =
    req.method === 'POST' &&
    (
      req.path === '/api/auth/login' ||
      req.path === '/api/auth/register'
    );

  if (isPublicAuthRoute) return next();

  authenticate(req, res, next);
});

app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/kategori', require('./routes/kategori.routes'));
app.use('/api/produk', require('./routes/produk.routes'));
app.use('/api/pesanan', require('./routes/pesanan.routes'));
app.use('/api/upload', require('./routes/upload.routes'));
app.use('/api/dashboard', require('./routes/dashboard.routes'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
