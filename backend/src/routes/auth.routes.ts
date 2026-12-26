import { Router } from 'express';
import { register, login, logout, me, refresh } from '../controllers/auth.controller';
import { requireAuth } from '../middleware/auth';
import { validateZod } from '../middleware/validate-zod';
import { z } from 'zod';

const router = Router();

router.post('/register', validateZod(z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  studentId: z.string().min(1),
  department: z.string().min(1),
  academicYear: z.coerce.number().int().min(1).max(6),
  password: z.string().min(8),
  confirmPassword: z.string(),
})), register);

router.post('/login', validateZod(z.object({
  email: z.string().email(),
  password: z.string().min(1),
})), login);

router.post('/logout', logout);
router.get('/me', requireAuth, me);
router.post('/refresh', refresh);

export default router;
