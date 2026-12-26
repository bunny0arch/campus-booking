# Campus Connect — Agent Instructions

## Project overview

Campus Resource Booking Platform — a production-quality campus shared-resource reservation platform for classrooms, sports courts, laboratories and equipment.

- **Frontend:** React 18 + Vite + TypeScript + Tailwind CSS (`frontend/`)
- **Backend:** Node.js + Express + TypeScript (`backend/`)
- **Database:** PostgreSQL with Row Level Security (`db/migrations/`)
- **Auth:** JWT in httpOnly cookies; server-enforced roles

## Repository layout

```
campus-connect/
  frontend/          # React Vite app (vercel.json for Vercel deploy)
  backend/           # Express API (src/index.ts entry; api/index.ts for Vercel serverless)
  db/                # PostgreSQL migrations + seed data
  docs/              # Architecture and component registry
  .env.example       # Root env template (never commit .env)
  frontend/.env.example  # Frontend env template
  vercel.json        # Vercel deployment config (frontend + backend serverless)
  kilo.json          # Kilo CLI configuration
  package.json       # Root workspace (concurrently, workspaces)
```

## Key conventions

- **No comments in code** unless explicitly requested (see code style rule).
- TypeScript `strict: true` in both frontend and backend.
- Backend: CommonJS modules, `tsc` build to `dist/`, `tsx` for dev.
- Frontend: ESM modules, Vite build to `dist/`, Tailwind CSS.
- Auth: JWT access + refresh in httpOnly cookies; roles set server-side from verified JWT only.
- RLS: PostgreSQL session variables `app.current_user_id` / `app.current_user_role` set per request via `withAppContext`.
- Double-booking: `EXCLUDE USING gist` constraint on `tstzrange(start_at, end_at)` + `pg_advisory_xact_lock` advisory lock.

## Verification commands

- Backend typecheck: `cd backend && npx tsc --noEmit`
- Frontend typecheck: `cd frontend && npx tsc --noEmit`
- Frontend build: `cd frontend && npm run build`
- Backend build: `cd backend && npm run build`
- Backend start: `cd backend && npm start`
- Dev (both): `npm run dev` (requires PostgreSQL)

## Deployment

- **Frontend → Vercel:** `frontend/vercel.json` configures build output; set `VITE_API_URL` env var to backend URL.
- **Backend → Vercel serverless:** `backend/api/index.ts` wraps the Express app; set `VERCEL=1` to skip `app.listen()`.
- **Backend → standalone Node:** Deploy `backend/dist/` to Render/Railway/Fly; set `DATABASE_URL`, `JWT_SECRET`, etc.
- Database: PostgreSQL 14+ with `pgcrypto` extension; run `db/migrations/001_initial_schema.sql` then `002_seed_data.sql`.

## Files to never commit

- `.env` (both root and frontend/) — use `.env.example` instead
- `node_modules/`
- `dist/` and `build/`
- `*.log` files
- `.tsbuildinfo`
