const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const { uploadImage } = require('../services/storage.service');

const uploadContentImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please attach an image file under field name "image".', {
      image: 'Image file is required',
    });
  }

  const uploaded = await uploadImage(req.file, 'chilika/content');
  res.status(201).json({ data: uploaded });
});

module.exports = { uploadContentImage };
