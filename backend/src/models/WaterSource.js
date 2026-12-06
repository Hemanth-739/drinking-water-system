import mongoose from 'mongoose';

const waterSourceSchema = new mongoose.Schema(
  {
    sourceId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['Borewell', 'Public Tap', 'Hand Pump', 'Overhead Tank', 'RO Plant'],
      required: true,
    },
    village: {
      type: String,
      required: true,
      trim: true,
      default: 'Peddavaram',
    },
    ward: {
      type: String,
      required: true,
      trim: true,
    },
    supplyStatus: {
      type: String,
      enum: ['Active', 'Low Pressure', 'Maintenance', 'Suspended', 'Contaminated'],
      default: 'Active',
    },
    supplySchedule: {
      type: String,
      default: '06:00 AM - 09:00 AM & 05:00 PM - 07:30 PM',
    },
    dailyCapacityLiters: {
      type: Number,
      default: 15000,
    },
    lastTestedAt: {
      type: Date,
      default: null,
    },
    lastCleanedAt: {
      type: Date,
      default: null,
    },
    latestReadings: {
      ph: { type: Number, default: null },
      tds: { type: Number, default: null },
      turbidity: { type: Number, default: null },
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
      notes: { type: String, default: '' },
    },
    advisoryNote: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

export default mongoose.model('WaterSource', waterSourceSchema);
