import express from 'express';
import Complaint from '../models/Complaint.js';
import WaterSource from '../models/WaterSource.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import SupplyNotice from '../models/SupplyNotice.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// GET /api/admin/dashboard — Aggregated metrics for admin overview
router.get('/dashboard', protect, adminOnly, async (_req, res) => {
  try {
    const [complaints, sources, usersCount, activeNoticesCount, recentNotifications] =
      await Promise.all([
        Complaint.find().sort({ createdAt: -1 }).lean(),
        WaterSource.find().sort({ sourceId: 1 }).lean(),
        User.countDocuments({ role: 'user' }),
        SupplyNotice.countDocuments({ isActive: true }),
        Notification.find().sort({ createdAt: -1 }).limit(8).lean(),
      ]);

    const statusCounts = {
      Pending: 0,
      'In Review': 0,
      'Lab Testing': 0,
      'Maintenance Assigned': 0,
      Resolved: 0,
      Rejected: 0,
    };
    const categoryCounts = {};
    const qualityCounts = {
      'Within Reference Range': 0,
      'Review Needed': 0,
      'Outside Reference Range': 0,
      'Unavailable / Untested': 0,
    };

    let resolutionHoursTotal = 0;
    let resolvedWithTime = 0;

    for (const c of complaints) {
      statusCounts[c.status] = (statusCounts[c.status] || 0) + 1;
      categoryCounts[c.category] = (categoryCounts[c.category] || 0) + 1;
      qualityCounts[c.indicativeStatus] = (qualityCounts[c.indicativeStatus] || 0) + 1;

      if (c.status === 'Resolved' && c.resolvedAt && c.createdAt) {
        const diffHrs = (new Date(c.resolvedAt) - new Date(c.createdAt)) / (1000 * 60 * 60);
        if (diffHrs >= 0) {
          resolutionHoursTotal += diffHrs;
          resolvedWithTime += 1;
        }
      }
    }

    const supplySummary = {
      totalSources: sources.length,
      active: sources.filter((s) => s.supplyStatus === 'Active').length,
      maintenanceOrLow: sources.filter(
        (s) => s.supplyStatus === 'Maintenance' || s.supplyStatus === 'Low Pressure'
      ).length,
      criticalOrSuspended: sources.filter(
        (s) => s.supplyStatus === 'Suspended' || s.supplyStatus === 'Contaminated'
      ).length,
    };

    return res.json({
      stats: {
        totalComplaints: complaints.length,
        openComplaints:
          complaints.length - (statusCounts.Resolved + statusCounts.Rejected),
        resolvedComplaints: statusCounts.Resolved,
        avgResolutionHours:
          resolvedWithTime > 0 ? Number((resolutionHoursTotal / resolvedWithTime).toFixed(1)) : 0,
        registeredCitizens: usersCount,
        activeNotices: activeNoticesCount,
      },
      statusCounts,
      categoryCounts,
      qualityCounts,
      supplySummary,
      recentComplaints: complaints.slice(0, 6),
      recentNotifications,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load admin dashboard.' });
  }
});

// GET /api/admin/users — List registered citizens and admins
router.get('/users', protect, adminOnly, async (_req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 }).lean();
    const counts = await Complaint.aggregate([
      { $group: { _id: '$user', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

    const enriched = users.map((u) => ({
      ...u,
      complaintCount: countMap.get(String(u._id)) || 0,
    }));

    return res.json({ users: enriched });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load users.' });
  }
});

// GET /api/admin/notifications — View confirmation receipts & notification history
router.get('/notifications', protect, adminOnly, async (_req, res) => {
  try {
    const notifications = await Notification.find().sort({ createdAt: -1 }).limit(50).lean();
    return res.json({ notifications });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load notifications.' });
  }
});

export default router;
