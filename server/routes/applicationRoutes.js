// Protected API routes for job applications.
import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  listApplications,
  createApplication,
  getApplication,
  updateApplication,
  deleteApplication,
  updateStatus,
} from '../controllers/applicationController.js';

const router = express.Router();
// Signed-in user access for every application route.
router.use(protect);
router.route('/').get(listApplications).post(createApplication);
router.route('/:id').get(getApplication).put(updateApplication).delete(deleteApplication);
router.patch('/:id/status', updateStatus);
export default router;
