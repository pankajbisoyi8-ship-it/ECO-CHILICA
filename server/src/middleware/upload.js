const multer = require('multer');
const ApiError = require('../utils/apiError');

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const storage = multer.memoryStorage();

const imageFileFilter = (req, file, cb) => {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return cb(new ApiError(400, 'Only JPEG, PNG, and WebP images are allowed.', { photos: 'Unsupported file type' }));
  }
  return cb(null, true);
};

const reportPhotosUpload = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 3,
  },
}).array('photos', 3);

const singleContentUpload = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
}).single('image');

module.exports = {
  reportPhotosUpload,
  singleContentUpload,
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE_BYTES,
};
