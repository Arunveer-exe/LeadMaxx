import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import * as prismaConfig from '../src/config/prisma';

describe('GET /api/health', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns 200 when PostgreSQL is connected', async () => {
    vi.spyOn(prismaConfig, 'checkDatabaseHealth').mockResolvedValue({
      connected: true,
      latencyMs: 4,
      message: 'PostgreSQL connected',
    });

    const app = createApp();
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.service).toBe('leadmaxx-backend');
    expect(res.body.currency).toBe('INR');
    expect(res.body.database.connected).toBe(true);
  });

  it('returns 503 with structured status when PostgreSQL is unavailable', async () => {
    vi.spyOn(prismaConfig, 'checkDatabaseHealth').mockResolvedValue({
      connected: false,
      latencyMs: null,
      message: 'DATABASE_URL is not configured',
    });

    const app = createApp();
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(503);
    expect(res.body.success).toBe(false);
    expect(res.body.database.connected).toBe(false);
  });

  it('returns 404 JSON for unknown routes', async () => {
    const app = createApp();
    const res = await request(app).get('/api/does-not-exist');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
