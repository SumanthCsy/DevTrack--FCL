// Cloudinary file metadata and linked application fields.
import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    // Owner and optional related application.
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    // Cloudinary asset details and original file metadata.
    applicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Application' },
    name: { type: String, required: true, trim: true },
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    resourceType: { type: String, enum: ['image', 'raw'], required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
  },
  { timestamps: true },
);

export default mongoose.model('Document', documentSchema);
