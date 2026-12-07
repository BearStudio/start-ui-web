import { AsyncLocalStorage } from 'node:async_hooks';

interface PrismaTiming {
  model: string;
  operation: string;
  duration: number;
}

export const timingStore = new AsyncLocalStorage<{
  prisma: PrismaTiming[];
}>();
