import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createTask, deleteTask, listTasks, updateTask } from '../controllers/taskController.js';

const router = Router();
router.get('/', asyncHandler(listTasks));
router.post('/', asyncHandler(createTask));
router.patch('/:id', asyncHandler(updateTask));
router.delete('/:id', asyncHandler(deleteTask));

export default router;
