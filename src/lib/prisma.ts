import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaPragmaApplied?: boolean;
};

function createPrismaClient() {
  const client = new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });
  return client;
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

if (!globalForPrisma.prismaPragmaApplied) {
  globalForPrisma.prismaPragmaApplied = true;
  // Apply safe SQLite pragmas on startup using $queryRawUnsafe since PRAGMA returns result rows in SQLite
  prisma.$queryRawUnsafe('PRAGMA journal_mode = WAL;')
    .catch((err) => console.error('Failed to set WAL journal mode:', err));
  prisma.$queryRawUnsafe('PRAGMA busy_timeout = 5000;')
    .catch((err) => console.error('Failed to set busy timeout:', err));
}

