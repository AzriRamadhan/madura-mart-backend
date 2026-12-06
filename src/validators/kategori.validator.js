const { z } = require('zod');
const { idParam } = require('./common.validator');

const body = z.object({
  nama_kategori: z.string({ required_error: 'Nama kategori wajib diisi' }).trim().min(2, 'Nama kategori minimal 2 karakter').max(100),
  deskripsi: z.string().trim().max(500).optional().nullable(),
});

module.exports = {
  createSchema: { body },
  updateSchema: { ...idParam, body },
  idSchema: idParam,
};
