import { Request, Response } from 'express';
import { pool } from '../database/connection';

export const getReminders = async (req: Request, res: Response): Promise<void> => {
  const { userId } = req.user!;
  const { done, today } = req.query;

  const conditions = ['r.user_id = $1'];
  const params: unknown[] = [userId];
  let idx = 2;

  if (done === 'false') { conditions.push('r.is_done = false'); }
  if (done === 'true')  { conditions.push('r.is_done = true'); }
  if (today === 'true') {
    conditions.push(`r.remind_at BETWEEN NOW() - INTERVAL '1 hour' AND NOW() + INTERVAL '24 hours'`);
  }

  try {
    const result = await pool.query(`
      SELECT r.*, l.name AS lead_name, l.company AS lead_company
      FROM reminders r
      JOIN leads l ON l.id = r.lead_id
      WHERE ${conditions.join(' AND ')}
      ORDER BY r.remind_at ASC
    `, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar lembretes' });
  }
};

export const createReminder = async (req: Request, res: Response): Promise<void> => {
  const { lead_id, title, remind_at } = req.body;
  const { userId } = req.user!;
  if (!lead_id || !title || !remind_at) {
    res.status(400).json({ error: 'lead_id, title e remind_at são obrigatórios' }); return;
  }

  try {
    const result = await pool.query(`
      INSERT INTO reminders (lead_id, user_id, title, remind_at)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `, [lead_id, userId, title, new Date(remind_at)]);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao criar lembrete' });
  }
};

export const markReminderDone = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { userId } = req.user!;
  try {
    const result = await pool.query(`
      UPDATE reminders SET is_done = true WHERE id = $1 AND user_id = $2 RETURNING *
    `, [id, userId]);
    if (!result.rows[0]) { res.status(404).json({ error: 'Lembrete não encontrado' }); return; }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao atualizar lembrete' });
  }
};

export const deleteReminder = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM reminders WHERE id = $1', [id]);
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: 'Erro ao excluir lembrete' });
  }
};
