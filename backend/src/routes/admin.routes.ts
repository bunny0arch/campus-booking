import { Router } from 'express';
import {
  adminDashboard, adminListResources, adminListUsers, adminSuspendUser, adminReinstateUser,
  adminAuditLogs, adminAppSettings, adminUpdateSetting, adminCreateAdmin,
} from '../controllers/admin.controller';
import { requireAuth, requireAdmin, requireSuperAdmin } from '../middleware/auth';

const router = Router();

router.get('/dashboard', requireAuth, requireAdmin, adminDashboard);
router.get('/resources', requireAuth, requireAdmin, adminListResources);
router.get('/users', requireAuth, requireAdmin, adminListUsers);
router.post('/users/:id/suspend', requireAuth, requireAdmin, adminSuspendUser);
router.post('/users/:id/reinstate', requireAuth, requireAdmin, adminReinstateUser);
router.get('/audit', requireAuth, requireAdmin, adminAuditLogs);
router.get('/settings', requireAuth, requireAdmin, adminAppSettings);
router.put('/settings/:key', requireAuth, requireAdmin, adminUpdateSetting);
router.post('/admins', requireAuth, requireSuperAdmin, adminCreateAdmin);

export default router;
