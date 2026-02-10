import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import { startTimeLog, stopTimeLog, getTaskLogs } from '../controllers/timeLogController';

const router = Router();

// Protect all routes with auth middleware
router.use(authMiddleware);

// Time log routes
router.post('/:taskId/start', startTimeLog);
router.post('/:taskId/stop', stopTimeLog);
router.get('/:taskId/history', getTaskLogs);

export default router;
