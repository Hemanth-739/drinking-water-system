import express from 'express';
import SupplyNotice from '../models/SupplyNotice.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// GET /api/notices — List supply notices (optionally activeOnly=true)
router.get('/', async (req, res) => {
  try {
    const query = req.query.activeOnly === 'true' ? { isActive: true } : {};
    const notices = await SupplyNotice.find(query).sort({ createdAt: -1 }).lean();
    return res.json({ notices });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch supply notices.' });
  }
});

// POST /api/notices — Admin creates supply schedule/maintenance advisory
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { title, message, type = 'Schedule', affectedArea = 'All Wards - Peddavaram', sourceId = '' } = req.body;
    if (!title || !message) {
      return res.status(400).json({ message: 'Notice title and message are required.' });
    }
    const notice = await SupplyNotice.create({
      title: String(title).trim(),
      message: String(message).trim(),
      type,
      affectedArea,
      sourceId: String(sourceId).toUpperCase().trim(),
      createdBy: req.user.name,
    });
    return res.status(201).json({ notice });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to create supply notice.' });
  }
});

// PATCH /api/notices/:id — Admin toggles or edits notice
router.patch('/:id', protect, adminOnly, async (req, res) => {
  try {
    const notice = await SupplyNotice.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!notice) {
      return res.status(404).json({ message: 'Supply notice not found.' });
    }
    return res.json({ notice });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update notice.' });
  }
});

// DELETE /api/notices/:id — Admin deletes notice
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const deleted = await SupplyNotice.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Supply notice not found.' });
    }
    return res.json({ message: 'Supply notice deleted.' });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to delete notice.' });
  }
});

export default router;
