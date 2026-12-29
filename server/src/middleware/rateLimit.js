const rateLimit = require('express-rate-limit');

const rateLimitHandler = (message) => (req, res) => {
  res.status(429).json({
    error: message,
    details: {},
  });
};

// Global API limiter: 200 requests per 15 minutes per IP
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler('Too many requests. Please try again later.'),
});

// Auth login limiter: 10 attempts per 15 minutes per IP
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler('Too many login attempts. Please wait 15 minutes before trying again.'),
});

// Report submission limiter: 5 reports per hour per IP (per spec B5)
const reportLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler('Report limit reached (5 per hour). Please try again later.'),
});

// Public gallery submission limiter: 20 photos per hour per IP
const gallerySubmitLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler('Too many gallery submissions. Please try again later.'),
});

module.exports = {
  globalLimiter,
  loginLimiter,
  reportLimiter,
  gallerySubmitLimiter,
};
