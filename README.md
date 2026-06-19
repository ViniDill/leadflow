# LeadFlow CRM

CRM para captação e gestão de leads com lembretes, staleness automático e timeline de atividades.

## Stack

**Backend:** Node.js + Express + TypeScript + PostgreSQL + node-cron  
**Frontend:** Next.js 14 + Zustand + Tailwind CSS

## Funcionalidades

- **Kanban + Lista** — visualize leads no funil ou em lista, com toggle
- **Lead detail** — tudo sobre o lead em um lugar: info, timeline, lembretes
- **Timeline de atividades** — note, ligação, email, reunião, WhatsApp, proposta enviada
- **Lembretes** — adicione lembretes com data/hora em qualquer lead
- **Staleness automático** — leads sem atividade há 4+ dias ficam marcados como ⚠️
- **Dashboard** — funil visual, leads stale, lembretes do dia, atividade recente
- **Times e roles** — admin vê tudo, seller vê só seus leads e do time

## Como rodar

### Backend

```bash
cd backend
cp .env.example .env
# Configure DATABASE_URL com seu PostgreSQL

npm install
npm run migrate
npm run seed
npm run dev   # → http://localhost:4000
```

### Frontend

```bash
cd frontend
cp .env.example .env

npm install
npm run dev   # → http://localhost:3000
```

### Credenciais de teste

| Usuário | Email | Senha | Role |
|---------|-------|-------|------|
| Admin | admin@leadflow.com | admin123 | admin |
| João | joao@leadflow.com | seller123 | seller |
| Maria | maria@leadflow.com | seller123 | seller |

## Staleness

O job de staleness roda a cada hora via `node-cron`. Leads sem atividade há mais de `STALE_DAYS` dias (padrão: 4) e que não estejam em `won` ou `lost` recebem `is_stale = true`. Adicionar qualquer atividade ao lead remove o flag automaticamente.

## Estrutura

```
backend/src/
├── controllers/    authController, leadsController, activitiesController,
│                   remindersController, dashboardController
├── routes/         auth, leads, reminders, dashboard
├── middleware/     authenticate, requireAdmin
├── database/       connection, migrate, seed
├── jobs/           stalenessJob (node-cron)
└── types/          interfaces TypeScript

frontend/src/
├── app/            dashboard, leads, leads/[id], reminders
├── components/     leads, kanban, layout
├── store/          authStore, leadsStore
├── lib/            api client
└── types/          interfaces + constantes de UI
```
