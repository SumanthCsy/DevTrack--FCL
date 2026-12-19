// User account credentials and profile fields.
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    // Account identity and sign-in credentials.
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    // Optional profile details shown in the workspace.
    profileImage: String,
    jobTitle: String,
    bio: { type: String, maxlength: 180, trim: true },
    phone: { type: String, trim: true, maxlength: 30 },
    location: String,
  },
  { timestamps: true },
);

export default mongoose.model('User', userSchema);
