import { NextFunction, Response } from 'express';
import jwt from 'jsonwebtoken';
import { AuthRequest, UserRole } from '../types';

const ACCESS_SECRET = process.env.JWT_SECRET;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

if (!ACCESS_SECRET) throw new Error('JWT_SECRET is required');
if (!REFRESH_SECRET) throw new Error('JWT_REFRESH_SECRET is required');

export interface TokenPayload {
  sub: string;
  email: string;
  role: UserRole;
}

export function signAccessToken(payload: TokenPayload): string {
  return jwt.sign(payload, ACCESS_SECRET as string, { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as any });
}

export function signRefreshToken(payload: TokenPayload): string {
  return jwt.sign(payload, REFRESH_SECRET as string, { expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN || '30d') as any });
}

export function verifyAccessToken(token: string): TokenPayload {
  return jwt.verify(token, ACCESS_SECRET as string) as TokenPayload;
}

export function verifyRefreshToken(token: string): TokenPayload {
  return jwt.verify(token, REFRESH_SECRET as string) as TokenPayload;
}

export function setAuthCookies(res: Response, payload: TokenPayload): void {
  const secure = process.env.COOKIE_SECURE === 'true';
  const sameSite = (process.env.COOKIE_SAME_SITE || 'lax') as 'lax' | 'strict' | 'none';
  const access = signAccessToken(payload);
  const refresh = signRefreshToken(payload);
  res.cookie('access_token', access, {
    httpOnly: true,
    secure,
    sameSite,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
  res.cookie('refresh_token', refresh, {
    httpOnly: true,
    secure,
    sameSite,
    maxAge: 30 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearAuthCookies(res: Response): void {
  res.clearCookie('access_token', { path: '/' });
  res.clearCookie('refresh_token', { path: '/' });
}

export function requireAuth(req: AuthRequest, _res: Response, next: NextFunction): void {
  const token = req.cookies.access_token;
  if (!token) {
    const err: any = new Error('Authentication required');
    err.status = 401;
    return next(err);
  }
  try {
    const payload = verifyAccessToken(token);
    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      fullName: '',
      studentId: null,
      bookingSuspended: false,
    };
    next();
  } catch {
    const err: any = new Error('Invalid or expired session');
    err.status = 401;
    next(err);
  }
}

export function requireRole(...roles: UserRole[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      const err: any = new Error('Authentication required');
      err.status = 401;
      return next(err);
    }
    if (!roles.includes(req.user.role)) {
      const err: any = new Error('Insufficient permissions');
      err.status = 403;
      return next(err);
    }
    next();
  };
}

export const requireStudent = (req: AuthRequest, _res: Response, next: NextFunction): void =>
  requireRole('student', 'admin', 'superadmin')(req, _res, next);

export const requireAdmin = (req: AuthRequest, _res: Response, next: NextFunction): void =>
  requireRole('admin', 'superadmin')(req, _res, next);

export const requireSuperAdmin = (req: AuthRequest, _res: Response, next: NextFunction): void =>
  requireRole('superadmin')(req, _res, next);

export { AuthRequest };
