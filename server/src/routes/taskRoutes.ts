import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import { getTasks, createTask, updateTask, deleteTask } from '../controllers/taskController';

const router = Router();

// Protect all routes with auth middleware
router.use(authMiddleware);

// Task routes
router.get('/', getTasks);
router.post('/', createTask);
router.patch('/:id', updateTask);
router.delete('/:id', deleteTask);

export default router;
