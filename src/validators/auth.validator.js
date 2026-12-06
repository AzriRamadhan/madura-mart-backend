const { z } = require('zod');

const password = z
  .string({ required_error: 'Password wajib diisi' })
  .min(8, 'Password minimal 8 karakter')
  .regex(/[A-Za-z]/, 'Password harus mengandung huruf')
  .regex(/[0-9]/, 'Password harus mengandung angka');

const email = z.string({ required_error: 'Email wajib diisi' }).trim().toLowerCase().email('Format email tidak valid');

const registerSchema = {
  body: z
    .object({
      nama: z.string({ required_error: 'Nama wajib diisi' }).trim().min(3, 'Nama minimal 3 karakter').max(100),
      email,
      password,
      konfirmasi_password: z.string({ required_error: 'Konfirmasi password wajib diisi' }),
    })
    .strip()
    .refine((d) => d.password === d.konfirmasi_password, {
      path: ['konfirmasi_password'],
      message: 'Konfirmasi password tidak sama',
    }),
};

const loginSchema = {
  body: z.object({
    email,
    password: z.string({ required_error: 'Password wajib diisi' }).min(1, 'Password wajib diisi'),
  }),
};

module.exports = { registerSchema, loginSchema };
