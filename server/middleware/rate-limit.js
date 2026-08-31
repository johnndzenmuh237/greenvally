const rateLimit = require('express-rate-limit');

/** General API limiter — generous, just to blunt abuse/scraping. */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please slow down and try again shortly.' },
});

/** Tighter limiter for public, unauthenticated write endpoints (registration, applications, login). */
const publicWriteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many submissions from this device. Please try again later.' },
});

/** Very tight limiter for the payment webhook endpoint to blunt flooding attempts. */
const webhookLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { apiLimiter, publicWriteLimiter, webhookLimiter };
