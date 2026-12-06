const { z } = require('zod');

const idParam = {
  params: z.object({
    id: z.coerce.number({ invalid_type_error: 'ID tidak valid' }).int().positive('ID tidak valid'),
  }),
};

module.exports = { idParam };
