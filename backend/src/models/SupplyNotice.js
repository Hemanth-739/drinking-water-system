import mongoose from 'mongoose';

const supplyNoticeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['Schedule', 'Maintenance', 'Alert', 'Advisory'],
      default: 'Schedule',
    },
    affectedArea: { type: String, default: 'All Wards - Peddavaram' },
    sourceId: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    createdBy: { type: String, default: 'Water Supply Admin' },
  },
  { timestamps: true }
);

export default mongoose.model('SupplyNotice', supplyNoticeSchema);
