const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const env = require('./config/env');
const apiRoutes = require('./routes');
const { globalLimiter } = require('./middleware/rateLimit');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const { LOCAL_UPLOAD_ROOT } = require('./services/storage.service');

const app = express();

// Trust reverse proxy headers (Render / Vercel / Nginx)
app.set('trust proxy', 1);

// Security headers (allow cross-origin images served from /uploads)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// CORS allowlist (normalize trailing slashes so Vercel origins always match)
const allowedOrigins = new Set(env.CLIENT_ORIGINS.map((o) => o.replace(/\/+$/, '')));
if (!env.isProduction) {
  allowedOrigins.add('http://localhost:3000');
  allowedOrigins.add('http://localhost:5173');
  allowedOrigins.add('http://127.0.0.1:3000');
  allowedOrigins.add('http://127.0.0.1:5173');
}

app.use(
  cors({
    origin(origin, callback) {
      // Allow server-to-server, Postman, and curl requests (no Origin header)
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');
      if (allowedOrigins.has(normalized)) return callback(null, true);
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key'],
  })
);

// Request logging
app.use(morgan(env.isProduction ? 'combined' : 'dev'));

// Body parsing limits
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Static local uploads fallback (active when Cloudinary credentials are not set)
app.use('/uploads', express.static(LOCAL_UPLOAD_ROOT));

// Global rate limit
app.use('/api/v1', globalLimiter);

// API v1 routes
app.use('/api/v1', apiRoutes);

// Ignore browser favicon probes cleanly
app.get('/favicon.ico', (req, res) => res.status(204).end());

// Root info endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'Chilika EcoWatch API',
    version: '1.0.0',
    health: '/api/v1/health',
    storage: env.hasCloudinary ? 'cloudinary' : 'local-disk',
  });
});

// 404 & central error handling
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
