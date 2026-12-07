import { PrismaPg } from '@prisma/adapter-pg';

import { envServer } from '@/env/server';
import { timingStore } from '@/server/timing-store';

import { PrismaClient } from './generated/client';

const levels = {
  trace: ['query', 'error', 'warn', 'info'],
  debug: ['error', 'warn', 'info'],
  info: ['error', 'warn', 'info'],
  warn: ['error', 'warn'],
  error: ['error'],
  fatal: ['error'],
} satisfies Record<string, ('query' | 'error' | 'warn' | 'info')[]>;

const CONNECTION_TIME_MILLIS = 10_000;

const createPrisma = () =>
  new PrismaClient({
    adapter: new PrismaPg({
      connectionString: envServer.DATABASE_URL,
      connectionTimeoutMillis: CONNECTION_TIME_MILLIS,
    }),
    log: levels[envServer.LOGGER_LEVEL],
  }).$extends({
    name: 'server-timing',
    query: {
      $allModels: {
        async $allOperations({ query, args, model, operation }) {
          const start = performance.now();

          const result = await query(args);

          const duration = performance.now() - start;

          const store = timingStore.getStore();

          if (store) {
            store.prisma.push({
              model,
              operation,
              duration,
            });
          }

          return result;
        },
      },
    },
  });

// SAFETY: these globals are only written by this module, with these types
const globalForPrisma = globalThis as typeof globalThis & {
  prisma: ReturnType<typeof createPrisma> | undefined;
  serverTiming?: { key: string; duration: string }[];
};

export const db = globalForPrisma.prisma ?? createPrisma();

if (import.meta.env.DEV) globalForPrisma.prisma = db;
