import mongoose from 'mongoose';

const timelineEntrySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: '' },
    updatedBy: { type: String, default: 'System' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const complaintSchema = new mongoose.Schema(
  {
    sampleId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reporterName: { type: String, required: true, trim: true },
    reporterEmail: { type: String, required: true, trim: true },
    reporterPhone: { type: String, default: '', trim: true },
    village: { type: String, default: 'Peddavaram', trim: true },
    ward: { type: String, default: 'Ward 1', trim: true },
    sourceId: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    waterSource: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'WaterSource',
      default: null,
    },
    sourceType: {
      type: String,
      enum: ['Borewell', 'Public Tap', 'Hand Pump', 'Overhead Tank', 'RO Plant', 'Household Stored'],
      default: 'Borewell',
    },
    category: {
      type: String,
      enum: [
        'Water source not working',
        'Damaged water source',
        'Irregular or poor water quality',
        'Reading outside reference range',
        'Contamination / Stagnation near source',
        'Supply timing / low pressure',
        'Other maintenance issue',
      ],
      required: true,
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    description: {
      type: String,
      required: [true, 'Description of the water concern is required'],
      trim: true,
    },
    collectionDate: {
      type: Date,
      default: Date.now,
    },
    measurements: {
      ph: { type: Number, default: null },
      tds: { type: Number, default: null },
      turbidity: { type: Number, default: null },
      odour: { type: String, default: 'Not reported' },
      appearance: { type: String, default: 'Not reported' },
      measurementMethod: {
        type: String,
        enum: ['Digital Meter', 'Field Test Kit', 'Approved Lab Test', 'Visual Observation Only'],
        default: 'Visual Observation Only',
      },
      isLabVerified: { type: Boolean, default: false },
    },
    indicativeStatus: {
      type: String,
      enum: [
        'Within Reference Range',
        'Review Needed',
        'Outside Reference Range',
        'Unavailable / Untested',
      ],
      default: 'Unavailable / Untested',
    },
    imageUrl: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Pending', 'In Review', 'Lab Testing', 'Maintenance Assigned', 'Resolved', 'Rejected'],
      default: 'Pending',
    },
    assignedTeam: {
      type: String,
      default: 'Unassigned',
    },
    adminRemarks: {
      type: String,
      default: '',
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    timeline: [timelineEntrySchema],
  },
  { timestamps: true }
);

export default mongoose.model('Complaint', complaintSchema);
