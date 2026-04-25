// backend/routes/auth.js
// ─────────────────────────────────────────────────────────────────────────────
// Bug Fixed: No rate limiting → brute-force password attacks possible
//   Fix: authLimiter applied to both /login and /register.
//
// Bug Fixed: User enumeration possible via different error messages
//   Fix: Login always returns same 401 message regardless of whether
//        the email exists or the password is wrong.
// ─────────────────────────────────────────────────────────────────────────────
import { Router } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = Router();

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

// POST /api/auth/register
router.post('/register', authLimiter, async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Invalid field types' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      return res.status(400).json({ message: 'Enter a valid email address' });
    }

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) return res.status(409).json({ message: 'Email already registered' });

    const user = await User.create({ name: name.trim(), email, password });

    res.status(201).json({
      _id:   user._id,
      name:  user.name,
      email: user.email,
      token: signToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Invalid field types' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    // Bug Fixed: Use same error message for "user not found" and "wrong password"
    // to prevent user enumeration attacks.
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      _id:   user._id,
      name:  user.name,
      email: user.email,
      token: signToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
