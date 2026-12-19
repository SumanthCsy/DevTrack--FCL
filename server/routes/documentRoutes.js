// Authenticated document upload, delivery, and removal routes.
import express from 'express';
import multer from 'multer';
import { protect } from '../middleware/authMiddleware.js';
import {
  deleteDocument,
  deliverDocument,
  listDocuments,
  uploadDocument,
} from '../controllers/documentController.js';

const allowedTypes = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png',
  'image/webp',
]);

// Document upload MIME type and size restrictions.
const documentUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter(req, file, callback) {
    if (!allowedTypes.has(file.mimetype)) {
      const error = new Error('Choose a PDF, Word document, or PNG/JPEG/WebP image.');
      error.statusCode = 400;
      return callback(error);
    }
    callback(null, true);
  },
});

const router = express.Router();
// Signed-in document list, upload, preview, and delete routes.
router.use(protect);
router.get('/', listDocuments);
router.post('/', documentUpload.single('document'), uploadDocument);
router.get('/:id/preview', deliverDocument);
router.delete('/:id', deleteDocument);

export default router;
