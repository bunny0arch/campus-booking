import { Request, Response } from 'express';
import { pool } from '../db/pool';
import { requireAuth } from '../middleware/auth';

export async function listNotifications(req: Request, res: Response): Promise<void> {
  const userId = (req as any).user?.id;
  const result = await pool.query(
    `SELECT id, title, message, type, related_type, related_id, is_read, created_at FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50`,
    [userId]
  );
  res.json(result.rows);
}

export async function markRead(req: Request, res: Response): Promise<void> {
  const userId = (req as any).user?.id;
  const { id } = req.params;
  await pool.query(`UPDATE notifications SET is_read = true, read_at = now() WHERE id = $1 AND user_id = $2`, [id, userId]);
  res.json({ message: 'Marked read' });
}

export async function markAllRead(req: Request, res: Response): Promise<void> {
  const userId = (req as any).user?.id;
  await pool.query(`UPDATE notifications SET is_read = true, read_at = now() WHERE user_id = $1 AND is_read = false`, [userId]);
  res.json({ message: 'All marked read' });
}

export async function unreadCount(req: Request, res: Response): Promise<void> {
  const userId = (req as any).user?.id;
  const result = await pool.query(`SELECT count(*) FROM notifications WHERE user_id = $1 AND is_read = false`, [userId]);
  res.json({ count: Number(result.rows[0].count) });
}

export async function createNotification(req: Request, res: Response): Promise<void> {
  const { userId, title, message, type, relatedType, relatedId } = req.body;
  const result = await pool.query(
    `INSERT INTO notifications (user_id, title, message, type, related_type, related_id) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
    [userId, title, message, type ?? 'info', relatedType ?? null, relatedId ?? null]
  );
  res.status(201).json({ id: result.rows[0].id });
}
