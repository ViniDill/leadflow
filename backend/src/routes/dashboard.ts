import { Router } from 'express';
import { getDashboard } from '../controllers/dashboardController';
import { authenticate } from '../middleware/auth';

const r = Router();
r.use(authenticate);
r.get('/', getDashboard);
export default r;
