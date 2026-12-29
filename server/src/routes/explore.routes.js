const express = require('express');
const { z } = require('zod');
const contentController = require('../controllers/content.controller');
const { requireAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/requireRole');
const { validate } = require('../middleware/validate');

const router = express.Router();

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const idOrKeyParamSchema = z.object({
  id: z.string().trim().min(1).max(100),
});

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (v) => v === '' || v.startsWith('http://') || v.startsWith('https://') || v.startsWith('/'),
    'Must be a valid URL or relative path.'
  )
  .optional()
  .nullable();

// Location schemas
const createLocationSchema = z.object({
  key: z.string().trim().max(80).optional().nullable(),
  nameEn: z.string().trim().min(2).max(160),
  nameOr: z.string().trim().max(240).optional(),
  type: z.enum(['dolphin_spot', 'bird_spot', 'island', 'viewpoint', 'village', 'other']),
  descriptionEn: z.string().trim().min(2).max(3000),
  descriptionOr: z.string().trim().max(4000).optional(),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  bestSeason: z.string().trim().max(120).optional().nullable(),
  imageUrl: optionalUrl,
  imageCredit: z.string().trim().max(240).optional().nullable(),
  isActive: z.boolean().optional(),
});
const updateLocationSchema = createLocationSchema.partial();

// Species schemas
const createSpeciesSchema = z.object({
  key: z.string().trim().max(80).optional().nullable(),
  category: z.enum(['dolphin', 'bird', 'fish', 'other']),
  nameEn: z.string().trim().min(2).max(160),
  nameOr: z.string().trim().max(240).optional(),
  scientificName: z.string().trim().max(160).optional().nullable(),
  descriptionEn: z.string().trim().min(2).max(3000),
  descriptionOr: z.string().trim().max(4000).optional(),
  season: z.string().trim().max(160).optional().nullable(),
  conservationStatus: z.string().trim().max(120).optional().nullable(),
  imageUrl: optionalUrl,
  imagePosition: z.string().trim().max(60).optional().nullable(),
  imageCredit: z.string().trim().max(240).optional().nullable(),
  isActive: z.boolean().optional(),
  locationIds: z.array(z.coerce.number().int().positive()).optional(),
});
const updateSpeciesSchema = createSpeciesSchema.partial();

// Listing schemas
const createListingSchema = z.object({
  type: z.enum(['homestay', 'boat', 'guide', 'restaurant']),
  name: z.string().trim().min(2).max(180),
  description: z.string().trim().min(2).max(2000),
  locationId: z.coerce.number().int().positive().optional().nullable(),
  address: z.string().trim().max(300).optional().nullable(),
  phone: z.string().trim().max(60).optional().nullable(),
  priceInfo: z.string().trim().max(160).optional().nullable(),
  latitude: z.coerce.number().min(-90).max(90).optional().nullable(),
  longitude: z.coerce.number().min(-180).max(180).optional().nullable(),
  imageUrl: optionalUrl,
  imageCredit: z.string().trim().max(240).optional().nullable(),
  isVerified: z.boolean().optional(),
  isActive: z.boolean().optional(),
});
const updateListingSchema = createListingSchema.partial();

// Guideline schemas
const createGuidelineSchema = z.object({
  titleEn: z.string().trim().min(2).max(200),
  titleOr: z.string().trim().max(300).optional(),
  contentEn: z.string().trim().min(2).max(2000),
  contentOr: z.string().trim().max(3000).optional(),
  icon: z.string().trim().max(60).optional(),
  sortOrder: z.coerce.number().int().min(0).optional(),
});
const updateGuidelineSchema = createGuidelineSchema.partial();

// Locations
router.get('/locations', contentController.listLocations);
router.get('/locations/:id', validate({ params: idOrKeyParamSchema }), contentController.getLocationById);
router.post('/locations', requireAuth, requireRole('admin'), validate({ body: createLocationSchema }), contentController.createLocation);
router.patch('/locations/:id', requireAuth, requireRole('admin'), validate({ params: idParamSchema, body: updateLocationSchema }), contentController.updateLocation);
router.delete('/locations/:id', requireAuth, requireRole('admin'), validate({ params: idParamSchema }), contentController.deleteLocation);

// Species
router.get('/species', contentController.listSpecies);
router.get('/species/:id', validate({ params: idOrKeyParamSchema }), contentController.getSpeciesById);
router.post('/species', requireAuth, requireRole('admin'), validate({ body: createSpeciesSchema }), contentController.createSpecies);
router.patch('/species/:id', requireAuth, requireRole('admin'), validate({ params: idParamSchema, body: updateSpeciesSchema }), contentController.updateSpecies);
router.delete('/species/:id', requireAuth, requireRole('admin'), validate({ params: idParamSchema }), contentController.deleteSpecies);

// Listings
router.get('/listings', contentController.listListings);
router.get('/listings/:id', validate({ params: idParamSchema }), contentController.getListingById);
router.post('/listings', requireAuth, requireRole('admin'), validate({ body: createListingSchema }), contentController.createListing);
router.patch('/listings/:id', requireAuth, requireRole('admin'), validate({ params: idParamSchema, body: updateListingSchema }), contentController.updateListing);
router.delete('/listings/:id', requireAuth, requireRole('admin'), validate({ params: idParamSchema }), contentController.deleteListing);

// Guidelines
router.get('/guidelines', contentController.listGuidelines);
router.post('/guidelines', requireAuth, requireRole('admin'), validate({ body: createGuidelineSchema }), contentController.createGuideline);
router.patch('/guidelines/:id', requireAuth, requireRole('admin'), validate({ params: idParamSchema, body: updateGuidelineSchema }), contentController.updateGuideline);
router.delete('/guidelines/:id', requireAuth, requireRole('admin'), validate({ params: idParamSchema }), contentController.deleteGuideline);

module.exports = router;
