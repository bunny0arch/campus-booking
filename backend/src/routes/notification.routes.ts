import { Router } from 'express';
import { listNotifications, markRead, markAllRead, unreadCount, createNotification } from '../controllers/notification.controller';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.get('/', requireAuth, listNotifications);
router.post('/:id/read', requireAuth, markRead);
router.post('/read-all', requireAuth, markAllRead);
router.get('/unread-count', requireAuth, unreadCount);
router.post('/', requireAuth, createNotification);

export default router;
