import { NextFunction, Response } from 'express';
import { AuthRequest } from '../types';

export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const status = err.status || 500;
  const message = err.message || 'Internal server error';
  // eslint-disable-next-line no-console
  console.error(`${status} - ${message}`, err.stack);
  res.status(status).json({ error: message, status });
}

import type { Request } from 'express';
