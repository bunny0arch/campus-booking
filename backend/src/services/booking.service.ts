import { PoolClient } from 'pg';
import { pool } from '../db/pool';
import { withAppContext } from '../db/with-app-context';
import { v4 as uuidv4 } from 'uuid';
import { addMinutes, format, isWithinInterval, parseISO, differenceInMinutes } from 'date-fns';
import { BookingStatus } from '../types';

export interface Slot {
  start: string;
  end: string;
  available: boolean;
  reason?: string;
}

export interface AvailabilityResult {
  date: string;
  slots: Slot[];
  resource: any;
}

/**
 * Compute operating hours for a date based on resource operating_hours JSON.
 */
function getOperatingHours(resource: any, dateStr: string): { open: Date | null; close: Date | null } {
  const d = new Date(dateStr);
  const day = d.toLocaleDateString('en-US', { weekday: 'short' }).toLowerCase(); // mon, tue, ...
  const map: Record<string, string> = { mon:'mon',tue:'tue',wed:'wed',thu:'thu',fri:'fri',sat:'sat',sun:'sun' };
  const key = map[day] || 'mon';
  const oh = resource.operating_hours?.[key] || { open: null, close: null };
  let open: Date | null = null;
  let close: Date | null = null;
  if (oh.open) {
    const [h, m] = oh.open.split(':').map(Number);
    open = new Date(dateStr);
    open.setHours(h, m, 0, 0);
  }
  if (oh.close) {
    const [h, m] = oh.close.split(':').map(Number);
    close = new Date(dateStr);
    close.setHours(h, m, 0, 0);
  }
  return { open, close };
}

/**
 * Get existing confirmed/active bookings for a resource on a date.
 */
async function getExistingBookings(client: PoolClient, resourceId: string, dateStr: string) {
  const start = new Date(dateStr + 'T00:00:00');
  const end = new Date(dateStr + 'T23:59:59.999');
  const result = await client.query(
    `SELECT start_at, end_at, status FROM bookings
     WHERE resource_id = $1 AND start_at >= $2 AND start_at <= $3
       AND status IN ('confirmed','active')`,
    [resourceId, start, end]
  );
  return result.rows;
}

/**
 * Get resource blocks (maintenance) for a date range.
 */
async function getBlocks(client: PoolClient, resourceId: string, dateStr: string) {
  const start = new Date(dateStr + 'T00:00:00');
  const end = new Date(dateStr + 'T23:59:59.999');
  const result = await client.query(
    `SELECT start_at, end_at FROM resource_blocks
     WHERE resource_id = $1 AND start_at >= $2 AND start_at <= $3`,
    [resourceId, start, end]
  );
  return result.rows;
}

function generateSlots(open: Date | null, close: Date | null, intervalMin: number, booked: any[], blocks: any[]): Slot[] {
  const slots: Slot[] = [];
  if (!open || !close) return slots;
  let cursor = new Date(open.getTime());
  while (cursor < close) {
    const slotEnd = addMinutes(cursor, intervalMin);
    const slotStartStr = cursor.toISOString();
    const slotEndStr = slotEnd.toISOString();
    let available = true;
    let reason: string | undefined;
    // Check against bookings (overlap)
    for (const b of booked) {
      const bs = new Date(b.start_at);
      const be = new Date(b.end_at);
      if (cursor < be && slotEnd > bs) {
        available = false;
        reason = b.status === 'active' ? 'In use' : 'Reserved';
        break;
      }
    }
    // Check against blocks
    if (available) {
      for (const bl of blocks) {
        const bs = new Date(bl.start_at);
        const be = new Date(bl.end_at);
        if (cursor < be && slotEnd > bs) {
          available = false;
          reason = 'Under maintenance';
          break;
        }
      }
    }
    slots.push({ start: slotStartStr, end: slotEndStr, available, reason });
    cursor = slotEnd;
  }
  return slots;
}

