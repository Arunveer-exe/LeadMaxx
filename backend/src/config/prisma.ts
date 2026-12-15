import { PrismaClient } from '@prisma/client';
import { env } from './env';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export async function checkDatabaseHealth(): Promise<{
  connected: boolean;
  latencyMs: number | null;
  message: string;
}> {
  if (!env.DATABASE_URL) {
    return {
      connected: false,
      latencyMs: null,
      message: 'DATABASE_URL is not configured',
    };
  }

  const start = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    return {
      connected: true,
      latencyMs: Date.now() - start,
      message: 'PostgreSQL connected',
    };
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : 'Database connection failed';
    return {
      connected: false,
      latencyMs: null,
      message: errMsg,
    };
  }
}
