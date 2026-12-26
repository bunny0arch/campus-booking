import { Request, Response } from 'express';
import { pool, query } from '../db/pool';
import { withAppContext } from '../db/with-app-context';
import { signAccessToken, signRefreshToken, setAuthCookies, clearAuthCookies } from '../middleware/auth';
import { compareSync, hashSync } from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';

const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid college email is required'),
  studentId: z.string().min(1, 'Student ID is required'),
  department: z.string().min(1, 'Department is required'),
  academicYear: z.coerce.number().int().min(1).max(6, 'Academic year must be between 1 and 6'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

const ALLOWED_DOMAINS = (process.env.ALLOWED_EMAIL_DOMAINS || 'college.edu,university.ac.in')
  .split(',')
  .map((d) => d.trim().toLowerCase());

function isAllowedDomain(email: string): boolean {
  const domain = email.split('@')[1]?.toLowerCase();
  return !!domain && ALLOWED_DOMAINS.includes(domain);
}

export async function register(req: Request, res: Response): Promise<void> {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten().fieldErrors });
    return;
  }
  const { fullName, email, studentId, department, academicYear, password } = parsed.data;

  if (!isAllowedDomain(email)) {
    res.status(400).json({ error: 'Only college email addresses are allowed for registration' });
    return;
  }

  const passwordHash = hashSync(password, 10);
  const client = await pool.connect();
  try {
    await withAppContext(client, null, null, async () => {
      const existing = await client.query('SELECT id FROM users WHERE email = $1 OR student_id = $2', [email, studentId]);
      if (existing.rows.length > 0) {
        const err: any = new Error('An account with this email or student ID already exists');
        err.status = 409;
        throw err;
      }
      const insert = await client.query(
        `INSERT INTO users (email, password_hash, full_name, student_id, department, academic_year, role)
         VALUES ($1, $2, $3, $4, $5, $6, 'student')
         RETURNING id, email, role, full_name, student_id, department, academic_year`,
        [email, passwordHash, fullName, studentId, department, academicYear]
      );
      const user = insert.rows[0];
      setAuthCookies(res, { sub: user.id, email: user.email, role: user.role });
      res.status(201).json({
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          fullName: user.full_name,
          studentId: user.student_id,
          department: user.department,
          academicYear: user.academic_year,
        },
      });
    });
  } catch (err: any) {
    if (err.status === 409) {
      res.status(409).json({ error: err.message });
    } else {
      res.status(500).json({ error: 'Registration failed' });
    }
  } finally {
    client.release();
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten().fieldErrors });
    return;
  }
  const { email, password } = parsed.data;

  const client = await pool.connect();
  try {
    const result = await client.query(
      'SELECT id, email, password_hash, role, full_name, student_id, department, academic_year, is_active, booking_suspended FROM users WHERE email = $1',
      [email]
    );
    if (result.rows.length === 0) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }
    const user = result.rows[0];
    if (!user.is_active) {
      res.status(403).json({ error: 'Account is deactivated' });
      return;
    }
    const valid = compareSync(password, user.password_hash);
    if (!valid) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }
    setAuthCookies(res, { sub: user.id, email: user.email, role: user.role });
    res.json({
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        fullName: user.full_name,
        studentId: user.student_id,
        department: user.department,
        academicYear: user.academic_year,
        bookingSuspended: user.booking_suspended,
      },
    });
  } finally {
    client.release();
  }
}

export async function logout(_req: Request, res: Response): Promise<void> {
  clearAuthCookies(res);
  res.json({ message: 'Logged out' });
}

export async function me(req: Request, res: Response): Promise<void> {
  const userId = (req as any).user?.id;
  const client = await pool.connect();
  try {
    const result = await client.query(
      `SELECT id, email, role, full_name, student_id, department, academic_year, is_active, booking_suspended, avatar_url, email_verified
       FROM users WHERE id = $1`,
      [userId]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    const u = result.rows[0];
    res.json({
      user: {
        id: u.id,
        email: u.email,
        role: u.role,
        fullName: u.full_name,
        studentId: u.student_id,
        department: u.department,
        academicYear: u.academic_year,
        isActive: u.is_active,
        bookingSuspended: u.booking_suspended,
        avatarUrl: u.avatar_url,
        emailVerified: u.email_verified,
      },
    });
  } finally {
    client.release();
  }
}

export async function refresh(req: Request, res: Response): Promise<void> {
  const token = req.cookies.refresh_token;
  if (!token) {
    res.status(401).json({ error: 'Refresh token required' });
    return;
  }
  try {
    const { verifyRefreshToken } = await import('../middleware/auth.js');
    const payload = verifyRefreshToken(token);
    setAuthCookies(res, { sub: payload.sub, email: payload.email, role: payload.role });
    res.json({ message: 'Token refreshed' });
  } catch {
    res.status(401).json({ error: 'Invalid or expired refresh token' });
  }
}
