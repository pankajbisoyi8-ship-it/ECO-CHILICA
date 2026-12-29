const express = require('express');
const { z } = require('zod');
const waterController = require('../controllers/water.controller');
const { requireAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/requireRole');
const { validate } = require('../middleware/validate');
const { READING_RANGES } = require('../utils/waterQuality');

const router = express.Router();

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const optionalRangedNumber = ([min, max], label) =>
  z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? undefined : v),
    z.coerce.number().min(min, `${label} must be between ${min} and ${max}.`).max(max, `${label} must be between ${min} and ${max}.`).optional()
  );

const createStationSchema = z.object({
  key: z.string().trim().max(80).optional().nullable(),
  stationCode: z.string().trim().max(40).optional().nullable(),
  name: z.string().trim().min(2).max(160),
  sector: z.string().trim().max(80).optional().nullable(),
  monitoringAgency: z.string().trim().max(120).optional().nullable(),
  sensorType: z.string().trim().max(120).optional().nullable(),
  healthScore: z.coerce.number().int().min(0).max(100).optional().nullable(),
  healthGrade: z.string().trim().max(10).optional().nullable(),
  locationId: z.coerce.number().int().positive().optional().nullable(),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  isActive: z.boolean().optional(),
});
const updateStationSchema = createStationSchema.partial();

const addReadingSchema = z.object({
  stationId: z.coerce.number().int().positive(),
  ph: optionalRangedNumber(READING_RANGES.ph, 'pH'),
  temperatureC: optionalRangedNumber(READING_RANGES.temperatureC, 'Temperature'),
  salinityPpt: optionalRangedNumber(READING_RANGES.salinityPpt, 'Salinity'),
  turbidityNtu: optionalRangedNumber(READING_RANGES.turbidityNtu, 'Turbidity'),
  dissolvedOxygenMgl: optionalRangedNumber(READING_RANGES.dissolvedOxygenMgl, 'Dissolved Oxygen'),
  secchiDepthCm: optionalRangedNumber(READING_RANGES.secchiDepthCm, 'Secchi depth'),
  bodMgl: optionalRangedNumber(READING_RANGES.bodMgl, 'BOD'),
  nitrateUmol: optionalRangedNumber(READING_RANGES.nitrateUmol, 'Nitrate'),
  phosphateUmol: optionalRangedNumber(READING_RANGES.phosphateUmol, 'Phosphate'),
  chlorophyllUgL: optionalRangedNumber(READING_RANGES.chlorophyllUgL, 'Chlorophyll-a'),
  sourceLabel: z.string().trim().max(60).optional(),
  recordedAt: z.string().datetime({ offset: true }).or(z.string().min(1)).optional(),
});

// Public water routes
router.get('/stations', waterController.listStations);
router.get('/stations/:id', validate({ params: idParamSchema }), waterController.getStationById);
router.get('/stations/:id/readings', validate({ params: idParamSchema }), waterController.getStationReadings);

// Admin water routes
router.post('/stations', requireAuth, requireRole('admin'), validate({ body: createStationSchema }), waterController.createStation);
router.patch('/stations/:id', requireAuth, requireRole('admin'), validate({ params: idParamSchema, body: updateStationSchema }), waterController.updateStation);
router.post('/readings', requireAuth, requireRole('admin'), validate({ body: addReadingSchema }), waterController.addReading);

// Reserved for Phase 2 IoT sensors
router.post('/readings/ingest', waterController.ingestReadings);

module.exports = router;
