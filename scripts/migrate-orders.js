require('dotenv').config();
const fs = require('fs');
const path = require('path');
const db = require('../src/config/db');

async function migrateOrders() {
  const migration = fs.readFileSync(
    path.join(__dirname, '..', 'database', 'migrations', '001_create_orders.sql'),
    'utf8',
  );
  const statements = migration
    .split(';')
    .map((statement) => statement.trim())
    .filter(Boolean);

  for (const statement of statements) {
    await db.query(statement);
  }
  console.log('Tabel pesanan dan detail_pesanan siap digunakan.');
}

migrateOrders()
  .catch((error) => {
    console.error('Migrasi pesanan gagal:', error.message);
    process.exitCode = 1;
  })
  .finally(() => db.end());
