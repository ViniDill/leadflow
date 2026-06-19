import bcrypt from 'bcryptjs';
import { pool } from './connection';
import dotenv from 'dotenv';
dotenv.config();

const seed = async (): Promise<void> => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query('DELETE FROM reminders');
    await client.query('DELETE FROM activities');
    await client.query('DELETE FROM leads');
    await client.query('DELETE FROM users');
    await client.query('DELETE FROM teams');

    // Teams
    const teamRes = await client.query(`
      INSERT INTO teams (name) VALUES ('Time Comercial'), ('Time Enterprise')
      RETURNING id, name
    `);
    const [team1, team2] = teamRes.rows;

    // Users
    const adminHash  = await bcrypt.hash('admin123', 10);
    const sellerHash = await bcrypt.hash('seller123', 10);

    const usersRes = await client.query(`
      INSERT INTO users (name, email, password_hash, role, team_id) VALUES
        ('Admin User',   'admin@leadflow.com',  $1, 'admin',  $3),
        ('João Vendas',  'joao@leadflow.com',   $2, 'seller', $3),
        ('Maria Sales',  'maria@leadflow.com',  $2, 'seller', $4)
      RETURNING id, name
    `, [adminHash, sellerHash, team1.id, team2.id]);

    const [admin, joao, maria] = usersRes.rows;

    // Leads com datas variadas para testar staleness
    const stages = ['new','contacted','qualified','proposal','negotiation','won','lost'];
    const companies = ['Acme Corp','TechBrasil','Startup XYZ','Indústrias ABC',
                       'Comércio Sul','Norte Tech','Leste Digital','Oeste Soluções'];

    const leadData = [
      { name: 'Carlos Pereira',   email: 'carlos@acme.com',    phone: '51999001',  company: companies[0], stage: 'qualified',   owner: joao.id,  daysAgo: 1 },
      { name: 'Fernanda Lima',    email: 'fernanda@tech.com',  phone: '51999002',  company: companies[1], stage: 'proposal',    owner: joao.id,  daysAgo: 5 },
      { name: 'Ricardo Souza',    email: 'ricardo@xyz.com',    phone: '51999003',  company: companies[2], stage: 'new',         owner: maria.id, daysAgo: 6 },
      { name: 'Amanda Costa',     email: 'amanda@abc.com',     phone: '51999004',  company: companies[3], stage: 'contacted',   owner: maria.id, daysAgo: 2 },
      { name: 'Pedro Oliveira',   email: 'pedro@sul.com',      phone: '51999005',  company: companies[4], stage: 'negotiation', owner: joao.id,  daysAgo: 8 },
      { name: 'Juliana Martins',  email: 'ju@norte.com',       phone: '51999006',  company: companies[5], stage: 'won',         owner: maria.id, daysAgo: 0 },
      { name: 'Bruno Alves',      email: 'bruno@leste.com',    phone: '51999007',  company: companies[6], stage: 'lost',        owner: joao.id,  daysAgo: 10 },
      { name: 'Camila Torres',    email: 'camila@oeste.com',   phone: '51999008',  company: companies[7], stage: 'qualified',   owner: maria.id, daysAgo: 3 },
    ];

    const staleDays = parseInt(process.env.STALE_DAYS || '4');

    for (const lead of leadData) {
      const lastActivity = new Date(Date.now() - lead.daysAgo * 24 * 60 * 60 * 1000);
      const isStale = lead.daysAgo >= staleDays &&
                      lead.stage !== 'won' && lead.stage !== 'lost';
      const teamId = lead.owner === joao.id ? team1.id : team2.id;

      const leadRes = await client.query(`
        INSERT INTO leads
          (name, email, phone, company, stage, owner_id, team_id,
           last_activity_at, is_stale, updated_at)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$8)
        RETURNING id
      `, [lead.name, lead.email, lead.phone, lead.company,
          lead.stage, lead.owner, teamId, lastActivity, isStale]);

      const leadId = leadRes.rows[0].id;

      // Adiciona atividades
      await client.query(`
        INSERT INTO activities (lead_id, user_id, type, content, created_at)
        VALUES ($1, $2, 'note', $3, $4)
      `, [leadId, lead.owner, `Primeiro contato com ${lead.name}.`, lastActivity]);
    }

    // Reminders
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const inTwoDays = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const leadsRes = await client.query('SELECT id, owner_id FROM leads LIMIT 4');
    const [l1, l2, l3, l4] = leadsRes.rows;

    if (l1) await client.query(`
      INSERT INTO reminders (lead_id, user_id, title, remind_at)
      VALUES ($1, $2, 'Ligar para apresentar proposta', $3)
    `, [l1.id, l1.owner_id, tomorrow]);

    if (l2) await client.query(`
      INSERT INTO reminders (lead_id, user_id, title, remind_at)
      VALUES ($1, $2, 'Enviar contrato por email', $3)
    `, [l2.id, l2.owner_id, inTwoDays]);

    if (l3) await client.query(`
      INSERT INTO reminders (lead_id, user_id, title, remind_at, is_done)
      VALUES ($1, $2, 'Follow-up após reunião', $3, true)
    `, [l3.id, l3.owner_id, yesterday]);

    await client.query('COMMIT');
    console.log('✅ Seed complete');
    console.log('   admin@leadflow.com  / admin123');
    console.log('   joao@leadflow.com   / seller123');
    console.log('   maria@leadflow.com  / seller123');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Seed error:', err);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
};

seed().catch(() => process.exit(1));
