import express from 'express';
import User from '../models/User.js';
import { protect, signToken } from '../middleware/auth.js';

const router = express.Router();

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    village: user.village,
    ward: user.ward,
    role: user.role,
    createdAt: user.createdAt,
  };
}

// POST /api/auth/register — Citizen sign-up
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone = '', village = 'Peddavaram', ward = 'Ward 1' } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }

    const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      password,
      phone: String(phone).trim(),
      village: String(village).trim() || 'Peddavaram',
      ward: String(ward).trim() || 'Ward 1',
      role: 'user',
    });

    const token = signToken(user);
    return res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Registration failed.' });
  }
});

// POST /api/auth/login — User or Admin sign-in
router.post('/login', async (req, res) => {
  try {
    const { email, password, portal } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (portal === 'admin' && user.role !== 'admin') {
      return res.status(403).json({
        message: 'This account is a Citizen account. Please use Citizen Sign In or an Admin account.',
      });
    }

    const token = signToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Sign in failed.' });
  }
});

// GET /api/auth/me — Current authenticated profile
router.get('/me', protect, async (req, res) => {
  return res.json({ user: sanitizeUser(req.user) });
});

export default router;
