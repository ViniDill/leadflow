import { Router } from 'express';
import { getLeads, getLead, createLead, updateLead, deleteLead, getStaleLeads } from '../controllers/leadsController';
import { getActivities, createActivity } from '../controllers/activitiesController';
import { authenticate, requireAdmin } from '../middleware/auth';

const r = Router();
r.use(authenticate);

r.get('/stale', getStaleLeads);
r.get('/', getLeads);
r.get('/:id', getLead);
r.post('/', createLead);
r.put('/:id', updateLead);
r.delete('/:id', requireAdmin, deleteLead);

// Activities nested under lead
r.get('/:leadId/activities', getActivities);
r.post('/:leadId/activities', createActivity);

export default r;