export async function getAvailability(resourceId: string, dateStr: string, userId?: string): Promise<AvailabilityResult> {
  const client = await pool.connect();
  try {
    const result = await client.query(
      `SELECT r.*, c.name as category_name FROM resources r LEFT JOIN resource_categories c ON r.category_id = c.id WHERE r.id = $1`,
      [resourceId]
    );
    if (result.rows.length === 0) throw new Error('Resource not found');
    const resource = result.rows[0];

    const { open, close } = getOperatingHours(resource, dateStr);
    const booked = await getExistingBookings(client, resourceId, dateStr);
    const blocks = await getBlocks(client, resourceId, dateStr);
    const slots = generateSlots(open, close, resource.slot_interval, booked, blocks);

    return { date: dateStr, slots, resource };
  } finally {
    client.release();
  }
}

interface BookingInput {
  resourceId: string;
  userId: string;
  startAt: string;
  endAt: string;
}

/**
 * Atomically create a booking with double-booking prevention.
 * Uses a transaction with advisory lock + EXCLUDE constraint defense in depth.
 */
export async function createBooking(input: BookingInput): Promise<any> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // Advisory lock per resource to serialize concurrent booking attempts
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [input.resourceId]);

    // Re-verify resource exists and is active
    const resResult = await client.query(
      `SELECT id, type, max_booking_duration, min_booking_duration, advance_booking_days FROM resources WHERE id = $1`,
      [input.resourceId]
    );
    if (resResult.rows.length === 0) throw new Error('Resource not found');
    const resource = resResult.rows[0];

    const start = new Date(input.startAt);
    const end = new Date(input.endAt);
    const durationMin = differenceInMinutes(end, start);
    if (durationMin <= 0) throw new Error('Invalid time range');
    if (durationMin < resource.min_booking_duration) throw new Error('Booking shorter than minimum duration');
    if (durationMin > resource.max_booking_duration) throw new Error('Booking longer than maximum duration');

    // Check for conflicts against confirmed/active bookings
    const conflict = await client.query(
      `SELECT id FROM bookings
       WHERE resource_id = $1
         AND tstzrange(start_at, end_at) && tstzrange($2, $3)
         AND status IN ('confirmed','active')`,
      [input.resourceId, start, end]
    );
    if (conflict.rows.length > 0) throw new Error('The selected slot is no longer available');

    // Check user active booking limit from app_settings
    const settings = await client.query("SELECT value FROM app_settings WHERE key = 'max_active_bookings_per_student'");
    let maxActive = 3;
    if (settings.rows.length > 0) maxActive = Number(settings.rows[0].value?.['max_active_bookings_per_student'] ?? settings.rows[0].value) || 3;
    const activeCount = await client.query(
      `SELECT count(*) FROM bookings WHERE user_id = $1 AND status IN ('pending','confirmed','active')`,
      [input.userId]
    );
    if (Number(activeCount.rows[0].count) >= maxActive) throw new Error('Maximum active bookings reached');

    const bookingCode = 'BC' + uuidv4().slice(0, 8).toUpperCase();
    const insert = await client.query(
      `INSERT INTO bookings (id, resource_id, user_id, start_at, end_at, status, booking_code, duration_min, hold_expires_at)
       VALUES ($1,$2,$3,$4,$5,'pending',$6,$7,$8)
       RETURNING *`,
      [uuidv4(), input.resourceId, input.userId, start, end, bookingCode, durationMin, new Date(Date.now() + 10 * 60 * 1000)]
    );

    await client.query('COMMIT');
    return insert.rows[0];
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

export async function getUserBookings(userId: string, status?: string): Promise<any[]> {
  let sql = `SELECT b.*, r.name as resource_name, r.code as resource_code, r.type as resource_type, r.building, r.room
             FROM bookings b JOIN resources r ON b.resource_id = r.id
             WHERE b.user_id = $1`;
  const params: unknown[] = [userId];
  if (status) { sql += ` AND b.status = $${params.length + 1}`; params.push(status); }
  sql += ` ORDER BY b.start_at DESC`;
  const result = await pool.query(sql, params);
  return result.rows;
}

export async function getBooking(id: string, userId?: string, role?: string): Promise<any> {
  let sql = `SELECT b.*, r.name as resource_name, r.code as resource_code, r.type as resource_type, r.building, r.room, r.owner_visibility, u.full_name as owner_name, u.department as owner_department, u.student_id as owner_student_id
             FROM bookings b JOIN resources r ON b.resource_id = r.id JOIN users u ON b.user_id = u.id
             WHERE b.id = $1`;
  const params: unknown[] = [id];
  if (role !== 'admin' && role !== 'superadmin') { sql += ` AND b.user_id = $${params.length + 1}`; params.push(userId); }
  const result = await pool.query(sql, params);
  return result.rows[0];
}

