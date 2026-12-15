import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/config/prisma';
import { hashPassword } from '../src/utils/password';
import { signAccessToken } from '../src/utils/jwt';

describe('Authentication & RBAC (/api/v1/auth & /api/v1/users)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('logs in with valid credentials and returns JWT + roles', async () => {
    const passwordHash = await hashPassword('LeadMaxx!2026');
    const mockUser = {
      id: '11111111-1111-4111-8111-111111111111',
      email: 'cro@nexora.io',
      passwordHash,
      fullName: 'Vikram Rao',
      title: 'Chief Revenue Officer',
      isActive: true,
      lastLoginAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
      userRoles: [{ role: { name: 'CRO' } }],
    };

    vi.spyOn(prisma.user, 'findUnique').mockResolvedValue(mockUser as never);
    vi.spyOn(prisma.user, 'update').mockResolvedValue({
      ...mockUser,
      lastLoginAt: new Date(),
    } as never);

    const app = createApp();
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'CRO@nexora.io', password: 'LeadMaxx!2026' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTypeOf('string');
    expect(res.body.data.user.email).toBe('cro@nexora.io');
    expect(res.body.data.user.roles).toEqual(['CRO']);
  });

  it('rejects invalid password with 401', async () => {
    const passwordHash = await hashPassword('LeadMaxx!2026');
    vi.spyOn(prisma.user, 'findUnique').mockResolvedValue({
      id: '11111111-1111-4111-8111-111111111111',
      email: 'cro@nexora.io',
      passwordHash,
      fullName: 'Vikram Rao',
      title: 'Chief Revenue Officer',
      isActive: true,
      lastLoginAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
      userRoles: [{ role: { name: 'CRO' } }],
    } as never);

    const app = createApp();
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'cro@nexora.io', password: 'WrongPassword!' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('rejects unauthenticated access to protected endpoints with 401', async () => {
    const app = createApp();
    const res = await request(app).get('/api/v1/auth/me');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('forbids MARKETING_OPS or SALES_REP from CRO-only /api/v1/users (403)', async () => {
    const token = signAccessToken({
      sub: '22222222-2222-4222-8222-222222222222',
      email: 'marketing@nexora.io',
      roles: ['MARKETING_OPS'],
    });

    vi.spyOn(prisma.user, 'findUnique').mockResolvedValue({
      id: '22222222-2222-4222-8222-222222222222',
      email: 'marketing@nexora.io',
      fullName: 'Ananya Iyer',
      title: 'Marketing Operations Lead',
      isActive: true,
      deletedAt: null,
      userRoles: [{ role: { name: 'MARKETING_OPS' } }],
    } as never);

    const app = createApp();
    const res = await request(app)
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('allows CRO to list users on /api/v1/users (200)', async () => {
    const token = signAccessToken({
      sub: '11111111-1111-4111-8111-111111111111',
      email: 'cro@nexora.io',
      roles: ['CRO'],
    });

    vi.spyOn(prisma.user, 'findUnique').mockResolvedValue({
      id: '11111111-1111-4111-8111-111111111111',
      email: 'cro@nexora.io',
      fullName: 'Vikram Rao',
      title: 'Chief Revenue Officer',
      isActive: true,
      deletedAt: null,
      userRoles: [{ role: { name: 'CRO' } }],
    } as never);

    vi.spyOn(prisma.user, 'findMany').mockResolvedValue([
      {
        id: '11111111-1111-4111-8111-111111111111',
        email: 'cro@nexora.io',
        fullName: 'Vikram Rao',
        title: 'Chief Revenue Officer',
        isActive: true,
        lastLoginAt: null,
        createdAt: new Date(),
        userRoles: [{ role: { name: 'CRO' } }],
      },
    ] as never);

    const app = createApp();
    const res = await request(app)
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].roles).toContain('CRO');
  });
});
