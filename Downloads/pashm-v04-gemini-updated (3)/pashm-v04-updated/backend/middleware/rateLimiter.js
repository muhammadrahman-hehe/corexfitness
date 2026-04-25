// backend/middleware/rateLimiter.js
// ─────────────────────────────────────────────────────────────────────────────
// Bug Fixed: No rate limiting on auth endpoints → brute-force password attacks
// Fix: Express-rate-limit with separate configs for auth vs general API
// ─────────────────────────────────────────────────────────────────────────────
import rateLimit from 'express-rate-limit';

/**
 * Strict limiter for authentication endpoints.
 * Allows 10 attempts per 15 minutes per IP.
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Please try again in 15 minutes.' },
  skipSuccessfulRequests: true, // Don't count successful logins toward limit
});

/**
 * General API limiter — prevents API abuse.
 * Allows 100 requests per minute per IP.
 */
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests. Please slow down.' },
});

/**
 * Order limiter — prevents duplicate/spam orders.
 * Allows 5 orders per 10 minutes per IP.
 */
export const orderLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many orders placed. Please wait before trying again.' },
});
