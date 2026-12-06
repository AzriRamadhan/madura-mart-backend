require('dotenv').config();
const bcrypt = require('bcrypt');
const db = require('../src/config/db');

(async () => {
  const { ADMIN_NAMA, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  const [rows] = await db.execute('SELECT id_user FROM users WHERE email = ?', [ADMIN_EMAIL]);
  if (rows.length) {
    console.log('Admin sudah ada:', ADMIN_EMAIL);
  } else {
    const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await db.execute(
      "INSERT INTO users (nama, email, password, role) VALUES (?, ?, ?, 'admin')",
      [ADMIN_NAMA, ADMIN_EMAIL.toLowerCase(), hash]
    );
    console.log('Admin dibuat:', ADMIN_EMAIL);
  }
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
