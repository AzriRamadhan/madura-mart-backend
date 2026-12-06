const { z } = require('zod');
const { idParam } = require('./common.validator');

const namaFileLokal = z.string().regex(/^[\w.-]+\.(jpg|jpeg|png)$/i, 'Nama file gambar tidak valid');
const idCloudinary = z.string().regex(
  /^madura-mart\/produk\/[a-f0-9]{32}$/i,
  'ID gambar Cloudinary tidak valid',
);
const gambar = z.union([namaFileLokal, idCloudinary]);

const body = z.object({
  id_kategori: z.coerce.number({ invalid_type_error: 'Kategori wajib dipilih', required_error: 'Kategori wajib dipilih' })
    .int().positive('Kategori wajib dipilih'),
  nama_produk: z.string({ required_error: 'Nama produk wajib diisi' }).trim().min(1, 'Nama produk wajib diisi').max(150),
  deskripsi: z.string().trim().max(2000).optional().nullable(),
  harga: z.coerce.number({ invalid_type_error: 'Harga harus berupa angka', required_error: 'Harga wajib diisi' })
    .min(0, 'Harga tidak boleh negatif').max(999999999),
  stok: z.coerce.number({ invalid_type_error: 'Stok harus berupa angka', required_error: 'Stok wajib diisi' })
    .int('Stok harus bilangan bulat').min(0, 'Stok tidak boleh negatif'),
  gambar: gambar.optional().nullable(),
});

const listQuery = z.object({
  search: z.string().trim().max(100).optional(),
  id_kategori: z.coerce.number().int().positive().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

module.exports = {
  listSchema: { query: listQuery },
  createSchema: { body },
  updateSchema: { ...idParam, body },
  idSchema: idParam,
};
