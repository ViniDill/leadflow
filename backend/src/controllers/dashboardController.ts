import { Request, Response } from 'express';
import { pool } from '../database/connection';

export const getDashboard = async (req: Request, res: Response): Promise<void> => {
  const { userId, role, teamId } = req.user!;
  const teamFilter = role === 'seller'
    ? `AND (l.owner_id = '${userId}' OR l.team_id = '${teamId}')`
    : '';

  try {
    const [stageCount, staleCount, reminderCount, recentActivity] = await Promise.all([
      // Contagem por estágio
      pool.query(`
        SELECT stage, COUNT(*)::int AS count
        FROM leads l
        WHERE stage NOT IN ('won','lost') ${teamFilter}
        GROUP BY stage
      `),
      // Total de leads stale
      pool.query(`
        SELECT COUNT(*)::int AS count FROM leads l
        WHERE is_stale = true AND stage NOT IN ('won','lost') ${teamFilter}
      `),
      // Lembretes pendentes de hoje
      pool.query(`
        SELECT COUNT(*)::int AS count FROM reminders
        WHERE user_id = $1
          AND is_done = false
          AND remind_at BETWEEN NOW() - INTERVAL '1 hour' AND NOW() + INTERVAL '24 hours'
      `, [userId]),
      // Atividade recente
      pool.query(`
        SELECT a.*, l.name AS lead_name, u.name AS user_name
        FROM activities a
        JOIN leads l ON l.id = a.lead_id
        JOIN users u ON u.id = a.user_id
        ${role === 'seller' ? `WHERE (l.owner_id = '${userId}' OR l.team_id = '${teamId}')` : ''}
        ORDER BY a.created_at DESC
        LIMIT 10
      `),
    ]);

    res.json({
      by_stage: stageCount.rows,
      stale_count: staleCount.rows[0].count,
      pending_reminders: reminderCount.rows[0].count,
      recent_activity: recentActivity.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar dashboard' });
  }
};
