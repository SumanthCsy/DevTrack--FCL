// Company research fields for each signed-in user.
import mongoose from 'mongoose';

const companySchema = new mongoose.Schema(
  {
    // Owner and saved company research details.
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true },
    website: String,
    industry: String,
    location: String,
    notes: String,
  },
  { timestamps: true },
);

export default mongoose.model('Company', companySchema);
