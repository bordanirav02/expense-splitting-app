# SplitEase — Expense Splitting App

A full-stack expense splitting application like Splitwise, built with modern web technologies.

![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![Express](https://img.shields.io/badge/Express-4.x-000?style=flat-square&logo=express)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-336791?style=flat-square&logo=postgresql)

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS |
| **State** | TanStack Query (server state), Zustand (auth store) |
| **Forms** | React Hook Form + Zod validation |
| **Charts** | Recharts (Pie, Area, Bar) |
| **Backend** | Node.js, Express, TypeScript |
| **Database** | PostgreSQL via Prisma ORM |
| **Auth** | JWT — access token (15min) + refresh token (7d) |

## Features

- **Auth** — Register/login with JWT, auto-refresh on expiry
- **Groups** — Create groups, invite members by email, role-based admin
- **Expenses** — Add/edit/delete with equal, custom, or percent splits
- **Balances** — Debt simplification algorithm minimises transactions
- **Settlements** — Record payments, track settlement history
- **Analytics** — Category donut chart, monthly area chart, member bar chart
- **Friends** — See all people across your shared groups
- **Settings** — Update your display name, sign out
- **Responsive** — Sidebar on desktop, bottom nav + top bar on mobile

## Project Structure

```
expense-splitting-app/
├── client/                  # React frontend (Vite)
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/          # Design system (Button, Input, Modal, ...)
│   │   │   ├── layout/      # AppLayout, Sidebar, BottomNav, TopBar
│   │   │   └── *.tsx        # Feature components (GroupCard, ExpenseItem, ...)
│   │   ├── hooks/           # TanStack Query hooks
│   │   ├── pages/           # Route pages
│   │   ├── store/           # Zustand auth store
│   │   └── lib/             # Axios instance with interceptors
│   └── vercel.json          # SPA rewrite rules for Vercel
└── server/                  # Express backend
    ├── prisma/
    │   ├── schema.prisma    # 6 models: User, Group, GroupMember, Expense, ExpenseSplit, Settlement
    │   ├── migrations/      # Prisma migrations
    │   └── seed.ts          # Demo data (alice & bob)
    └── src/
        ├── controllers/     # Route handlers
        ├── middleware/      # auth, errorHandler, validate
        ├── routes/          # Express routers
        └── utils/           # balanceCalculator, splitCalculator
```

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL running locally

### 1. Clone & install

```bash
git clone https://github.com/bordanirav02/expense-splitting-app.git
cd expense-splitting-app
npm run install:all
```

### 2. Configure the backend

```bash
cp server/.env.example server/.env
# Edit server/.env — set DATABASE_URL to your PostgreSQL connection string
```

### 3. Set up the database

```bash
cd server
npx prisma migrate dev
npx prisma db seed
cd ..
```

### 4. Start both servers

```bash
npm run dev
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000 |
| Health check | http://localhost:5000/api/health |

### Seed Accounts

| Email | Password |
|-------|----------|
| alice@example.com | password123 |
| bob@example.com | password123 |

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/users/me` | Get current user |
| PUT | `/api/users/me` | Update profile |
| GET | `/api/groups` | List user's groups |
| POST | `/api/groups` | Create group |
| GET | `/api/groups/:id` | Get group details |
| PUT | `/api/groups/:id` | Update group |
| DELETE | `/api/groups/:id` | Delete group |
| POST | `/api/groups/:id/invite` | Invite member by email |
| DELETE | `/api/groups/:id/members/:userId` | Remove member |
| GET | `/api/groups/:id/expenses` | List expenses |
| POST | `/api/groups/:id/expenses` | Add expense |
| PUT | `/api/expenses/:id` | Update expense |
| DELETE | `/api/expenses/:id` | Delete expense |
| GET | `/api/groups/:id/balances` | Get raw balances |
| GET | `/api/groups/:id/balances/simplified` | Get simplified debts |
| GET | `/api/groups/:id/analytics` | Get spending analytics |
| POST | `/api/groups/:id/settle` | Record a settlement |
| GET | `/api/groups/:id/settlements` | List settlements |

## Deployment

### Frontend → Vercel

1. Import repo on [vercel.com](https://vercel.com)
2. Set **Root Directory** to `client`
3. Add environment variable: `VITE_API_URL=https://your-backend-url/api`
4. Deploy — `vercel.json` handles SPA routing automatically

### Backend → Railway / Render

Set these environment variables on your host:

```
DATABASE_URL=postgresql://...
JWT_SECRET=<long-random-string>
JWT_REFRESH_SECRET=<long-random-string>
JWT_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
CLIENT_URL=https://your-vercel-app.vercel.app
NODE_ENV=production
PORT=5000
```

Run on startup: `npm run build && node dist/server.js`
