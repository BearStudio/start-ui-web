import { z } from 'zod';

/**
 * Better Auth OAuth provider (used by MCP clients) redirects to the login and
 * consent pages with a signed authorization query (`sig` param).
 * The signature covers every param except `sig`, so keep only the signed ones
 * (listed in `ba_param`) as Better Auth's own client does: a param added to the
 * URL afterwards (`utm_*`, by a proxy…) would invalidate it.
 */
export const getSignedOAuthQuery = (search: string) => {
  const params = new URLSearchParams(search);

  if (!params.has('sig')) return;

  const signedNames = new Set(params.getAll('ba_param'));
  const signedParams = new URLSearchParams();

  for (const [key, value] of params) {
    if (key === 'sig' || key === 'ba_param' || signedNames.has(key)) {
      signedParams.append(key, value);
    }
  }

  return signedParams.toString();
};

const zInvalidOAuthQueryError = z.object({
  error: z.literal('invalid_signature'),
});

/**
 * The signed query expires `codeExpiresIn` after the redirect (10 minutes by
 * default). Better Auth then rejects every request carrying it with this error
 * (no `code` nor `message`), as it does for a tampered query: the flow must be
 * restarted from the client.
 */
export const isInvalidOAuthQueryError = (
  error: unknown
): error is z.infer<typeof zInvalidOAuthQueryError> =>
  zInvalidOAuthQueryError.safeParse(error).success;

/** Is the user in the middle of an OAuth authorization flow? */
const zOAuthFlowSearch = z.union([
  // The router parses numeric params as numbers
  z.object({ sig: z.union([z.string(), z.number()]) }),
  z.object({ oauthQuery: z.string().min(1) }),
]);

export const isOAuthFlowSearch = (
  search: unknown
): search is z.infer<typeof zOAuthFlowSearch> =>
  zOAuthFlowSearch.safeParse(search).success;

/**
 * Scopes requested by MCP clients, mapped to their translation key
 * (`auth:pageOAuthConsent.scopes.*`).
 */
export const OAUTH_SCOPES_I18N_KEYS = {
  openid: 'openid',
  profile: 'profile',
  email: 'email',
  offline_access: 'offlineAccess',
  'mcp:read': 'mcpRead',
  'mcp:write': 'mcpWrite',
} as const;

/** Is the scope one of the scopes with a translation? */
export const isKnownOAuthScope = (
  scope: string
): scope is keyof typeof OAUTH_SCOPES_I18N_KEYS =>
  Object.hasOwn(OAUTH_SCOPES_I18N_KEYS, scope);
