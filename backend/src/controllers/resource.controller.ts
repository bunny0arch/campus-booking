import { Request, Response } from 'express';
import { pool } from '../db/pool';
import { withAppContext } from '../db/with-app-context';
import { requireRole } from '../middleware/auth';
import { z } from 'zod';

const resourceSchema = z.object({
  categoryId: z.string().uuid('Invalid category'),
  name: z.string().min(1, 'Name is required'),
  code: z.string().min(1, 'Code is required'),
  type: z.enum(['classroom','court','laboratory','equipment']),
  building: z.string().min(1, 'Building is required'),
  room: z.string().optional().nullable(),
  capacity: z.coerce.number().int().nonnegative().optional().nullable(),
  description: z.string().optional().nullable(),
  facilities: z.array(z.string()).default([]),
  operatingHours: z.record(z.object({ open: z.string().nullable(), close: z.string().nullable() })).default({}),
  slotInterval: z.coerce.number().int().positive().default(30),
  maxBookingDuration: z.coerce.number().int().positive().default(180),
  minBookingDuration: z.coerce.number().int().positive().default(30),
  advanceBookingDays: z.coerce.number().int().nonnegative().default(14),
  isActive: z.boolean().default(true),
  isMaintenance: z.boolean().default(false),
  maintenanceNote: z.string().optional().nullable(),
  ownerVisibility: z.object({ showName: z.boolean(), showDepartment: z.boolean(), showStudentId: z.boolean() }).default({ showName: true, showDepartment: false, showStudentId: false }),
  images: z.array(z.string()).default([]),
});

function toDbResource(data: any) {
  return {
    category_id: data.categoryId,
    name: data.name,
    code: data.code,
    type: data.type,
    building: data.building,
    room: data.room ?? null,
    capacity: data.capacity ?? null,
    description: data.description ?? null,
    facilities: data.facilities,
    operating_hours: data.operatingHours,
    slot_interval: data.slotInterval,
    max_booking_duration: data.maxBookingDuration,
    min_booking_duration: data.minBookingDuration,
    advance_booking_days: data.advanceBookingDays,
    is_active: data.isActive,
    is_maintenance: data.isMaintenance,
    maintenance_note: data.maintenanceNote ?? null,
    owner_visibility: data.ownerVisibility,
    images: data.images,
  };
}

export async function listResources(req: Request, res: Response): Promise<void> {
  const { category, type, building, search, active } = req.query;
  let sql = `
    SELECT r.*, c.name as category_name, c.slug as category_slug
    FROM resources r
    LEFT JOIN resource_categories c ON r.category_id = c.id
    WHERE 1=1
  `;
  const params: unknown[] = [];
  let i = 1;
  if (category) { sql += ` AND c.slug = $${i++}`; params.push(category); }
  if (type) { sql += ` AND r.type = $${i++}`; params.push(type); }
  if (building) { sql += ` AND r.building ILIKE $${i++}`; params.push(`%${building}%`); }
  if (search) { sql += ` AND (r.name ILIKE $${i++} OR r.code ILIKE $${i++} OR r.building ILIKE $${i++})`; params.push(`%${search}%`,`%${search}%`,`%${search}%`); }
  if (active !== undefined) { sql += ` AND r.is_active = $${i++}`; params.push(active === 'true'); }
  sql += ` ORDER BY r.name`;

  const result = await pool.query(sql, params);
  res.json(result.rows.map(mapResource));
}

export async function getResource(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const result = await pool.query(
    `SELECT r.*, c.name as category_name, c.slug as category_slug
     FROM resources r
     LEFT JOIN resource_categories c ON r.category_id = c.id
     WHERE r.id = $1`,
    [id]
  );
  if (result.rows.length === 0) {
    res.status(404).json({ error: 'Resource not found' });
    return;
  }
  res.json(mapResource(result.rows[0]));
}

export async function createResource(req: Request, res: Response): Promise<void> {
  const parsed = resourceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten().fieldErrors });
    return;
  }
  const data = toDbResource(parsed.data);
  const userId = (req as any).user?.id;
  const client = await pool.connect();
  try {
    await withAppContext(client, userId, (req as any).user?.role, async () => {
      const insert = await client.query(
        `INSERT INTO resources (category_id, name, code, type, building, room, capacity, description, facilities, operating_hours, slot_interval, max_booking_duration, min_booking_duration, advance_booking_days, is_active, is_maintenance, maintenance_note, owner_visibility, images, created_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)
         RETURNING *`,
        [data.category_id, data.name, data.code, data.type, data.building, data.room, data.capacity, data.description, data.facilities, JSON.stringify(data.operating_hours), data.slot_interval, data.max_booking_duration, data.min_booking_duration, data.advance_booking_days, data.is_active, data.is_maintenance, data.maintenance_note, JSON.stringify(data.owner_visibility), data.images, userId]
      );
      res.status(201).json(mapResource(insert.rows[0]));
    });
  } catch (err: any) {
    if (err.code === '23505') {
      res.status(409).json({ error: 'A resource with this code already exists' });
    } else {
      res.status(500).json({ error: 'Failed to create resource' });
    }
  } finally {
    client.release();
  }
}

