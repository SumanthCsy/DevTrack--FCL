// Interview schedule, preparation, and result fields.
import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema(
  {
    // Owner, related application, and interview schedule.
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    applicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Application' },
    round: { type: String, default: 'Round 1' },
    interviewType: String,
    interviewMode: { type: String, enum: ['Online', 'Offline'], default: 'Online' },
    interviewDate: { type: Date, required: true },
    meetingLink: String,
    location: String,
    interviewer: String,
    // Preparation notes, feedback, and interview outcome.
    preparationNotes: String,
    feedback: String,
    result: {
      type: String,
      enum: ['Scheduled', 'Completed', 'Cancelled', 'Rescheduled'],
      default: 'Scheduled',
    },
  },
  { timestamps: true },
);

export default mongoose.model('Interview', interviewSchema);
