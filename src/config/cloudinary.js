const cloudinary = require('cloudinary').v2;
const { randomBytes } = require('crypto');
require('dotenv').config();

const PRODUCT_IMAGE_FOLDER = 'madura-mart/produk';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

function assertCloudinaryConfigured() {
  const missing = [
    'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY',
    'CLOUDINARY_API_SECRET',
  ].filter((key) => !process.env[key]);

  if (missing.length) {
    throw new Error(
      `Konfigurasi Cloudinary belum lengkap (${missing.join(', ')}).`,
    );
  }
}

function uploadProductImage(buffer) {
  assertCloudinaryConfigured();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        public_id: `${PRODUCT_IMAGE_FOLDER}/${randomBytes(16).toString('hex')}`,
        resource_type: 'image',
        allowed_formats: ['jpg', 'jpeg', 'png'],
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else if (!result) {
          reject(new Error('Cloudinary tidak mengembalikan data gambar.'));
        } else {
          resolve(result);
        }
      },
    );
    stream.end(buffer);
  });
}

async function deleteProductImage(publicId) {
  assertCloudinaryConfigured();
  const result = await cloudinary.uploader.destroy(publicId, {
    resource_type: 'image',
  });
  if (result.result !== 'ok' && result.result !== 'not found') {
    throw new Error(`Gagal menghapus gambar Cloudinary: ${result.result}`);
  }
}

function isProductImagePublicId(value) {
  return (
    typeof value === 'string' &&
    value.startsWith(`${PRODUCT_IMAGE_FOLDER}/`)
  );
}

function productImageUrl(publicId) {
  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    throw new Error('CLOUDINARY_CLOUD_NAME belum dikonfigurasi.');
  }
  return cloudinary.url(publicId, {
    secure: true,
    resource_type: 'image',
  });
}

module.exports = {
  deleteProductImage,
  isProductImagePublicId,
  productImageUrl,
  uploadProductImage,
};
