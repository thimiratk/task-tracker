import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import { getDashboardStats } from '../controllers/analyticsController';

const router = Router();

// Protect all routes with auth middleware
router.use(authMiddleware);

// Analytics routes
router.get('/', getDashboardStats);

export default router;
