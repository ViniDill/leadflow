import { pool } from './connection';

const migrate = async (): Promise<void> => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(`
      CREATE TABLE IF NOT EXISTS teams (
        id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name       VARCHAR(255) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name          VARCHAR(255) NOT NULL,
        email         VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role          VARCHAR(20) NOT NULL DEFAULT 'seller'
                        CHECK (role IN ('admin', 'seller')),
        team_id       UUID REFERENCES teams(id) ON DELETE SET NULL,
        created_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS leads (
        id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name             VARCHAR(255) NOT NULL,
        email            VARCHAR(255),
        phone            VARCHAR(50),
        company          VARCHAR(255),
        stage            VARCHAR(30) NOT NULL DEFAULT 'new'
                           CHECK (stage IN ('new','contacted','qualified',
                                            'proposal','negotiation','won','lost')),
        owner_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        team_id          UUID REFERENCES teams(id) ON DELETE SET NULL,
        notes            TEXT,
        last_activity_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        is_stale         BOOLEAN NOT NULL DEFAULT FALSE,
        created_at       TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at       TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS activities (
        id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        lead_id    UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
        user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        type       VARCHAR(30) NOT NULL DEFAULT 'note'
                     CHECK (type IN ('note','call','email',
                                     'meeting','whatsapp','proposal_sent')),
        content    TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS reminders (
        id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        lead_id    UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
        user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title      VARCHAR(255) NOT NULL,
        remind_at  TIMESTAMP WITH TIME ZONE NOT NULL,
        is_done    BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_leads_owner     ON leads(owner_id);
      CREATE INDEX IF NOT EXISTS idx_leads_team      ON leads(team_id);
      CREATE INDEX IF NOT EXISTS idx_leads_stage     ON leads(stage);
      CREATE INDEX IF NOT EXISTS idx_leads_stale     ON leads(is_stale);
      CREATE INDEX IF NOT EXISTS idx_leads_activity  ON leads(last_activity_at);
      CREATE INDEX IF NOT EXISTS idx_activities_lead ON activities(lead_id);
      CREATE INDEX IF NOT EXISTS idx_reminders_user  ON reminders(user_id, remind_at);
    `);

    await client.query('COMMIT');
    console.log('✅ Migration complete');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Migration error:', err);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
};

migrate().catch(() => process.exit(1));
