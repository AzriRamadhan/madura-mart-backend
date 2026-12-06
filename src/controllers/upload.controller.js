const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { uploadProductImage } = require('../config/cloudinary');

exports.upload = asyncHandler(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('File gambar wajib diunggah (field: gambar)', 400));
  }

  const image = await uploadProductImage(req.file.buffer);
  res.status(201).json({
    success: true,
    message: 'Gambar berhasil diunggah',
    data: {
      nama_file: image.public_id,
      url: image.secure_url,
    },
  });
});
