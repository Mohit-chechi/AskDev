import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { validateAvatarUrl } from '../utils/avatar.js';

const router = express.Router();

function sanitizeUser(userDoc) {
  const obj = typeof userDoc.toObject === 'function' ? userDoc.toObject() : { ...userDoc };
  delete obj.passwordHash;
  delete obj.__v;
  return obj;
}

// POST /api/auth/register - Always creates a standard 'user' account
router.post('/register', authLimiter, async (req, res) => {
  try {
    const { name, email, password, bio, avatarUrl } = req.body;

    if (!name || String(name).trim().length < 2) {
      return res.status(400).json({ error: 'Name must be at least 2 characters' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      return res.status(400).json({ error: 'Please provide a valid email address' });
    }
    if (!password || String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const avatarCheck = validateAvatarUrl(avatarUrl);
    if (!avatarCheck.valid) {
      return res.status(400).json({ error: avatarCheck.error });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const cleanName = String(name).trim();
    const passwordHash = await bcrypt.hash(String(password), 10);

    // Security rule: role is strictly forced to 'user' on registration
    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      passwordHash,
      bio: bio ? String(bio).trim().slice(0, 300) : '',
      avatarUrl: avatarCheck.value || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(cleanName)}`,
      role: 'user',
      reputation: 1,
    });

    const token = signToken(user);
    res.status(201).json({
      message: 'Account registered successfully',
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }
    console.error('[Auth POST /register] Error:', error);
    res.status(500).json({ error: 'Failed to register account' });
  }
});

// POST /api/auth/login - Authenticate with email & password
router.post('/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail }).select('+passwordHash');

    if (!user || !user.passwordHash) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(String(password), user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    if (user.isSuspended) {
      return res.status(403).json({
        error: user.suspendedReason
          ? `Account suspended: ${user.suspendedReason}`
          : 'Your account has been suspended by an administrator.',
      });
    }

    const token = signToken(user);
    res.json({
      message: 'Signed in successfully',
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error('[Auth POST /login] Error:', error);
    res.status(500).json({ error: 'Failed to sign in' });
  }
});

// GET /api/auth/me - Return currently authenticated user
router.get('/me', requireAuth, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

// POST /api/auth/logout - Stateless JWT logout endpoint
router.post('/logout', (req, res) => {
  res.json({ message: 'Signed out successfully' });
});

export default router;
