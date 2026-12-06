# Madura Mart Backend

## Menjalankan secara lokal

Prasyarat: Node.js dan server MySQL (misalnya MySQL Server atau MySQL dari XAMPP).

1. Pastikan MySQL berjalan dan port-nya sesuai dengan `DB_PORT` di `.env`.
2. Buat database dan tabel dengan membuka lalu menjalankan [`database/madura_mart.sql`](./database/madura_mart.sql) di MySQL Workbench.
3. Dari folder proyek, salin contoh konfigurasi:

   ```powershell
   Copy-Item .env.example .env
   ```

4. Sesuaikan `DB_HOST`, `DB_PORT`, `DB_USER`, dan `DB_PASSWORD` di `.env` dengan konfigurasi MySQL lokal. Atur juga `JWT_SECRET` ke string acak yang panjang, lalu isi `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, dan `CLOUDINARY_API_SECRET` dari dashboard Cloudinary.
5. Pasang dependensi dan jalankan backend:

   ```powershell
   npm install
   npm run dev
   ```

Server berjalan di `http://localhost:3000`. Periksa `http://localhost:3000/api/health` untuk memastikan API aktif.

## Autentikasi API

Semua endpoint selain `POST /api/auth/login` dan `POST /api/auth/register` memerlukan token JWT. Kirim token yang didapat dari login melalui header:

```http
Authorization: Bearer <token>
```

Endpoint upload memakai multipart field `gambar` dan menyimpan foto produk ke folder `madura-mart/produk` di Cloudinary. Public ID disimpan bersama data produk, dan API mengembalikan URL HTTPS Cloudinary pada `gambar_url`. Gambar lama yang masih berada di `/uploads` tetap disajikan oleh backend dengan autentikasi.

## Pemesanan

Setelah backend dan database dikonfigurasi, jalankan migrasi tabel pesanan satu
kali:

```powershell
npm run migrate:orders
```

Pelanggan dapat membuat pesanan dengan nomor HP, alamat pengiriman, dan metode
pembayaran demo (tunai, transfer, atau QRIS). Stok berkurang saat pesanan
dibuat dan dikembalikan jika pesanan dibatalkan. Pelanggan dapat membatalkan
pesanan berstatus `Menunggu`; admin dapat mengubahnya ke `Diproses`, `Selesai`,
atau `Dibatalkan`. Pesanan `Diproses` dapat diubah menjadi `Selesai` atau
`Dibatalkan`; status terminal tidak dapat diubah kembali.

## Membuat akun admin

Setelah database siap dan `.env` sudah diatur, jalankan:

```powershell
npm run seed
```

Kredensial admin diambil dari `ADMIN_NAMA`, `ADMIN_EMAIL`, dan `ADMIN_PASSWORD` di `.env.example`/`.env`. Ganti nilai contoh sebelum digunakan.
