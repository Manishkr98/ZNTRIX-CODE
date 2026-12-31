import express from 'express';
import { signup, signin, logout } from '../controllers/auth.controller.js';
import verifyAuth from '../middlewares/auth.middleware.js';

const authRouter = express.Router();

authRouter.post('/signup', signup);
authRouter.post('/signin', signin);
authRouter.post('/logout', verifyAuth, logout);

export default authRouter;