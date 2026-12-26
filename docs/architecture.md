# Architecture — Campus Resource Booking Platform

## Layers

- **Frontend** (`frontend/`): React 18 + Vite + TypeScript + Tailwind CSS. React Router for routing. Axios API client with `withCredentials`. Auth context managing JWT httpOnly cookies.
- **Backend** (`backend/`): Node.js + Express + TypeScript. `pg` (node-postgres) for PostgreSQL. Zod + express-validator for validation. bcryptjs for password hashing. jsonwebtoken for JWT.
- **Database** (`db/`): PostgreSQL with Row Level Security (RLS).

## Authentication & authorization

- JWT access + refresh tokens in httpOnly cookies; never accessible by browser JS.
- Roles set server-side after verifying JWT signature; client-supplied roles are never trusted.
- Middleware: `requireAuth`, `requireAdmin`, `requireSuperAdmin`.
- Superadministrator creates administrators via protected endpoint; no public admin registration.

## Double-booking prevention

- PostgreSQL `EXCLUDE USING gist` constraint on `bookings` with `tstzrange(start_at, end_at)` overlap, partial `WHERE status IN ('confirmed','active')`.
- Advisory-lock transaction (`pg_advisory_xact_lock`) per resource in the booking service as defense in depth.
- Availability rechecked atomically at confirmation time.

## Row Level Security

RLS enabled on all tables. Policies:
- `users`: students read own row; admins read/write all.
- `resources`: all read active; admins full CRUD.
- `bookings`: students read own; admins read all; insert own; limited update.
- `audit_logs`: admins read only.
- `notifications`: own read/update.
- Session variables `app.current_user_id` / `app.current_user_role` set server-side per request.

## Security

- Secrets in `.env` (never committed). `.env.example` provided.
- Validation on all inputs (Zod).
- Error messages generic; no internal DB errors exposed.
- Booking holds expire automatically and release availability.

## Running locally

1. `cp .env.example .env` and edit values.
2. `docker compose up -d` (PostgreSQL) — or provide a PostgreSQL instance.
3. `npm run setup` (install dependencies).
4. `npm run db:migrate` then `npm run db:seed` (optional demo data).
5. `npm run dev` (frontend :5173, backend :5000).

Note: This environment has no Docker/PostgreSQL, so live DB-backed end-to-end testing was not possible here. Both frontend and backend compile cleanly and the backend boots and responds on `/health`.
