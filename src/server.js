require('dotenv').config();
const app = require('./app');
const db = require('./config/db');

const PORT = process.env.PORT || 3000;

(async () => {
  try {
    const requiredDbConfig = ['DB_HOST', 'DB_USER', 'DB_NAME'];
    const missingDbConfig = requiredDbConfig.filter((key) => !process.env[key]);
    if (missingDbConfig.length) {
      throw new Error(
        `Konfigurasi database belum lengkap (${missingDbConfig.join(', ')}). Salin .env.example menjadi .env lalu sesuaikan nilainya.`
      );
    }

    await db.query('SELECT 1');
    console.log('Terhubung ke MySQL');
    // 0.0.0.0 agar bisa diakses dari HP fisik di jaringan yang sama
    app.listen(PORT, '0.0.0.0', () => console.log(`Server berjalan di port ${PORT}`));
  } catch (err) {
    console.error('Gagal terhubung ke database:', err.message);
    process.exit(1);
  }
})();
