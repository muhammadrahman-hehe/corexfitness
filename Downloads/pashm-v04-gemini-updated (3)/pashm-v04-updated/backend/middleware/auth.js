// backend/middleware/auth.js
// ─────────────────────────────────────────────────────────────────────────────
// No changes needed — auth middleware is correct.
// Documented here for completeness with added JSDoc.
// ─────────────────────────────────────────────────────────────────────────────
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Protect middleware — validates JWT and attaches user to req.
 * Usage: router.get('/protected', protect, handler)
 */
export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorised — no token' });
  }

  try {
    const token = authHeader.split(' ')[1];

    // jwt.verify throws on: expired, tampered, wrong algorithm, wrong secret
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) return res.status(401).json({ message: 'User not found' });

    next();
  } catch {
    // Covers: JsonWebTokenError, TokenExpiredError, NotBeforeError
    res.status(401).json({ message: 'Token invalid or expired' });
  }
};
