const asyncHandler = require('../utils/asyncHandler');
const contentService = require('../services/content.service');

const listGalleryPhotos = asyncHandler(async (req, res) => {
  const data = await contentService.listGalleryPhotos({
    category: req.query.category,
    search: req.query.search,
  });
  res.json({ data });
});

const createGalleryPhoto = asyncHandler(async (req, res) => {
  const data = await contentService.createGalleryPhoto(req.body);
  res.status(201).json({ data });
});

const deleteGalleryPhoto = asyncHandler(async (req, res) => {
  await contentService.deleteGalleryPhoto(Number(req.params.id));
  res.status(204).send();
});

module.exports = {
  listGalleryPhotos,
  createGalleryPhoto,
  deleteGalleryPhoto,
};
