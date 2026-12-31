import { Router } from 'express';
import { inquiryAPI } from '../controllers/contactAPI.js';

const inqueryRoute = Router();
inqueryRoute.post('/inquiries', inquiryAPI);

export default inqueryRoute;