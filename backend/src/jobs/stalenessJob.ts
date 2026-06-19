import cron from 'node-cron';
import { pool } from '../database/connection';

export const startStalenessJob = (): void => {
  const staleDays = parseInt(process.env.STALE_DAYS || '4');

  // Roda a cada hora
  cron.schedule('0 * * * *', async () => {
    try {
      const result = await pool.query(`
        UPDATE leads
        SET is_stale = true
        WHERE
          stage NOT IN ('won', 'lost')
          AND is_stale = false
          AND last_activity_at < NOW() - INTERVAL '${staleDays} days'
        RETURNING id, name
      `);

      if (result.rowCount && result.rowCount > 0) {
        console.log(`🔔 Staleness job: ${result.rowCount} lead(s) marcados como stale`);
      }
    } catch (err) {
      console.error('❌ Staleness job error:', err);
    }
  });

  // Roda imediatamente ao iniciar
  (async () => {
    try {
      await pool.query(`
        UPDATE leads
        SET is_stale = true
        WHERE
          stage NOT IN ('won', 'lost')
          AND is_stale = false
          AND last_activity_at < NOW() - INTERVAL '${staleDays} days'
      `);
      console.log(`✅ Staleness job iniciado (threshold: ${staleDays} dias)`);
    } catch (err) {
      console.error('Staleness job (inicial) error:', err);
    }
  })();
};
