import { Router } from 'express';
import { login, me } from '../controllers/authController';
import { authenticate } from '../middleware/auth';

const r = Router();
r.post('/login', login);
r.get('/me', authenticate, me);
export default r;
