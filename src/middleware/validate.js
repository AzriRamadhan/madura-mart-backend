const AppError = require('../utils/AppError');

// schema: { body?, query?, params? } berisi skema Zod
const validate = (schema) => (req, res, next) => {
  const errors = [];
  for (const key of ['body', 'query', 'params']) {
    if (!schema[key]) continue;
    const result = schema[key].safeParse(req[key]);
    if (result.success) {
      if (key === 'query') req.validatedQuery = result.data;
      else req[key] = result.data;
    } else {
      result.error.issues.forEach((i) =>
        errors.push({ field: i.path.join('.') || key, message: i.message })
      );
    }
  }
  if (errors.length) return next(new AppError('Validasi gagal', 422, errors));
  next();
};

module.exports = validate;
