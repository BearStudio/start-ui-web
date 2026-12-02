import {
  Client,
  InsufficientScopeError,
  StreamableHTTPClientTransport,
} from '@modelcontextprotocol/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { MCP_SCOPES } from '@/server/mcp/config';
import { MCP_RESOURCE } from '@/server/mcp/resource';
import { mockDb, mockUserHasPermission } from '@/server/routers/test-utils';

import { Route } from './mcp';

/**
 * Route-level tests: the access token goes through the real verification of
 * the /api/mcp route (signature, issuer, audience, scopes), unlike
 * src/server/mcp/server.unit.spec.ts which injects the verified scopes.
 */

const AUTH_BASE_URL = 'http://localhost:3000/api/auth';
const JWKS_URL = `${AUTH_BASE_URL}/jwks`;
const KEY_ID = 'mcp-route-test-key';

const now = new Date();

const mockUserFromDb = {
  id: 'user-1',
  name: 'Test User',
  email: 'user@example.com',
  emailVerified: true,
  image: null,
  createdAt: now,
  updatedAt: now,
  role: 'admin',
  banned: null,
  banReason: null,
  banExpires: null,
  onboardedAt: now,
};

// Signing key of the fake authorization server, its public part is served
// at the JWKS URL configured in the route
const keyPair = await crypto.subtle.generateKey(
  { name: 'ECDSA', namedCurve: 'P-256' },
  true,
  ['sign', 'verify']
);
const publicJwk = {
  ...(await crypto.subtle.exportKey('jwk', keyPair.publicKey)),
  kid: KEY_ID,
  alg: 'ES256',
  use: 'sig',
};

const base64Url = (value: string | ArrayBuffer) =>
  Buffer.from(
    typeof value === 'string' ? value : new Uint8Array(value)
  ).toString('base64url');

/** Signs an access token as Better Auth's OAuth provider issues it */
const signAccessToken = async (scopes: string[]) => {
  const iat = Math.floor(Date.now() / 1000);
  const header = base64Url(
    JSON.stringify({ alg: 'ES256', typ: 'at+jwt', kid: KEY_ID })
  );
  const payload = base64Url(
    JSON.stringify({
      iss: AUTH_BASE_URL,
      aud: MCP_RESOURCE,
      sub: 'user-1',
      azp: 'client-1',
      scope: scopes.join(' '),
      iat,
      exp: iat + 300,
    })
  );
  const signature = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    keyPair.privateKey,
    new TextEncoder().encode(`${header}.${payload}`)
  );
  return `${header}.${payload}.${base64Url(signature)}`;
};

type RouteHandler = (ctx: { request: Request }) => Promise<Response>;
const postHandler = (
  Route.options.server as { handlers: { POST: RouteHandler } }
).handlers.POST;

/** Sends requests straight to the route handler, as the server would */
const routeFetch = async (input: string | URL, init?: RequestInit) =>
  postHandler({ request: new Request(input, init) });

const clients: Client[] = [];

/** Connects an MCP client to the route with an access token */
const connect = async (scopes: string[]) => {
  const token = await signAccessToken(scopes);
  const transport = new StreamableHTTPClientTransport(new URL(MCP_RESOURCE), {
    authProvider: { token: async () => token },
    fetch: routeFetch,
  });
  const client = new Client({ name: 'test', version: '1.0.0' });
  clients.push(client);
  await client.connect(transport);
  return client;
};

const createBookArguments = {
  title: 'Dune',
  author: 'Frank Herbert',
  genreId: 'genre-1',
};

const getErrorCode = (result: Awaited<ReturnType<Client['callTool']>>) => {
  expect(result.isError).toBe(true);
  const [content] = result.content as Array<{ type: string; text: string }>;
  return JSON.parse(content!.text).code;
};

beforeEach(() => {
  const fetch = globalThis.fetch;
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = input instanceof Request ? input.url : input.toString();
      if (url === JWKS_URL) return Response.json({ keys: [publicJwk] });
      return fetch(input, init);
    })
  );
});

afterEach(async () => {
  await Promise.all(clients.splice(0).map((client) => client.close()));
});

describe('/api/mcp route', () => {
  it('should ask for the read and write scopes in the 401 challenge', async () => {
    const response = await routeFetch(MCP_RESOURCE, {
      method: 'POST',
      headers: {
        accept: 'application/json, text/event-stream',
        'content-type': 'application/json',
      },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
    });

    expect(response.status).toBe(401);
    // MCP clients request the scopes of the challenge: without mcp:write,
    // they could never be granted write access
    expect(response.headers.get('www-authenticate')).toContain(
      'scope="mcp:read mcp:write"'
    );
  });

  it('should refuse write tools to a read-only token', async () => {
    mockDb.user.findUnique.mockResolvedValue(mockUserFromDb);
    // Write access unchecked on the consent page
    const client = await connect([MCP_SCOPES.read]);

    const result = await client.callTool({
      name: 'book_create',
      arguments: createBookArguments,
    });

    expect(getErrorCode(result)).toBe('FORBIDDEN');
    expect(mockUserHasPermission).not.toHaveBeenCalled();
  });

  it('should allow write tools to a token with the write scope', async () => {
    mockDb.user.findUnique.mockResolvedValue(mockUserFromDb);
    // Stop right after the scope check, at the user permission check
    mockUserHasPermission.mockResolvedValue({ success: false, error: false });
    // Write access checked on the consent page
    const client = await connect([MCP_SCOPES.read, MCP_SCOPES.write]);

    const result = await client.callTool({
      name: 'book_create',
      arguments: createBookArguments,
    });

    expect(getErrorCode(result)).toBe('FORBIDDEN');
    expect(mockUserHasPermission).toHaveBeenCalledWith({
      headers: undefined,
      body: { userId: 'user-1', permissions: { book: ['create'] } },
    });
  });

  it('should accept a token with only the write scope', async () => {
    const client = await connect([MCP_SCOPES.write]);

    const { tools } = await client.listTools();

    expect(tools.length).toBeGreaterThan(0);
  });

  it('should reject a token without MCP scope', async () => {
    await expect(connect(['openid', 'offline_access'])).rejects.toBeInstanceOf(
      InsufficientScopeError
    );
  });
});
