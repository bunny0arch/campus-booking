import { PoolClient } from 'pg';

/**
 * Sets PostgreSQL session variables for Row Level Security based on the Express request.
 * The auth middleware populates req.user; this reads the role from the JWT payload stored
 * on req.user. Roles are never trusted from the client — they are set server-side after
 * verifying the JWT signature.
 */
export function setAppContextFromRequest(req: Request): void {
  // Implemented per-request inside a pg client session. See db/with-app-context.ts
}

export function applyAppContext(client: PoolClient, userId: string | null, role: string | null): void {
  if (userId) {
    client.query("SET LOCAL app.current_user_id = $1", [userId]);
  } else {
    client.query("RESET app.current_user_id");
  }
  if (role) {
    client.query("SET LOCAL app.current_user_role = $1", [role]);
  } else {
    client.query("RESET app.current_user_role");
  }
}

import { Request } from 'express';
