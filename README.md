# SplitEase — Expense Splitting App

A full-stack expense splitting application like Splitwise, built with modern web technologies.

## Tech Stack

**Frontend:** React 18 + TypeScript + Vite + Tailwind CSS + TanStack Query + Zustand + React Hook Form + Zod + Recharts

**Backend:** Node.js + Express + TypeScript + Prisma ORM + PostgreSQL + JWT Auth

## Features

- JWT authentication (access token 15min + refresh token 7d)
- Groups — create, invite members, manage expenses
- Expenses — add/edit/delete with equal, custom, or percent splits
- Balances — automatic debt simplification algorithm
- Settlements — record payments between members
- Analytics — charts for spending by category, member, and month
- Friends — view all people you share groups with
- Responsive design — sidebar on desktop, bottom nav on mobile

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL

### Setup

```bash
# Install all dependencies
npm run install:all

# Configure server environment
cp server/.env.example server/.env
# Edit server/.env with your DATABASE_URL and JWT secrets

# Run database migrations and seed
cd server
npx prisma migrate dev
npx prisma db seed

# Start both servers
cd ..
npm run dev
```

App runs at **http://localhost:5173** | API at **http://localhost:5000**

### Seed Accounts
- alice@example.com / password123
- bob@example.com / password123

## Deployment

**Frontend:** Deploy `client/` to Vercel (includes `vercel.json` for SPA routing)

**Backend:** Deploy `server/` to Railway, Render, or any Node.js host. Set `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, and `CLIENT_URL` environment variables.
