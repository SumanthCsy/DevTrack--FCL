import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

function createToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function setAuthCookie(res, token) {
  res.cookie('devtrack_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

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

export async function login(req, res) {
  const user = await User.findOne({ email: req.body.email.toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  const token = createToken(user._id);
  setAuthCookie(res, token);
  res.json({ user: { id: user._id, name: user.name, email: user.email } });
}

export function logout(req, res) {
  res.clearCookie('devtrack_token');
  res.json({ message: 'Logged out' });
}

export async function me(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ user });
}

export async function updateProfile(req, res) {
  const allowed = ['name', 'jobTitle', 'location', 'profileImage'];
  const update = {};
  allowed.forEach((key) => {
    if (req.body[key] !== undefined) update[key] = req.body[key];
  });
  const user = await User.findByIdAndUpdate(req.user.id, update, { new: true, runValidators: true });
  res.json({ user });
}

export async function changePassword(req, res) {
  const user = await User.findById(req.user.id).select('+password');
  if (!(await bcrypt.compare(req.body.currentPassword, user.password))) {
    return res.status(400).json({ message: 'Current password is incorrect' });
  }
  user.password = await bcrypt.hash(req.body.newPassword, 12);
  await user.save();
  res.json({ message: 'Password changed successfully' });
}

export async function deleteAccount(req, res) {
  await Promise.all([
    import('../models/Application.js').then((m) => m.default.deleteMany({ userId: req.user.id })),
    import('../models/Interview.js').then((m) => m.default.deleteMany({ userId: req.user.id })),
    import('../models/Reminder.js').then((m) => m.default.deleteMany({ userId: req.user.id })),
    import('../models/Recruiter.js').then((m) => m.default.deleteMany({ userId: req.user.id })),
    import('../models/Company.js').then((m) => m.default.deleteMany({ userId: req.user.id })),
  ]);
  await User.findByIdAndDelete(req.user.id);
  res.clearCookie('devtrack_token');
  res.json({ message: 'Account deleted' });
}
