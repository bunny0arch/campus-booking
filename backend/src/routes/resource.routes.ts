import { Router } from 'express';
import { listResources, getResource, createResource, updateResource, deleteResource } from '../controllers/resource.controller';
import { requireAuth, requireAdmin } from '../middleware/auth';
import { validateZod } from '../middleware/validate-zod';
import { z } from 'zod';

const router = Router();

router.get('/', listResources);
router.get('/:id', getResource);
router.post('/', requireAuth, requireAdmin, validateZod(z.object({
  categoryId: z.string().uuid(),
  name: z.string().min(1),
  code: z.string().min(1),
  type: z.enum(['classroom','court','laboratory','equipment']),
  building: z.string().min(1),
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
})), createResource);
router.put('/:id', requireAuth, requireAdmin, updateResource);
router.delete('/:id', requireAuth, requireAdmin, deleteResource);

export default router;
