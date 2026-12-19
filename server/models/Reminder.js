// Dated follow-up reminder fields and linked application.
import mongoose from 'mongoose';

const reminderSchema = new mongoose.Schema(
  {
    // Owner and optional related application.
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    applicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Application' },
    title: { type: String, required: true },
    description: String,
    reminderDate: { type: Date, required: true },
    // Reminder progress.
    status: { type: String, enum: ['Pending', 'Completed'], default: 'Pending' },
  },
  { timestamps: true },
);

export default mongoose.model('Reminder', reminderSchema);
