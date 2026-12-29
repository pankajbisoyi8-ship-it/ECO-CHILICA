const multer = require('multer');
const env = require('../config/env');

const notFoundHandler = (req, res) => {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
    details: {},
  });
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message || 'Internal server error';
  let details = err.details || {};

  // Handle Multer upload errors cleanly
  if (err instanceof multer.MulterError) {
    status = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Each uploaded image must be 5 MB or smaller.';
      details = { photos: message };
    } else if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
      message = 'Maximum of 3 photos allowed under field name "photos".';
      details = { photos: message };
    } else {
      message = err.message;
    }
  }

  // Handle malformed JSON body
  if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Invalid JSON payload.';
  }

  // Handle common Prisma errors
  if (err.code === 'P2002') {
    status = 409;
    const target = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : 'record';
    message = `A record with this unique value already exists (${target}).`;
    details = { conflict: target };
  } else if (err.code === 'P2025') {
    status = 404;
    message = 'Requested record was not found.';
  } else if (err.code === 'P2003') {
    status = 400;
    message = 'Referenced record does not exist.';
  } else if (err.name === 'PrismaClientInitializationError') {
    status = 503;
    message = 'Database connection is unavailable. Please verify DATABASE_URL.';
  }

  if (status >= 500) {
    console.error(`[error] ${req.method} ${req.originalUrl}:`, err);
    if (env.isProduction) {
      message = status === 503 ? message : 'An unexpected server error occurred.';
      details = {};
    }
  }

  res.status(status).json({
    error: message,
    details,
  });
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
