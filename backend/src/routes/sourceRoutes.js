import express from 'express';
import WaterSource from '../models/WaterSource.js';
import Complaint from '../models/Complaint.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { evaluateWaterQuality, parseOptionalNumber } from '../utils/waterQuality.js';

const router = express.Router();

// GET /api/sources — Public/Authenticated list of water sources & supply status
router.get('/', async (req, res) => {
  try {
    const { village, type, supplyStatus, search } = req.query;
    const query = {};
    if (village && village !== 'All') query.village = village;
    if (type && type !== 'All') query.type = type;
    if (supplyStatus && supplyStatus !== 'All') query.supplyStatus = supplyStatus;
    if (search) {
      const rx = new RegExp(String(search).trim(), 'i');
      query.$or = [{ sourceId: rx }, { name: rx }, { ward: rx }, { village: rx }];
    }

    const sources = await WaterSource.find(query).sort({ sourceId: 1 }).lean();
    return res.json({ sources });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch water sources.' });
  }
});

// GET /api/sources/:sourceId — Lookup a specific water source and its recent sample/complaint records
router.get('/:sourceId', async (req, res) => {
  try {
    const sourceId = String(req.params.sourceId).toUpperCase().trim();
    const source = await WaterSource.findOne({ sourceId }).lean();
    if (!source) {
      return res.status(404).json({ message: `Water source ${sourceId} not found.` });
    }

    const recentReports = await Complaint.find({ sourceId })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('sampleId category status priority indicativeStatus measurements collectionDate createdAt')
      .lean();

    return res.json({ source, recentReports });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch water source details.' });
  }
});

// POST /api/sources — Admin creates a new water source
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const {
      sourceId,
      name,
      type,
      village = 'Peddavaram',
      ward,
      supplyStatus = 'Active',
      supplySchedule = '06:00 AM - 09:00 AM & 05:00 PM - 07:30 PM',
      dailyCapacityLiters = 15000,
      advisoryNote = '',
      ph,
      tds,
      turbidity,
      notes = '',
    } = req.body;

    if (!sourceId || !name || !type || !ward) {
      return res.status(400).json({ message: 'Source ID, name, type, and ward are required.' });
    }

    const normalizedId = String(sourceId).toUpperCase().trim();
    const exists = await WaterSource.findOne({ sourceId: normalizedId });
    if (exists) {
      return res.status(409).json({ message: `Water source ${normalizedId} already exists.` });
    }

    const parsedPh = parseOptionalNumber(ph);
    const parsedTds = parseOptionalNumber(tds);
    const parsedTurb = parseOptionalNumber(turbidity);
    const evalResult = evaluateWaterQuality({ ph: parsedPh, tds: parsedTds, turbidity: parsedTurb });

    const source = await WaterSource.create({
      sourceId: normalizedId,
      name: String(name).trim(),
      type,
      village: String(village).trim(),
      ward: String(ward).trim(),
      supplyStatus,
      supplySchedule,
      dailyCapacityLiters: Number(dailyCapacityLiters) || 15000,
      lastTestedAt: parsedPh !== null || parsedTds !== null || parsedTurb !== null ? new Date() : null,
      lastCleanedAt: new Date(),
      latestReadings: {
        ph: parsedPh,
        tds: parsedTds,
        turbidity: parsedTurb,
        indicativeStatus: evalResult.indicativeStatus,
        notes,
      },
      advisoryNote,
    });

    return res.status(201).json({ source });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to create water source.' });
  }
});

// PUT /api/sources/:id — Admin updates supply status, schedule, readings, or advisory
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const source = await WaterSource.findById(req.params.id);
    if (!source) {
      return res.status(404).json({ message: 'Water source not found.' });
    }

    const {
      name,
      type,
      village,
      ward,
      supplyStatus,
      supplySchedule,
      dailyCapacityLiters,
      advisoryNote,
      lastCleanedAt,
      ph,
      tds,
      turbidity,
      notes,
    } = req.body;

    if (name !== undefined) source.name = String(name).trim();
    if (type !== undefined) source.type = type;
    if (village !== undefined) source.village = String(village).trim();
    if (ward !== undefined) source.ward = String(ward).trim();
    if (supplyStatus !== undefined) source.supplyStatus = supplyStatus;
    if (supplySchedule !== undefined) source.supplySchedule = supplySchedule;
    if (dailyCapacityLiters !== undefined) source.dailyCapacityLiters = Number(dailyCapacityLiters) || 0;
    if (advisoryNote !== undefined) source.advisoryNote = advisoryNote;
    if (lastCleanedAt !== undefined && lastCleanedAt) source.lastCleanedAt = new Date(lastCleanedAt);

    if (ph !== undefined || tds !== undefined || turbidity !== undefined || notes !== undefined) {
      const nextPh = ph !== undefined ? parseOptionalNumber(ph) : source.latestReadings.ph;
      const nextTds = tds !== undefined ? parseOptionalNumber(tds) : source.latestReadings.tds;
      const nextTurb =
        turbidity !== undefined ? parseOptionalNumber(turbidity) : source.latestReadings.turbidity;
      const evalResult = evaluateWaterQuality({ ph: nextPh, tds: nextTds, turbidity: nextTurb });

      source.latestReadings = {
        ph: nextPh,
        tds: nextTds,
        turbidity: nextTurb,
        indicativeStatus: evalResult.indicativeStatus,
        notes: notes !== undefined ? notes : source.latestReadings.notes,
      };
      if (nextPh !== null || nextTds !== null || nextTurb !== null) {
        source.lastTestedAt = new Date();
      }
    }

    await source.save();
    return res.json({ source });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update water source.' });
  }
});

// DELETE /api/sources/:id — Admin deletes water source
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const deleted = await WaterSource.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Water source not found.' });
    }
    return res.json({ message: `Water source ${deleted.sourceId} deleted.` });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to delete water source.' });
  }
});

export default router;
