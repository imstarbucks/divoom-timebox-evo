import { Request, Response, NextFunction } from 'express';
import { bluetooth } from './bluetooth';

export function requireConnection(_req: Request, res: Response, next: NextFunction) {
  if (!bluetooth.isConnected) {
    res.status(503).json({ error: 'Not connected to device. POST /connect first.' });
    return;
  }
  next();
}
