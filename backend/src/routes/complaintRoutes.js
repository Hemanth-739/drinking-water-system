import express from 'express';
import Complaint from '../models/Complaint.js';
import WaterSource from '../models/WaterSource.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { uploadEvidence } from '../middleware/upload.js';
import {
  evaluateWaterQuality,
  generateSampleId,
  parseOptionalNumber,
} from '../utils/waterQuality.js';
import { sendConfirmationNotification } from '../utils/notify.js';

const router = express.Router();

// POST /api/complaints — Authenticated user submits a water quality complaint / sample report
router.post('/', protect, uploadEvidence.single('image'), async (req, res) => {
  try {
    const {
      sourceId,
      sourceType,
      category,
      priority = 'Medium',
      description,
      collectionDate,
      village,
      ward,
      ph,
      tds,
      turbidity,
      odour = 'Not reported',
      appearance = 'Not reported',
      measurementMethod = 'Visual Observation Only',
    } = req.body;

    if (!sourceId || !category || !description) {
      return res.status(400).json({
        message: 'Water source ID, problem category, and description are required.',
      });
    }

    const normalizedSourceId = String(sourceId).toUpperCase().trim();
    const linkedSource = await WaterSource.findOne({ sourceId: normalizedSourceId });

    const parsedPh = parseOptionalNumber(ph);
    const parsedTds = parseOptionalNumber(tds);
    const parsedTurb = parseOptionalNumber(turbidity);
    const { indicativeStatus } = evaluateWaterQuality({
      ph: parsedPh,
      tds: parsedTds,
      turbidity: parsedTurb,
    });

    const sampleId = await generateSampleId(Complaint);
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : '';

    // Auto-escalate priority if readings are severely out of range or contamination reported
    let computedPriority = priority;
    if (
      indicativeStatus === 'Outside Reference Range' ||
      category === 'Contamination / Stagnation near source'
    ) {
      if (computedPriority === 'Low' || computedPriority === 'Medium') {
        computedPriority = 'High';
      }
    }

    const complaint = await Complaint.create({
      sampleId,
      user: req.user._id,
      reporterName: req.user.name,
      reporterEmail: req.user.email,
      reporterPhone: req.user.phone || '',
      village: village || linkedSource?.village || req.user.village || 'Peddavaram',
      ward: ward || linkedSource?.ward || req.user.ward || 'Ward 1',
      sourceId: normalizedSourceId,
      waterSource: linkedSource ? linkedSource._id : null,
      sourceType: sourceType || linkedSource?.type || 'Borewell',
      category,
      priority: computedPriority,
      description: String(description).trim(),
      collectionDate: collectionDate ? new Date(collectionDate) : new Date(),
      measurements: {
        ph: parsedPh,
        tds: parsedTds,
        turbidity: parsedTurb,
        odour,
        appearance,
        measurementMethod,
        isLabVerified: false,
      },
      indicativeStatus,
      imageUrl,
      status: 'Pending',
      assignedTeam: 'Unassigned',
      timeline: [
        {
          status: 'Pending',
          note: 'Complaint & sample record submitted by citizen.',
          updatedBy: req.user.name,
        },
      ],
    });

    // Send/log confirmation receipt
    await sendConfirmationNotification({
      userId: req.user._id,
      recipientEmail: req.user.email,
      recipientName: req.user.name,
      sampleId: complaint.sampleId,
      subject: `Sample & Complaint Confirmation: ${complaint.sampleId}`,
      message: `Hello ${req.user.name}, your water quality report (${complaint.sampleId}) for source ${complaint.sourceId} (${complaint.category}) has been received and logged for review by the Water Supply Administration.`,
    });

    return res.status(201).json({ complaint });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to submit complaint.' });
  }
});

// GET /api/complaints/my — Logged-in user's own submitted complaints
router.get('/my', protect, async (req, res) => {
  try {
    const complaints = await Complaint.find({ user: req.user._id })
      .populate('waterSource', 'name type village ward supplyStatus supplySchedule')
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ complaints });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load your complaints.' });
  }
});

// GET /api/complaints/lookup/:sampleId — Lookup sample/complaint record by unique Sample ID
router.get('/lookup/:sampleId', async (req, res) => {
  try {
    const sampleId = String(req.params.sampleId).toUpperCase().trim();
    const complaint = await Complaint.findOne({ sampleId })
      .populate('waterSource', 'sourceId name type village ward supplyStatus supplySchedule')
      .select('-reporterPhone -reporterEmail')
      .lean();

    if (!complaint) {
      return res.status(404).json({ message: `No record found for Sample ID ${sampleId}.` });
    }
    return res.json({ complaint });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to lookup sample record.' });
  }
});

