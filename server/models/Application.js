// Job application fields and status history.
import mongoose from 'mongoose';

const statusHistorySchema = new mongoose.Schema(
  {
    status: String,
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const applicationSchema = new mongoose.Schema(
  {
    // User ownership and company information.
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: { type: String, required: true, trim: true },
    companyWebsite: String,
    // Role description, work preferences, and compensation details.
    jobTitle: { type: String, required: true, trim: true },
    description: String,
    location: String,
    workMode: { type: String, enum: ['Remote', 'Hybrid', 'On-site', ''], default: '' },
    employmentType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Contract', 'Internship', ''],
      default: '',
    },
    salary: String,
    experienceLevel: String,
    jobUrl: String,
    source: String,
    appliedDate: { type: Date, default: Date.now },
    recruiter: { name: String, email: String, phone: String },
    notes: String,
    // Hiring stage, change history, and follow-up tracking.
    status: {
      type: String,
      enum: ['Saved', 'Applied', 'Assessment', 'Interview', 'Selected', 'Rejected', 'Withdrawn'],
      default: 'Saved',
      index: true,
    },
    statusHistory: [statusHistorySchema],
    isFavorite: { type: Boolean, default: false },
    isArchived: { type: Boolean, default: false },
    followUpDate: Date,
  },
  { timestamps: true },
);

applicationSchema.index({ company: 'text', jobTitle: 'text', location: 'text' });
export default mongoose.model('Application', applicationSchema);
