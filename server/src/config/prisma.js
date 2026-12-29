const { PrismaClient } = require('@prisma/client');
const env = require('./env');

// Reuse PrismaClient across serverless warm invocations (e.g. Vercel)
const globalForPrisma = globalThis;

const prisma =
  globalForPrisma.__chilikaPrisma ||
  new PrismaClient({
    log: env.isProduction ? ['error'] : ['error', 'warn'],
  });

if (!env.isProduction || process.env.VERCEL) {
  globalForPrisma.__chilikaPrisma = prisma;
}

module.exports = prisma;
