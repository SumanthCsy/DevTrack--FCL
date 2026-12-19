// MongoDB connection setup and status logging.
import mongoose from 'mongoose';

// MongoDB startup connection.
export async function connectDB() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB connected');
}
