// Registration, login, profile, and account routes.
import express from 'express';
import {
  register,
  login,
  logout,
  me,
  updateProfile,
  uploadProfileImage,
  changePassword,
  deleteAccount,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import multer from 'multer';

const router = express.Router();
// Profile image MIME type and size restrictions.
const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(req, file, callback) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      const error = new Error('Profile photo must be a JPEG, PNG, or WebP image.');
      error.statusCode = 400;
      return callback(error);
    }
    callback(null, true);
  },
});
// Public authentication routes.
router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
// Signed-in profile and account routes.
router.get('/me', protect, me);
router.put('/profile', protect, updateProfile);
router.post('/profile/image', protect, imageUpload.single('profileImage'), uploadProfileImage);
router.patch('/change-password', protect, changePassword);
router.delete('/account', protect, deleteAccount);
export default router;
