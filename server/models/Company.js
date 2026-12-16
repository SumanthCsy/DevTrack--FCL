import mongoose from 'mongoose';

const companySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true },
  website: String,
  industry: String,
  location: String,
  notes: String,
}, { timestamps: true });

export default mongoose.model('Company', companySchema);
