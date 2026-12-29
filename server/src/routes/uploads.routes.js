const express = require('express');
const uploadsController = require('../controllers/uploads.controller');
const { requireAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/requireRole');
const { singleContentUpload } = require('../middleware/upload');

const router = express.Router();

router.post(
  '/',
  requireAuth,
  requireRole('admin'),
  singleContentUpload,
  uploadsController.uploadContentImage
);

module.exports = router;
