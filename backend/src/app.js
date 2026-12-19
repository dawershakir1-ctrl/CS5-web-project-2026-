const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const buildRoutes = require('./routes');
const { notFound, errorHandler } = require('./routes/middleware');

function createApp({ services, tokens, userRepo }, { clientOrigin = 'http://localhost:5173', rateLimiting = true, isProd = false } = {}) {
  const app = express();
  app.disable('x-powered-by');
  if (isProd) app.set('trust proxy', 1); // behind Render/Heroku's proxy

  app.use(helmet()); // security headers
  app.use(cors({
    origin: clientOrigin.split(',').map((s) => s.trim()),
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 600,
  }));
  app.use(express.json({ limit: '10kb' })); // small bodies only

  const limiter = (windowMs, limit, message) =>
    rateLimiting
      ? rateLimit({ windowMs, limit, standardHeaders: true, legacyHeaders: false, message: { error: { message, code: 'RATE_LIMITED' } } })
      : (req, res, next) => next();

  app.use(limiter(15 * 60 * 1000, 300, 'Too many requests. Please slow down.'));
  const authLimiter = limiter(15 * 60 * 1000, 20, 'Too many sign-in attempts. Try again in a few minutes.');

  app.use(buildRoutes({ services, tokens, userRepo, authLimiter }));
  app.use(notFound);
  app.use(errorHandler());
  return app;
}
module.exports = { createApp };
