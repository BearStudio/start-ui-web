import { vi } from 'vitest';
import type { Mock } from 'vitest';

import type { PrismaClient } from '@/server/db/generated/client';

const hoisted = vi.hoisted(() => ({
  mockGetSession: vi.fn(),
  mockUserHasPermission: vi.fn(),
}));

export const { mockGetSession, mockUserHasPermission } = hoisted;

type ModelKeys = {
  [K in keyof PrismaClient]: PrismaClient[K] extends { findMany: unknown }
    ? K
    : never;
}[keyof PrismaClient];

type MockedModel<T> = { [K in keyof T]: Mock };

type MockedDb = { [K in ModelKeys]: MockedModel<PrismaClient[K]> };

// Auto-mock @/server/db: any model property returns a proxy where
// every method is a vi.fn(), so tests don't need to declare the shape.
const modelMocks = new Map<string, Map<string, Mock>>();

const getMethodMock = (model: string, method: string) => {
  const methods = modelMocks.get(model) ?? new Map<string, Mock>();
  modelMocks.set(model, methods);

  const methodMock = methods.get(method) ?? vi.fn();
  methods.set(method, methodMock);

  return methodMock;
};

// SAFETY: the proxy returns a vi.fn() for any method of any model, which is
// the shape of MockedDb
export const mockDb = new Proxy(
  {},
  {
    get: (_, model: string) =>
      new Proxy(
        {},
        { get: (__, method: string) => getMethodMock(model, method) }
      ),
  }
) as MockedDb;

export const mockUser = { id: 'user-1', name: 'Test User' };
export const mockSession = { id: 'session-1' };

export const setupAuthenticatedUser = () => {
  mockGetSession.mockResolvedValue({
    user: mockUser,
    session: mockSession,
  });
  mockUserHasPermission.mockResolvedValue({ success: true, error: false });
};
