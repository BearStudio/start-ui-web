import { describe, expect, it } from 'vitest';

import { MCP_RESOURCE } from '@/server/mcp/resource';

import { Route } from './mcp';

type RouteHandler = (ctx: { request: Request }) => Promise<Response>;

// SAFETY: the route declares a POST server handler
const postHandler = (
  Route.options.server as { handlers: { POST: RouteHandler } }
).handlers.POST;

describe('/api/mcp route', () => {
  it('should ask for the read and write scopes in the 401 challenge', async () => {
    const response = await postHandler({
      request: new Request(MCP_RESOURCE, {
        method: 'POST',
        headers: {
          accept: 'application/json, text/event-stream',
          'content-type': 'application/json',
        },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
      }),
    });

    expect(response.status).toBe(401);
    // MCP clients request the scopes of the challenge: without mcp:write,
    // they could never be granted write access
    expect(response.headers.get('www-authenticate')).toContain(
      'scope="mcp:read mcp:write"'
    );
  });
});
