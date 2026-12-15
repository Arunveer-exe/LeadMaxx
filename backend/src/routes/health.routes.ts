import { Router, Request, Response } from 'express';
import { checkDatabaseHealth } from '../config/prisma';
import { env } from '../config/env';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  const db = await checkDatabaseHealth();
  const statusCode = db.connected ? 200 : 503;

  res.status(statusCode).json({
    success: db.connected,
    service: 'leadmaxx-backend',
    version: '0.1.0',
    environment: env.NODE_ENV,
    currency: env.DEFAULT_CURRENCY,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    database: db,
  });
});

export default router;
