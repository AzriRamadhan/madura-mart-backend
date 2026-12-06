const { z } = require('zod');
const { idParam } = require('./common.validator');

const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(100),
});

const createBody = z.object({
  nomor_hp: z
    .string()
    .trim()
    .min(8)
    .max(20)
    .regex(/^[0-9+() -]+$/, 'Nomor HP tidak valid'),
  alamat_pengiriman: z.string().trim().min(5).max(500),
  metode_pembayaran: z.enum(['tunai', 'transfer', 'qris']),
  items: z
    .array(
      z.object({
        id_produk: z.coerce.number().int().positive(),
        jumlah: z.coerce.number().int().min(1).max(99),
      }),
    )
    .min(1)
    .max(50),
});

const statusBody = z.object({
  status: z.enum(['Menunggu', 'Diproses', 'Selesai', 'Dibatalkan']),
});

module.exports = {
  listSchema: { query: listQuery },
  idSchema: idParam,
  createSchema: { body: createBody },
  statusSchema: { ...idParam, body: statusBody },
};
