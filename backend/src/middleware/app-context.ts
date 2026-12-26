import { Request, Response, NextFunction } from 'express';
import { setAppContextFromRequest } from '../db/rls';

export function setAppContext(req: Request, _res: Response, next: NextFunction): void {
  setAppContextFromRequest(req);
  next();
}
