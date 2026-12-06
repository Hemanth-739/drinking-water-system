import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    recipientEmail: { type: String, required: true, trim: true },
    recipientName: { type: String, required: true, trim: true },
    sampleId: { type: String, default: '' },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    channel: {
      type: String,
      enum: ['Email & Portal', 'Portal'],
      default: 'Portal',
    },
    status: {
      type: String,
      enum: ['Sent', 'Logged'],
      default: 'Logged',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Notification', notificationSchema);
