# Campus Resource Booking Platform

A production-quality campus shared-resource reservation platform for classrooms, sports courts, laboratories and equipment.

## Architecture

- **Frontend:** React 18 + Vite + TypeScript + Tailwind CSS (React Bits TypeScript/Tailwind variant)
- **Backend:** Node.js + Express + TypeScript
- **Database:** PostgreSQL with Row Level Security (RLS)
- **Auth:** JWT in httpOnly cookies; server-enforced roles

## Folder structure

```
campus-connect/
  frontend/   # React Vite application
  backend/    # Express API
  db/         # PostgreSQL migrations, RLS policies, seed data
  docs/       # Architecture and component integration notes
```

## Getting started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+ (or Docker)

### 1. Install dependencies
```bash
npm run setup
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env with your database URL, JWT secrets and email settings
```

### 3. Start PostgreSQL
```bash
# Using Docker (recommended for local development)
docker compose up -d
```

### 4. Run database migrations
```bash
npm run db:migrate
```

### 5. Seed demo data (optional)
```bash
npm run db:seed
```

### 6. Start development servers
```bash
npm run dev
```

Frontend: http://localhost:5173
Backend API: http://localhost:5000

## Environment variables

See `.env.example` for all required variables. Never commit `.env`.

## Security

- Roles are enforced server-side; client-supplied roles are never trusted.
- JWTs are stored in httpOnly cookies.
- Double-booking is prevented with PostgreSQL EXCLUDE constraints and advisory-lock transactions.
- Row Level Security restricts data access by role.
- Secrets are never committed to version control.

## React Bits components

The frontend integrates the React Bits TypeScript + Tailwind variant components. See `docs/component-registry.md` for the integration reference.

## Deployment

### Frontend → Vercel

1. Push this repository to GitHub.
2. Import the project in Vercel with root directory set to `frontend/`.
3. Add the `VITE_API_URL` environment variable pointing to your deployed backend (e.g. `https://campus-connect-api.onrender.com/api`).
4. Deploy. The `frontend/vercel.json` configures the Vite build output to `dist/`.

### Backend → Vercel serverless

The Express app is wrapped at `backend/api/index.ts` for Vercel serverless functions. Deploy the `backend/` directory as a Vercel serverless function project, or deploy to any Node.js host (Render, Railway, Fly) using `npm start`.

Set these environment variables on the backend:
- `DATABASE_URL` — PostgreSQL connection string
- `JWT_SECRET` / `JWT_REFRESH_SECRET` — signing secrets (min 32 chars)
- `CLIENT_URL` — frontend URL for CORS
- `COOKIE_SECURE=true` — in production (HTTPS)
- `COOKIE_SAME_SITE=none` — in production (cross-site cookies)

### Database

PostgreSQL 14+ with `pgcrypto` extension. Run migrations then seed:

```bash
npm run db:migrate
npm run db:seed
```

### Local development

```bash
# 1. Start PostgreSQL (Docker)
docker compose up -d

# 2. Install dependencies
npm run setup

# 3. Configure environment
cp .env.example .env
cp frontend/.env.example frontend/.env

# 4. Run migrations and seed
npm run db:migrate
npm run db:seed

# 5. Start both dev servers
npm run dev
```

Frontend: http://localhost:5173
Backend API: http://localhost:5000
"# campus-booking" 
