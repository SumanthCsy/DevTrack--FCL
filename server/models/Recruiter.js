// Recruiter contact fields for each signed-in user.
import mongoose from 'mongoose';

const recruiterSchema = new mongoose.Schema(
  {
    // Owner and recruiter contact information.
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true },
    email: String,
    phone: String,
    linkedinUrl: String,
    company: String,
    notes: String,
  },
  { timestamps: true },
);

export default mongoose.model('Recruiter', recruiterSchema);
