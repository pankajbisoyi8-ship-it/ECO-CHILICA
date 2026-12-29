const express = require('express');
const authRoutes = require('./auth.routes');
const usersRoutes = require('./users.routes');
const reportsRoutes = require('./reports.routes');
const exploreRoutes = require('./explore.routes');
const galleryRoutes = require('./gallery.routes');
const waterRoutes = require('./water.routes');
const uploadsRoutes = require('./uploads.routes');
const reportsController = require('../controllers/reports.controller');

const router = express.Router();

// Health check
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    time: new Date().toISOString(),
  });
});

// Top-level convenience public endpoints required by frontend/spec
router.get('/report-categories', reportsController.getCategories);
router.get('/stats/public', reportsController.getPublicStats);

// Resource routers
router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/reports', reportsRoutes);
router.use('/gallery', galleryRoutes);
router.use('/water', waterRoutes);
router.use('/uploads', uploadsRoutes);

// Explore content (/locations, /species, /listings, /guidelines)
router.use('/', exploreRoutes);

module.exports = router;
