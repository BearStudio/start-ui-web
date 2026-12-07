import { OpenAPIHandler } from '@orpc/openapi/fetch';
import {
  CORSHandlerPlugin,
  ResponseHeadersHandlerPlugin,
} from '@orpc/server/plugins';
import { createFileRoute } from '@tanstack/react-router';

import { ERROR_STATUS_MAP } from '@/lib/orpc/errors';

import { corsAllowedOrigins } from '@/server/cors';
import { router } from '@/server/router';

const handler = new OpenAPIHandler(router, {
  errorStatusMap: ERROR_STATUS_MAP,
  plugins: [
    new CORSHandlerPlugin({ origin: corsAllowedOrigins }),
    new ResponseHeadersHandlerPlugin(),
  ],
});

const handle = async ({ request }: { request: Request }) => {
  const { response } = await handler.handle(request, {
    prefix: '/api/rest',
    // Provide initial context if needed
    context: {},
  });

  return response ?? new Response('Not Found', { status: 404 });
};

export const Route = createFileRoute('/api/rest/$')({
  server: {
    handlers: {
      GET: handle,
      POST: handle,
      PUT: handle,
      PATCH: handle,
      DELETE: handle,
      // CORS preflight
      OPTIONS: handle,
    },
  },
});
