import { Router } from 'express';
import { createTask, deleteTask, listTasks, updateTask } from '../controllers/taskController.js';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router = Router();
router.use(authenticate);
router.route('/').get(asyncHandler(listTasks)).post(asyncHandler(createTask));
router.route('/:id').patch(asyncHandler(updateTask)).delete(asyncHandler(deleteTask));
export default router;