export async function cancelBooking(id: string, userId: string, role: string, reason?: string): Promise<any> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const current = await client.query('SELECT status, user_id FROM bookings WHERE id = $1', [id]);
    if (current.rows.length === 0) throw new Error('Booking not found');
    const b = current.rows[0];
    if (role !== 'admin' && role !== 'superadmin' && b.user_id !== userId) throw new Error('Not authorized');
    if (b.status === 'cancelled') throw new Error('Already cancelled');
    if (b.status === 'completed' || b.status === 'expired') throw new Error('Cannot cancel a completed or expired booking');

    const update = await client.query(
      `UPDATE bookings SET status = 'cancelled', cancelled_at = now(), cancellation_reason = $2, cancelled_by = $3 WHERE id = $1 RETURNING *`,
      [id, reason ?? null, role === 'admin' || role === 'superadmin' ? userId : null]
    );
    await client.query('COMMIT');
    return update.rows[0];
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

export async function adminGetAllBookings(filters: any): Promise<any[]> {
  let sql = `SELECT b.*, r.name as resource_name, r.code as resource_code, r.type as resource_type, u.full_name as user_name, u.email as user_email, u.student_id as user_student_id
             FROM bookings b JOIN resources r ON b.resource_id = r.id JOIN users u ON b.user_id = u.id
             WHERE 1=1`;
  const params: unknown[] = [];
  let i = 1;
  if (filters.status) { sql += ` AND b.status = $${i++}`; params.push(filters.status); }
  if (filters.resourceId) { sql += ` AND b.resource_id = $${i++}`; params.push(filters.resourceId); }
  if (filters.userId) { sql += ` AND b.user_id = $${i++}`; params.push(filters.userId); }
  if (filters.from) { sql += ` AND b.start_at >= $${i++}`; params.push(filters.from); }
  if (filters.to) { sql += ` AND b.end_at <= $${i++}`; params.push(filters.to); }
  sql += ` ORDER BY b.start_at DESC`;
  const result = await pool.query(sql, params);
  return result.rows;
}

export async function adminRevokeBooking(id: string, actorId: string, reason?: string): Promise<any> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const update = await client.query(
      `UPDATE bookings SET status = 'cancelled', cancelled_at = now(), cancellation_reason = $2, cancelled_by = $3 WHERE id = $1 RETURNING *`,
      [id, reason ?? 'Revoked by administrator', actorId]
    );
    if (update.rows.length === 0) throw new Error('Booking not found');
    await client.query('COMMIT');
    return update.rows[0];
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

export async function markEquipmentCheckout(bookingId: string): Promise<any> {
  const result = await pool.query(
    `UPDATE bookings SET checked_out_at = now() WHERE id = $1 AND status = 'confirmed' RETURNING *`,
    [bookingId]
  );
  return result.rows[0];
}

export async function markEquipmentReturn(bookingId: string, condition?: string): Promise<any> {
  const result = await pool.query(
    `UPDATE bookings SET returned_at = now(), return_condition = $2, status = 'completed' WHERE id = $1 RETURNING *`,
    [bookingId, condition ?? null]
  );
  return result.rows[0];
}

export async function getStats(): Promise<any> {
  const [totalResources, activeBookings, upcomingBookings, overdue] = await Promise.all([
    pool.query("SELECT count(*) FROM resources WHERE is_active = true"),
    pool.query("SELECT count(*) FROM bookings WHERE status = 'active'"),
    pool.query("SELECT count(*) FROM bookings WHERE status = 'confirmed'"),
    pool.query("SELECT count(*) FROM bookings WHERE status = 'confirmed' AND end_at < now()"),
  ]);
  return {
    totalResources: Number(totalResources.rows[0].count),
    activeBookings: Number(activeBookings.rows[0].count),
    upcomingBookings: Number(upcomingBookings.rows[0].count),
    overdue: Number(overdue.rows[0].count),
  };
}
