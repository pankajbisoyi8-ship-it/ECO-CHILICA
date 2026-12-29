const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const cloudinary = require('cloudinary').v2;
const env = require('../config/env');
const ApiError = require('../utils/apiError');

const LOCAL_UPLOAD_ROOT = path.resolve(__dirname, '../../uploads');

if (env.hasCloudinary) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

const MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

function sanitizeFolder(folder = 'chilika/misc') {
  return String(folder)
    .replace(/[^a-zA-Z0-9/_-]/g, '')
    .replace(/\.\./g, '')
    .replace(/^\/+|\/+$/g, '') || 'chilika/misc';
}

function uploadToCloudinary(buffer, folder) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
      },
      (err, result) => {
        if (err) return reject(err);
        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );
    stream.end(buffer);
  });
}

async function uploadToLocalDisk(file, folder) {
  const safeFolder = sanitizeFolder(folder);
  const targetDir = path.resolve(LOCAL_UPLOAD_ROOT, safeFolder);
  await fs.mkdir(targetDir, { recursive: true });

  const ext = MIME_TO_EXT[file.mimetype] || '.jpg';
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const fullPath = path.join(targetDir, filename);

  await fs.writeFile(fullPath, file.buffer);

  const publicId = `local:${safeFolder}/${filename}`;
  const baseUrl = env.PUBLIC_BASE_URL || `http://localhost:${env.PORT}`;
  const url = `${baseUrl.replace(/\/$/, '')}/uploads/${safeFolder}/${filename}`;

  return { url, publicId };
}

/**
 * Uploads a Multer file buffer to Cloudinary if configured, otherwise local /uploads disk storage.
 */
async function uploadImage(file, folder = 'chilika/reports') {
  if (!file || !file.buffer) {
    throw new Error('Invalid image file payload.');
  }
  const safeFolder = sanitizeFolder(folder);
  if (env.hasCloudinary) {
    return uploadToCloudinary(file.buffer, safeFolder);
  }
  if (process.env.VERCEL) {
    throw new ApiError(
      503,
      'Cloud image storage is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in Vercel environment variables.'
    );
  }
  return uploadToLocalDisk(file, safeFolder);
}

/**
 * Deletes an uploaded image from Cloudinary or local disk. Fails silently if missing.
 */
async function deleteImage(publicId) {
  if (!publicId) return;

  try {
    if (publicId.startsWith('local:')) {
      const relativePath = publicId.slice('local:'.length);
      const resolved = path.resolve(LOCAL_UPLOAD_ROOT, relativePath);
      if (!resolved.startsWith(LOCAL_UPLOAD_ROOT)) return;
      await fs.unlink(resolved);
    } else if (env.hasCloudinary) {
      await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
    }
  } catch (err) {
    console.warn(`[storage] Failed to remove image ${publicId}:`, err.message);
  }
}

module.exports = {
  uploadImage,
  deleteImage,
  LOCAL_UPLOAD_ROOT,
};