// GET /api/complaints — Admin views all complaints with filtering
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { status, category, priority, sourceId, search } = req.query;
    const query = {};
    if (status && status !== 'All') query.status = status;
    if (category && category !== 'All') query.category = category;
    if (priority && priority !== 'All') query.priority = priority;
    if (sourceId && sourceId !== 'All') query.sourceId = String(sourceId).toUpperCase().trim();
    if (search) {
      const rx = new RegExp(String(search).trim(), 'i');
      query.$or = [
        { sampleId: rx },
        { sourceId: rx },
        { reporterName: rx },
        { reporterEmail: rx },
        { village: rx },
        { ward: rx },
        { description: rx },
      ];
    }

    const complaints = await Complaint.find(query)
      .populate('waterSource', 'name type village ward supplyStatus')
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ complaints });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load complaints.' });
  }
});

// GET /api/complaints/:id — Owner or Admin views full complaint details
router.get('/:id', protect, async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('waterSource', 'sourceId name type village ward supplyStatus supplySchedule')
      .lean();
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint record not found.' });
    }
    if (req.user.role !== 'admin' && String(complaint.user) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Not authorized to view this complaint.' });
    }
    return res.json({ complaint });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to load complaint.' });
  }
});

// PATCH /api/complaints/:id — Admin manages complaint status, team assignment, and lab readings
router.patch('/:id', protect, adminOnly, async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint record not found.' });
    }

    const {
      status,
      priority,
      assignedTeam,
      adminRemarks,
      ph,
      tds,
      turbidity,
      measurementMethod,
      isLabVerified,
      syncToSource,
    } = req.body;

    const prevStatus = complaint.status;

    if (status !== undefined) {
      complaint.status = status;
      if (status === 'Resolved' && !complaint.resolvedAt) {
        complaint.resolvedAt = new Date();
      } else if (status !== 'Resolved') {
        complaint.resolvedAt = null;
      }
    }
    if (priority !== undefined) complaint.priority = priority;
    if (assignedTeam !== undefined) complaint.assignedTeam = assignedTeam;
    if (adminRemarks !== undefined) complaint.adminRemarks = adminRemarks;

    if (
      ph !== undefined ||
      tds !== undefined ||
      turbidity !== undefined ||
      measurementMethod !== undefined ||
      isLabVerified !== undefined
    ) {
      const nextPh = ph !== undefined ? parseOptionalNumber(ph) : complaint.measurements.ph;
      const nextTds = tds !== undefined ? parseOptionalNumber(tds) : complaint.measurements.tds;
      const nextTurb =
        turbidity !== undefined ? parseOptionalNumber(turbidity) : complaint.measurements.turbidity;

      complaint.measurements.ph = nextPh;
      complaint.measurements.tds = nextTds;
      complaint.measurements.turbidity = nextTurb;
      if (measurementMethod !== undefined) {
        complaint.measurements.measurementMethod = measurementMethod;
      }
      if (isLabVerified !== undefined) {
        complaint.measurements.isLabVerified = Boolean(isLabVerified);
      }

      const evalResult = evaluateWaterQuality({ ph: nextPh, tds: nextTds, turbidity: nextTurb });
      complaint.indicativeStatus = evalResult.indicativeStatus;
    }

    const timelineNoteParts = [];
    if (status && status !== prevStatus) {
      timelineNoteParts.push(`Status changed to ${status}`);
    }
    if (assignedTeam) {
      timelineNoteParts.push(`Assigned: ${assignedTeam}`);
    }
    if (adminRemarks) {
      timelineNoteParts.push(adminRemarks);
    }

    if (timelineNoteParts.length > 0) {
      complaint.timeline.push({
        status: complaint.status,
        note: timelineNoteParts.join(' • '),
        updatedBy: req.user.name,
      });
    }

    await complaint.save();

    // Optionally sync verified readings back to the linked WaterSource
    if (syncToSource && complaint.waterSource) {
      const source = await WaterSource.findById(complaint.waterSource);
      if (source) {
        source.latestReadings = {
          ph: complaint.measurements.ph,
          tds: complaint.measurements.tds,
          turbidity: complaint.measurements.turbidity,
          indicativeStatus: complaint.indicativeStatus,
          notes: complaint.adminRemarks || `Updated from sample ${complaint.sampleId}`,
        };
        source.lastTestedAt = new Date();
        await source.save();
      }
    }

    // Notify citizen of status/remarks update
    if (status && status !== prevStatus) {
      await sendConfirmationNotification({
        userId: complaint.user,
        recipientEmail: complaint.reporterEmail,
        recipientName: complaint.reporterName,
        sampleId: complaint.sampleId,
        subject: `Status Update for ${complaint.sampleId}: ${complaint.status}`,
        message: `Hello ${complaint.reporterName}, your report ${complaint.sampleId} (${complaint.sourceId}) is now "${complaint.status}". ${complaint.adminRemarks ? `Admin note: ${complaint.adminRemarks}` : ''}`,
      });
    }

    const populated = await Complaint.findById(complaint._id)
      .populate('waterSource', 'sourceId name type village ward supplyStatus')
      .lean();

    return res.json({ complaint: populated });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update complaint.' });
  }
});

// DELETE /api/complaints/:id — Admin deletes complaint
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const deleted = await Complaint.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Complaint record not found.' });
    }
    return res.json({ message: `Complaint ${deleted.sampleId} deleted.` });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to delete complaint.' });
  }
});

export default router;
