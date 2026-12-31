import express from 'express';
import verifyAuth from '../middlewares/auth.middleware.js';
import { addTask } from '../controllers/task.controller.js';

const taskRouter = express.Router();

taskRouter.post('/add-task', verifyAuth, addTask);

export default taskRouter;