export async function updateResource(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const parsed = resourceSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten().fieldErrors });
    return;
  }
  const data = toDbResource(parsed.data);
  const userId = (req as any).user?.id;
  const client = await pool.connect();
  try {
    await withAppContext(client, userId, (req as any).user?.role, async () => {
      const fields: string[] = [];
      const params: unknown[] = [];
      let i = 1;
      const setField = (col: string, val: unknown) => { fields.push(` ${col} = $${i++}`); params.push(val); };
      if (data.category_id !== undefined) setField('category_id', data.category_id);
      if (data.name !== undefined) setField('name', data.name);
      if (data.code !== undefined) setField('code', data.code);
      if (data.type !== undefined) setField('type', data.type);
      if (data.building !== undefined) setField('building', data.building);
      if (data.room !== undefined) setField('room', data.room);
      if (data.capacity !== undefined) setField('capacity', data.capacity);
      if (data.description !== undefined) setField('description', data.description);
      if (data.facilities !== undefined) setField('facilities', data.facilities);
      if (data.operating_hours !== undefined) setField('operating_hours', JSON.stringify(data.operating_hours));
      if (data.slot_interval !== undefined) setField('slot_interval', data.slot_interval);
      if (data.max_booking_duration !== undefined) setField('max_booking_duration', data.max_booking_duration);
      if (data.min_booking_duration !== undefined) setField('min_booking_duration', data.min_booking_duration);
      if (data.advance_booking_days !== undefined) setField('advance_booking_days', data.advance_booking_days);
      if (data.is_active !== undefined) setField('is_active', data.is_active);
      if (data.is_maintenance !== undefined) setField('is_maintenance', data.is_maintenance);
      if (data.maintenance_note !== undefined) setField('maintenance_note', data.maintenance_note);
      if (data.owner_visibility !== undefined) setField('owner_visibility', JSON.stringify(data.owner_visibility));
      if (data.images !== undefined) setField('images', data.images);
      if (fields.length === 0) {
        res.status(400).json({ error: 'No fields to update' });
        return;
      }
      setField('updated_at', new Date().toISOString());
      params.push(id);
      const update = await client.query(`UPDATE resources SET ${fields.join(',')} WHERE id = $${i} RETURNING *`, params);
      if (update.rows.length === 0) {
        res.status(404).json({ error: 'Resource not found' });
        return;
      }
      res.json(mapResource(update.rows[0]));
    });
  } catch (err: any) {
    if (err.code === '23505') {
      res.status(409).json({ error: 'A resource with this code already exists' });
    } else {
      res.status(500).json({ error: 'Failed to update resource' });
    }
  } finally {
    client.release();
  }
}

export async function deleteResource(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const userId = (req as any).user?.id;
  const client = await pool.connect();
  try {
    await withAppContext(client, userId, (req as any).user?.role, async () => {
      const del = await client.query('DELETE FROM resources WHERE id = $1 RETURNING id', [id]);
      if (del.rows.length === 0) {
        res.status(404).json({ error: 'Resource not found' });
        return;
      }
      res.json({ message: 'Resource deleted' });
    });
  } finally {
    client.release();
  }
}

function mapResource(r: any) {
  return {
    id: r.id,
    categoryId: r.category_id,
    categoryName: r.category_name,
    categorySlug: r.category_slug,
    name: r.name,
    code: r.code,
    type: r.type,
    building: r.building,
    room: r.room,
    capacity: r.capacity,
    description: r.description,
    facilities: r.facilities || [],
    operatingHours: r.operating_hours || {},
    slotInterval: r.slot_interval,
    maxBookingDuration: r.max_booking_duration,
    minBookingDuration: r.min_booking_duration,
    advanceBookingDays: r.advance_booking_days,
    isActive: r.is_active,
    isMaintenance: r.is_maintenance,
    maintenanceNote: r.maintenance_note,
    ownerVisibility: r.owner_visibility || {},
    images: r.images || [],
    createdBy: r.created_by,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}
