import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Application from '../models/Application.js';
import Interview from '../models/Interview.js';
import Reminder from '../models/Reminder.js';
import Recruiter from '../models/Recruiter.js';
import Company from '../models/Company.js';
import { getConfiguredCloudinary } from '../config/cloudinary.js';
import Document from '../models/Document.js';

// Session, profile, and account operations.
// Signed session token generation.
function createToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

// Secure session cookie settings.
function setAuthCookie(res, token) {
  res.cookie('devtrack_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

// New user registration with a hashed password and session cookie.
export async function register(req, res) {
  const { name, email, password } = req.body;
  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) return res.status(400).json({ message: 'An account with this email already exists' });
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, password: passwordHash });
  const token = createToken(user._id);
  setAuthCookie(res, token);
  res.status(201).json({ user: { id: user._id, name: user.name, email: user.email } });
}

// User login with password verification and session creation.
export async function login(req, res) {
  const user = await User.findOne({ email: req.body.email.toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  const token = createToken(user._id);
  setAuthCookie(res, token);
  res.json({ user: { id: user._id, name: user.name, email: user.email } });
}

// Session cookie removal during logout.
export function logout(req, res) {
  res.clearCookie('devtrack_token');
  res.json({ message: 'Logged out' });
}

// Current signed-in user lookup.
export async function me(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ user });
}

// Allowlisted profile field updates.
export async function updateProfile(req, res) {
  const allowed = ['name', 'jobTitle', 'bio', 'phone', 'location'];
  const update = {};
  allowed.forEach((key) => {
    if (req.body[key] !== undefined) update[key] = req.body[key];
  });
  const user = await User.findByIdAndUpdate(req.user.id, update, {
    new: true,
    runValidators: true,
  });
  res.json({ user });
}

// Cloudinary profile photo upload and user record update.
export async function uploadProfileImage(req, res) {
  if (!req.file) return res.status(400).json({ message: 'Choose an image to upload.' });

  const cloudinary = getConfiguredCloudinary(
    'Profile image upload is unavailable until Cloudinary is configured on the server.',
  );
  const imageUrl = await new Promise((resolve, reject) => {
    const upload = cloudinary.uploader.upload_stream(
      {
        folder: 'devtrack/profiles',
        resource_type: 'image',
        transformation: [{ width: 800, height: 800, crop: 'limit' }],
      },
      (error, result) => {
        if (error) reject(error);
        else if (!result?.secure_url) {
          const uploadError = new Error('Cloudinary did not return the uploaded profile image.');
          uploadError.statusCode = 502;
          reject(uploadError);
        } else resolve(result.secure_url);
      },
    );
    upload.end(req.file.buffer);
  });

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { profileImage: imageUrl },
    { new: true, runValidators: true },
  );
  if (!user) return res.status(404).json({ message: 'User not found.' });
  res.json({ user });
}

// Current password verification and password replacement.
export async function changePassword(req, res) {
  const user = await User.findById(req.user.id).select('+password');
  if (!(await bcrypt.compare(req.body.currentPassword, user.password))) {
    return res.status(400).json({ message: 'Current password is incorrect' });
  }
  user.password = await bcrypt.hash(req.body.newPassword, 12);
  await user.save();
  res.json({ message: 'Password changed successfully' });
}

// Account and owned-record deletion, including stored documents.
export async function deleteAccount(req, res) {
  const documents = await Document.find({ userId: req.user.id }).select('publicId resourceType');
  if (documents.length) {
    const cloudinary = getConfiguredCloudinary(
      'Cannot delete this account until its stored documents can be removed from Cloudinary.',
    );
    await Promise.all(
      documents.map((document) =>
        cloudinary.uploader.destroy(document.publicId, { resource_type: document.resourceType }),
      ),
    );
  }
  await Promise.all([
    Application.deleteMany({ userId: req.user.id }),
    Interview.deleteMany({ userId: req.user.id }),
    Reminder.deleteMany({ userId: req.user.id }),
    Recruiter.deleteMany({ userId: req.user.id }),
    Company.deleteMany({ userId: req.user.id }),
    Document.deleteMany({ userId: req.user.id }),
  ]);
  await User.findByIdAndDelete(req.user.id);
  res.clearCookie('devtrack_token');
  res.json({ message: 'Account deleted' });
}
