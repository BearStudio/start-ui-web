import { vi } from 'vitest';

const hoisted = vi.hoisted(() => ({
  mockGetSession: vi.fn(),
  mockUserHasPermission: vi.fn(),
}));

export const mockGetSession = hoisted.mockGetSession;
export const mockUserHasPermission = hoisted.mockUserHasPermission;

import type { Mock } from 'vitest';

import type { PrismaClient } from '@/server/db/generated/client';

type ModelKeys = {
  [K in keyof PrismaClient]: PrismaClient[K] extends { findMany: unknown }
    ? K
    : never;
}[keyof PrismaClient];

type MockedModel<T> = { [K in keyof T]: Mock };
type MockedDb = { [K in ModelKeys]: MockedModel<PrismaClient[K]> };

// Auto-mock @/server/db: any model property returns a proxy where
// every method is a vi.fn(), so tests don't need to declare the shape.
export const mockDb: MockedDb = new Proxy({} as ExplicitAny, {
  get(target: Record<string, Record<string, unknown>>, model: string) {
    if (!(model in target)) {
      target[model] = new Proxy({} as ExplicitAny, {
        get(methodTarget: Record<string, unknown>, method: string) {
          if (!(method in methodTarget)) {
            methodTarget[method] = vi.fn();
          }
          return methodTarget[method];
        },
      });
    }
    return target[model];
  },
});

export const mockUser = { id: 'user-1', name: 'Test User' };
export const mockSession = { id: 'session-1' };

export function setupAuthenticatedUser() {
  mockGetSession.mockResolvedValue({
    user: mockUser,
    session: mockSession,
  });
  mockUserHasPermission.mockResolvedValue({ success: true, error: false });
}

type SortOrder = 'asc' | 'desc';
type FindManyArgs = {
  take?: number;
  cursor?: { id: string };
  orderBy?: Array<Record<string, SortOrder>>;
};

const compareValues = (a: unknown, b: unknown) => {
  const left = a instanceof Date ? a.getTime() : (a as string | number);
  const right = b instanceof Date ? b.getTime() : (b as string | number);
  if (left < right) return -1;
  if (left > right) return 1;
  return 0;
};

/**
 * In-memory stand-in for `findMany` with cursor pagination. It applies
 * `orderBy`, `cursor` and `take` like Prisma does. Rows that tie on every
 * `orderBy` key come back in a different order on each call, the way Postgres
 * may return them, so a non-total ordering shows up as repeated or missing
 * rows across pages.
 */
export function fakeCursorFindMany<T extends { id: string }>(rows: T[]) {
  let callCount = 0;
  return async (args: FindManyArgs = {}) => {
    const tieOrder = callCount++ % 2 === 0 ? rows : rows.toReversed();
    const sorted = tieOrder.toSorted((a, b) => {
      for (const sort of args.orderBy ?? []) {
        const [field, order] = Object.entries(sort)[0] ?? [];
        if (!field) continue;
        const result = compareValues(a[field as keyof T], b[field as keyof T]);
        if (result !== 0) return order === 'desc' ? -result : result;
      }
      return 0;
    });
    const start = args.cursor
      ? sorted.findIndex((row) => row.id === args.cursor?.id)
      : 0;
    if (start === -1) return [];
    return sorted.slice(start, start + (args.take ?? sorted.length));
  };
}

/** Follows `nextCursor` until the last page and returns every item seen. */
export async function collectAllPages<T>(
  getPage: (
    cursor: string | undefined
  ) => Promise<{ items: T[]; nextCursor?: string }>
) {
  const items: T[] = [];
  let cursor: string | undefined = undefined;
  for (let page = 0; page < 100; page++) {
    const result = await getPage(cursor);
    items.push(...result.items);
    if (!result.nextCursor) return items;
    cursor = result.nextCursor;
  }
  throw new Error('Pagination did not finish within 100 pages');
}
