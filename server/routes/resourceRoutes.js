// Shared protected CRUD routes for supporting resources.
import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { createResourceController } from '../controllers/resourceController.js';

// Protected list and item routes for a resource model.
export function createResourceRoutes(Model) {
  const router = express.Router();
  const controller = createResourceController(Model);
  router.use(protect);
  router.route('/').get(controller.list).post(controller.create);
  router.route('/:id').get(controller.get).put(controller.update).delete(controller.remove);
  return router;
}
