import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ['query'],
  });

// Safely configure WAL mode and busy timeout for SQLite in non-production or build steps
if (process.env.NODE_ENV !== 'production' || process.env.DATABASE_URL || true) {
  prisma.$executeRawUnsafe('PRAGMA journal_mode = WAL;')
    .catch(() => {})
    .then(() => prisma.$executeRawUnsafe('PRAGMA busy_timeout = 5000;'))
    .catch(() => {});
}

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

