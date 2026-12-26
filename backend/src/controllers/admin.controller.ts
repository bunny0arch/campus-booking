import { Request, Response } from 'express';
import { pool } from '../db/pool';
import { requireAuth, requireAdmin, requireSuperAdmin } from '../middleware/auth';
import { z } from 'zod';

export async function adminDashboard(req: Request, res: Response): Promise<void> {
  const [totalResources, activeBookings, upcomingBookings, overdue, maintenanceResources, recentCancellations] = await Promise.all([
    pool.query("SELECT count(*) FROM resources WHERE is_active = true"),
    pool.query("SELECT count(*) FROM bookings WHERE status = 'active'"),
    pool.query("SELECT count(*) FROM bookings WHERE status = 'confirmed'"),
    pool.query("SELECT count(*) FROM bookings WHERE status = 'confirmed' AND end_at < now()"),
    pool.query("SELECT count(*) FROM resources WHERE is_maintenance = true"),
    pool.query("SELECT count(*) FROM bookings WHERE status = 'cancelled' AND cancelled_at >= now() - interval '7 days'"),
  ]);
  res.json({
    totalResources: Number(totalResources.rows[0].count),
    activeBookings: Number(activeBookings.rows[0].count),
    upcomingBookings: Number(upcomingBookings.rows[0].count),
    overdue: Number(overdue.rows[0].count),
    maintenanceResources: Number(maintenanceResources.rows[0].count),
    recentCancellations: Number(recentCancellations.rows[0].count),
  });
}

export async function adminListResources(req: Request, res: Response): Promise<void> {
  const result = await pool.query(`SELECT r.*, c.name as category_name FROM resources r LEFT JOIN resource_categories c ON r.category_id = c.id ORDER BY r.name`);
  res.json(result.rows);
}

export async function adminListUsers(req: Request, res: Response): Promise<void> {
  const result = await pool.query(`SELECT id, email, full_name, student_id, department, academic_year, role, is_active, booking_suspended, suspension_reason, suspended_until, created_at FROM users ORDER BY created_at DESC`);
  res.json(result.rows);
}

export async function adminSuspendUser(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const parsed = z.object({ reason: z.string().min(1), suspendedUntil: z.string().datetime().optional() }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Validation failed' });
    return;
  }
  const actorId = (req as any).user?.id;
  const result = await pool.query(
    `UPDATE users SET booking_suspended = true, suspension_reason = $2, suspended_until = $3 WHERE id = $1 RETURNING id, email, booking_suspended`,
    [id, parsed.data.reason, parsed.data.suspendedUntil ?? null]
  );
  if (result.rows.length === 0) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json({ user: result.rows[0], message: 'User suspended' });
}

export async function adminReinstateUser(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const actorId = (req as any).user?.id;
  const result = await pool.query(
    `UPDATE users SET booking_suspended = false, suspension_reason = NULL, suspended_until = NULL WHERE id = $1 RETURNING id, email, booking_suspended`,
    [id]
  );
  if (result.rows.length === 0) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json({ user: result.rows[0], message: 'User reinstated' });
}

export async function adminAuditLogs(req: Request, res: Response): Promise<void> {
  const limit = Number(req.query.limit) || 50;
  const result = await pool.query(
    `SELECT al.*, u.full_name as actor_name, u.email as actor_email
     FROM audit_logs al LEFT JOIN users u ON al.actor_id = u.id
     ORDER BY al.created_at DESC LIMIT $1`,
    [limit]
  );
  res.json(result.rows);
}

export async function adminAppSettings(req: Request, res: Response): Promise<void> {
  const result = await pool.query(`SELECT key, value FROM app_settings ORDER BY key`);
  res.json(result.rows);
}

export async function adminUpdateSetting(req: Request, res: Response): Promise<void> {
  const { key } = req.params;
  const parsed = z.object({ value: z.any() }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Validation failed' });
    return;
  }
  const actorId = (req as any).user?.id;
  await pool.query(
    `INSERT INTO app_settings (key, value, updated_by) VALUES ($1, $2, $3)
     ON CONFLICT (key) DO UPDATE SET value = $2, updated_by = $3, updated_at = now()`,
    [key, JSON.stringify(parsed.data.value), actorId]
  );
  res.json({ message: 'Setting updated' });
}

export async function adminCreateAdmin(req: Request, res: Response): Promise<void> {
  const actor = (req as any).user;
  if (actor.role !== 'superadmin') {
    res.status(403).json({ error: 'Only superadministrators can create administrators' });
    return;
  }
  const parsed = z.object({ email: z.string().email(), password: z.string().min(8), fullName: z.string().min(2), role: z.enum(['admin','superadmin']) }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Validation failed' });
    return;
  }
  const { hashSync } = await import('bcryptjs');
  const passwordHash = hashSync(parsed.data.password, 10);
  const result = await pool.query(
    `INSERT INTO users (email, password_hash, full_name, role) VALUES ($1,$2,$3,$4) RETURNING id, email, role, full_name`,
    [parsed.data.email, passwordHash, parsed.data.fullName, parsed.data.role]
  );
  res.status(201).json({ user: result.rows[0] });
}
