# LeadFlow CRM

CRM para captação e gestão de leads com lembretes, staleness automático e timeline de atividades.

## Stack

**Backend:** Node.js + Express + TypeScript + PostgreSQL + node-cron  
**Frontend:** Next.js 14 + Zustand + Tailwind CSS

## Funcionalidades

- **Kanban + Lista** — visualize leads no funil ou em lista, com toggle e drag & drop
- **Lead detail** — tudo sobre o lead em um lugar: info, timeline, lembretes
- **Timeline de atividades** — nota, ligação, email, reunião, WhatsApp, proposta enviada
- **Lembretes** — adicione lembretes com data/hora em qualquer lead
- **Staleness automático** — leads sem atividade há 4+ dias ficam marcados como ⚠️
- **Dashboard** — funil visual, leads stale, lembretes do dia, atividade recente
- **Times e roles** — admin vê tudo, seller vê só seus leads e do time
- **Responsivo** — funciona em desktop e mobile

## Como rodar

### Pré-requisitos

- Node.js 18+
- PostgreSQL instalado e rodando

### 1. Criar o banco de dados

```bash
psql -U postgres -c "CREATE DATABASE leadflow;"
```

> No Windows com Git Bash:
>
> ```bash
> "/c/Program Files/PostgreSQL/17/bin/psql.exe" -U postgres -c "CREATE DATABASE leadflow;"
> ```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edite .env e configure a senha do PostgreSQL em DATABASE_URL

npm install
npm run migrate   # cria as tabelas
npm run seed      # popula com dados de exemplo
npm run dev       # → http://localhost:4000
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env

npm install
npm run dev   # → http://localhost:3000
```

### Credenciais de teste

| Usuário | Email              | Senha     | Role   |
| ------- | ------------------ | --------- | ------ |
| Admin   | admin@leadflow.com | admin123  | admin  |
| João    | joao@leadflow.com  | seller123 | seller |
| Maria   | maria@leadflow.com | seller123 | seller |

## Variáveis de ambiente

### backend/.env

```env
PORT=4000
DATABASE_URL=postgresql://postgres:SUA_SENHA@localhost:5432/leadflow
JWT_SECRET=sua_chave_secreta_longa
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3000
STALE_DAYS=4
```

### frontend/.env

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

## Staleness

O job roda a cada hora via `node-cron`. Leads sem atividade há mais de `STALE_DAYS` dias (padrão: 4) que não estejam em `won` ou `lost` recebem `is_stale = true`. Adicionar qualquer atividade ao lead remove o flag automaticamente.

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
