const express = require('express');
const { z } = require('zod');
const galleryController = require('../controllers/gallery.controller');
const { requireAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/requireRole');
const { validate } = require('../middleware/validate');
const { gallerySubmitLimiter } = require('../middleware/rateLimit');

const router = express.Router();

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const createGallerySchema = z.object({
  key: z.string().trim().max(100).optional().nullable(),
  category: z.enum(['lake', 'temple']),
  titleEn: z.string().trim().min(2).max(200),
  titleOr: z.string().trim().max(300).optional(),
  locationEn: z.string().trim().min(2).max(200),
  locationOr: z.string().trim().max(300).optional(),
  descriptionEn: z.string().trim().max(2000).optional(),
  descriptionOr: z.string().trim().max(3000).optional(),
  imageUrl: z
    .string()
    .trim()
    .min(1)
    .refine(
      (v) => v.startsWith('http://') || v.startsWith('https://') || v.startsWith('/'),
      'Must be a valid image URL.'
    ),
  imageCredit: z.string().trim().max(240).optional().nullable(),
  tags: z.array(z.string().trim().max(40)).max(12).optional(),
  featured: z.boolean().optional(),
  bestTimeToVisit: z.string().trim().max(120).optional().nullable(),
});

router.get('/', galleryController.listGalleryPhotos);
// Public citizen photo submission (rate-limited + validated) to match GalleryPage.jsx
router.post(
  '/',
  gallerySubmitLimiter,
  validate({ body: createGallerySchema }),
  galleryController.createGalleryPhoto
);
router.delete(
  '/:id',
  requireAuth,
  requireRole('admin'),
  validate({ params: idParamSchema }),
  galleryController.deleteGalleryPhoto
);

module.exports = router;
