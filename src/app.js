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
  res.json({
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