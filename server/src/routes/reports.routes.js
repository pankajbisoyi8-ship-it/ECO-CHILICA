const express = require('express');
const { z } = require('zod');
const reportsController = require('../controllers/reports.controller');
const { requireAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/requireRole');
const { validate } = require('../middleware/validate');
const { reportPhotosUpload } = require('../middleware/upload');
const { reportLimiter } = require('../middleware/rateLimit');

const router = express.Router();

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const createReportSchema = z.object({
  categoryId: z.coerce.number().int().positive('Please select a valid category.'),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters.')
    .max(1000, 'Description cannot exceed 1000 characters.'),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  locationName: z.string().trim().max(120).optional().or(z.literal('')),
  reporterName: z.string().trim().max(80).optional().or(z.literal('')),
  reporterContact: z.string().trim().max(80).optional().or(z.literal('')),
  website: z.string().max(200).optional().or(z.literal('')),
});

const updateStatusSchema = z.object({
  status: z.enum(['pending', 'verified', 'rejected', 'in_progress', 'resolved']).optional(),
  severity: z.enum(['low', 'medium', 'high']).optional(),
  note: z.string().trim().max(500).optional(),
  adminNote: z.string().trim().max(2000).optional(),
});

// Public report routes (registered BEFORE /:id!)
router.post(
  '/',
  reportLimiter,
  reportPhotosUpload,
  validate({ body: createReportSchema }),
  reportsController.createReport
);
router.get('/public', reportsController.listPublicReports);
router.get('/track/:referenceCode', reportsController.trackReport);

// Admin & Verifier report routes (literal paths BEFORE /:id!)
router.get('/stats', requireAuth, requireRole('admin', 'verifier'), reportsController.getAdminStats);
router.get('/export', requireAuth, requireRole('admin'), reportsController.exportReportsCsv);

router.get('/', requireAuth, requireRole('admin', 'verifier'), reportsController.listAdminReports);
router.get(
  '/:id',
  requireAuth,
  requireRole('admin', 'verifier'),
  validate({ params: idParamSchema }),
  reportsController.getAdminReportById
);
router.patch(
  '/:id/status',
  requireAuth,
  requireRole('admin', 'verifier'),
  validate({ params: idParamSchema, body: updateStatusSchema }),
  reportsController.updateReportStatus
);
router.delete(
  '/:id',
  requireAuth,
  requireRole('admin'),
  validate({ params: idParamSchema }),
  reportsController.deleteReport
);

module.exports = router;
