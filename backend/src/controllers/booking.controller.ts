import { Request, Response } from 'express';
import { getAvailability, createBooking, getUserBookings, getBooking, cancelBooking, adminGetAllBookings, adminRevokeBooking, markEquipmentCheckout, markEquipmentReturn, getStats } from '../services/booking.service';
import { requireAuth, requireAdmin, AuthRequest } from '../middleware/auth';
import { z } from 'zod';

export async function availability(req: Request, res: Response): Promise<void> {
  const resourceId = Array.isArray(req.params.resourceId) ? req.params.resourceId[0] : req.params.resourceId;
  const date = Array.isArray(req.query.date) ? req.query.date[0] : req.query.date;
  if (!date || typeof date !== 'string') {
    res.status(400).json({ error: 'Date is required' });
    return;
  }
  try {
    const result = await getAvailability(resourceId, date);
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Failed to load availability' });
  }
}

export async function book(req: Request, res: Response): Promise<void> {
  const parsed = z.object({
    resourceId: z.string().uuid(),
    startAt: z.string().datetime(),
    endAt: z.string().datetime(),
  }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten().fieldErrors });
    return;
  }
  const userId = (req as AuthRequest).user?.id;
  if (!userId) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  try {
    const booking = await createBooking({ resourceId: parsed.data.resourceId, userId, startAt: parsed.data.startAt, endAt: parsed.data.endAt });
    res.status(201).json({ booking, message: 'Booking created. Please confirm within the hold window.' });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Booking failed' });
  }
}

export async function myBookings(req: Request, res: Response): Promise<void> {
  const userId = (req as AuthRequest).user?.id;
  if (!userId) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const date = Array.isArray(req.query.status) ? req.query.status[0] : req.query.status;
  const status = typeof date === 'string' ? date : undefined;
  const bookings = await getUserBookings(userId, status);
  res.json(bookings);
}

export async function getMyBooking(req: Request, res: Response): Promise<void> {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const userId = (req as AuthRequest).user?.id;
  const role = (req as AuthRequest).user?.role;
  try {
    const booking = await getBooking(id, userId, role);
    if (!booking) {
      res.status(404).json({ error: 'Booking not found' });
      return;
    }
    res.json(booking);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to load booking' });
  }
}

export async function cancelMyBooking(req: Request, res: Response): Promise<void> {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const userId = (req as AuthRequest).user?.id;
  const role = (req as AuthRequest).user?.role;
  if (!userId || !role) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const { reason } = req.body;
  try {
    const booking = await cancelBooking(id, userId, role, reason);
    res.json({ booking, message: 'Booking cancelled' });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Cancellation failed' });
  }
}

export async function adminListBookings(req: Request, res: Response): Promise<void> {
  const filters = {
    status: req.query.status as string,
    resourceId: req.query.resourceId as string,
    userId: req.query.userId as string,
    from: req.query.from as string,
    to: req.query.to as string,
  };
  const bookings = await adminGetAllBookings(filters);
  res.json(bookings);
}

export async function adminRevoke(req: Request, res: Response): Promise<void> {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const actorId = (req as AuthRequest).user?.id;
  if (!actorId) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const { reason } = req.body;
  try {
    const booking = await adminRevokeBooking(id, actorId, reason);
    res.json({ booking, message: 'Booking revoked' });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Revocation failed' });
  }
}

export async function equipmentCheckout(req: Request, res: Response): Promise<void> {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  try {
    const booking = await markEquipmentCheckout(id);
    if (!booking) {
      res.status(404).json({ error: 'Booking not found or not confirmable' });
      return;
    }
    res.json({ booking, message: 'Equipment checked out' });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Checkout failed' });
  }
}

export async function equipmentReturn(req: Request, res: Response): Promise<void> {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { condition } = req.body;
  try {
    const booking = await markEquipmentReturn(id, condition);
    if (!booking) {
      res.status(404).json({ error: 'Booking not found' });
      return;
    }
    res.json({ booking, message: 'Equipment returned' });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Return failed' });
  }
}

export async function stats(req: Request, res: Response): Promise<void> {
  const data = await getStats();
  res.json(data);
}
