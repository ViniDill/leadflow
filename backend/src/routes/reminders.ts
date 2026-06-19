import { Router } from 'express';
import { getReminders, createReminder, markReminderDone, deleteReminder } from '../controllers/remindersController';
import { authenticate } from '../middleware/auth';

const r = Router();
r.use(authenticate);
r.get('/', getReminders);
r.post('/', createReminder);
r.patch('/:id/done', markReminderDone);
r.delete('/:id', deleteReminder);
export default r;
