import express from 'express';
import Notification from '../models/Notification.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// GET /api/user/notifications — Logged-in user's confirmation receipts and status alerts
router.get('/notifications', protect, async (req, res) => {
  try {
    const notifications = await Notification.find({
      $or: [{ user: req.user._id }, { recipientEmail: req.user.email }],
    })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();
    return res.json({ notifications });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load notifications.' });
  }
});

export default router;
