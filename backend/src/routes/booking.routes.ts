import { Router } from 'express';
import {
  availability, book, myBookings, getMyBooking, cancelMyBooking,
  adminListBookings, adminRevoke, equipmentCheckout, equipmentReturn, stats,
} from '../controllers/booking.controller';
import { requireAuth, requireAdmin, requireStudent } from '../middleware/auth';

const router = Router();

// Student routes
router.get('/availability/:resourceId', availability);
router.post('/', requireAuth, requireStudent, book);
router.get('/mine', requireAuth, myBookings);
router.get('/mine/:id', requireAuth, getMyBooking);
router.post('/mine/:id/cancel', requireAuth, cancelMyBooking);
router.post('/:id/checkout', requireAuth, equipmentCheckout);
router.post('/:id/return', requireAuth, equipmentReturn);

// Admin routes
router.get('/admin', requireAuth, requireAdmin, adminListBookings);
router.post('/admin/:id/revoke', requireAuth, requireAdmin, adminRevoke);

// Public stats (could be admin-only; keep light for dashboard)
router.get('/stats', requireAuth, stats);

export default router;
