import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaPragmaApplied?: boolean;
};

function createPrismaClient() {
  return new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

if (!globalForPrisma.prismaPragmaApplied) {
  globalForPrisma.prismaPragmaApplied = true;
  void prisma
    .$executeRawUnsafe('PRAGMA journal_mode = WAL;')
    .then(() => prisma.$executeRawUnsafe('PRAGMA busy_timeout = 5000;'))
    .catch(() => {});
}