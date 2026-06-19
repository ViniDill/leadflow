import { Request, Response } from 'express';
import { pool } from '../database/connection';

export const getLeads = async (req: Request, res: Response): Promise<void> => {
  const { stage, owner_id, stale, search } = req.query;
  const { userId, role, teamId } = req.user!;

  const conditions: string[] = [];
  const params: unknown[] = [];
  let idx = 1;

  // Sellers só veem os próprios leads ou do time
  if (role === 'seller') {
    conditions.push(`(l.owner_id = $${idx} OR l.team_id = $${idx + 1})`);
    params.push(userId, teamId);
    idx += 2;
  }

  if (stage) { conditions.push(`l.stage = $${idx++}`); params.push(stage); }
  if (owner_id) { conditions.push(`l.owner_id = $${idx++}`); params.push(owner_id); }
  if (stale === 'true') { conditions.push(`l.is_stale = true`); }
  if (search) {
    conditions.push(`(l.name ILIKE $${idx} OR l.company ILIKE $${idx} OR l.email ILIKE $${idx})`);
    params.push(`%${search}%`);
    idx++;
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  try {
    const result = await pool.query(`
      SELECT
        l.*,
        u.name AS owner_name,
        t.name AS team_name,
        COUNT(DISTINCT a.id)::int AS activity_count,
        COUNT(DISTINCT r.id) FILTER (WHERE r.is_done = false AND r.remind_at > NOW())::int AS pending_reminders
      FROM leads l
      LEFT JOIN users u ON u.id = l.owner_id
      LEFT JOIN teams t ON t.id = l.team_id
      LEFT JOIN activities a ON a.lead_id = l.id
      LEFT JOIN reminders r ON r.lead_id = l.id
      ${where}
      GROUP BY l.id, u.name, t.name
      ORDER BY l.is_stale DESC, l.last_activity_at DESC
    `, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar leads' });
  }
};

export const getLead = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { userId, role, teamId } = req.user!;
  try {
    const result = await pool.query(`
      SELECT l.*, u.name AS owner_name, t.name AS team_name
      FROM leads l
      LEFT JOIN users u ON u.id = l.owner_id
      LEFT JOIN teams t ON t.id = l.team_id
      WHERE l.id = $1
    `, [id]);

    const lead = result.rows[0];
    if (!lead) { res.status(404).json({ error: 'Lead não encontrado' }); return; }

    // Seller só acessa seus leads ou do time
    if (role === 'seller' && lead.owner_id !== userId && lead.team_id !== teamId) {
      res.status(403).json({ error: 'Sem permissão' }); return;
    }

    res.json(lead);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar lead' });
  }
};

export const createLead = async (req: Request, res: Response): Promise<void> => {
  const { name, email, phone, company, stage, notes } = req.body;
  const { userId, teamId } = req.user!;
  if (!name) { res.status(400).json({ error: 'Nome obrigatório' }); return; }

  try {
    const result = await pool.query(`
      INSERT INTO leads (name, email, phone, company, stage, owner_id, team_id, notes)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      RETURNING *
    `, [name, email || null, phone || null, company || null,
        stage || 'new', userId, teamId, notes || null]);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao criar lead' });
  }
};

export const updateLead = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { name, email, phone, company, stage, notes, owner_id } = req.body;

  try {
    const result = await pool.query(`
      UPDATE leads SET
        name       = COALESCE($1, name),
        email      = COALESCE($2, email),
        phone      = COALESCE($3, phone),
        company    = COALESCE($4, company),
        stage      = COALESCE($5, stage),
        notes      = COALESCE($6, notes),
        owner_id   = COALESCE($7, owner_id),
        updated_at = NOW(),
        last_activity_at = NOW(),
        is_stale   = false
      WHERE id = $8
      RETURNING *
    `, [name, email, phone, company, stage, notes, owner_id, id]);

    if (!result.rows[0]) { res.status(404).json({ error: 'Lead não encontrado' }); return; }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao atualizar lead' });
  }
};

export const deleteLead = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM leads WHERE id = $1', [id]);
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: 'Erro ao excluir lead' });
  }
};

export const getStaleLeads = async (req: Request, res: Response): Promise<void> => {
  const { userId, role, teamId } = req.user!;
  const staleDays = parseInt(process.env.STALE_DAYS || '4');

  try {
    const result = await pool.query(`
      SELECT l.*, u.name AS owner_name,
        EXTRACT(DAY FROM NOW() - l.last_activity_at)::int AS days_since_activity
      FROM leads l
      LEFT JOIN users u ON u.id = l.owner_id
      WHERE l.is_stale = true
        AND l.stage NOT IN ('won','lost')
        ${role === 'seller' ? `AND (l.owner_id = '${userId}' OR l.team_id = '${teamId}')` : ''}
      ORDER BY l.last_activity_at ASC
    `);
    res.json({ stale_days: staleDays, leads: result.rows });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar leads stale' });
  }
};
