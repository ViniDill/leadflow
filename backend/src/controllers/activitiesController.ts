import { Request, Response } from 'express';
import { pool } from '../database/connection';

export const getActivities = async (req: Request, res: Response): Promise<void> => {
  const { leadId } = req.params;
  try {
    const result = await pool.query(`
      SELECT a.*, u.name AS user_name
      FROM activities a
      JOIN users u ON u.id = a.user_id
      WHERE a.lead_id = $1
      ORDER BY a.created_at DESC
    `, [leadId]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar atividades' });
  }
};

export const createActivity = async (req: Request, res: Response): Promise<void> => {
  const { leadId } = req.params;
  const { type, content } = req.body;
  const { userId } = req.user!;
  if (!content) { res.status(400).json({ error: 'Conteúdo obrigatório' }); return; }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const actResult = await client.query(`
      INSERT INTO activities (lead_id, user_id, type, content)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `, [leadId, userId, type || 'note', content]);

    // Atualiza last_activity_at e remove stale flag
    await client.query(`
      UPDATE leads SET
        last_activity_at = NOW(),
        is_stale = false,
        updated_at = NOW()
      WHERE id = $1
    `, [leadId]);

    await client.query('COMMIT');

    // Busca com nome do usuário
    const full = await pool.query(`
      SELECT a.*, u.name AS user_name FROM activities a
      JOIN users u ON u.id = a.user_id WHERE a.id = $1
    `, [actResult.rows[0].id]);

    res.status(201).json(full.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: 'Erro ao criar atividade' });
  } finally {
    client.release();
  }
};
