import { oauthProviderClient } from '@better-auth/oauth-provider/client';
import {
  adminClient,
  emailOTPClient,
  inferAdditionalFields,
} from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';

import { envClient } from '@/env/client';
import type { Auth } from '@/server/auth';

import { permissions } from './permissions';

export const authClient = createAuthClient({
  baseURL:
    typeof window === 'undefined'
      ? envClient.VITE_BASE_URL
      : window.location.origin,
  plugins: [
    inferAdditionalFields<Auth>(),
    adminClient({
      ...permissions,
    }),
    emailOTPClient(),
    // Resume OAuth authorization flows (MCP clients) after sign-in
    oauthProviderClient(),
  ],
});

export type AuthErrorCode = keyof typeof authClient.$ERROR_CODES;

/** Is the code a Better Auth error code, with its own translation? */
export const isAuthErrorCode = (code?: string): code is AuthErrorCode =>
  !!code && Object.hasOwn(authClient.$ERROR_CODES, code);
