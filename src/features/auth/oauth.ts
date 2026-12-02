/**
 * Better Auth OAuth provider (used by MCP clients) redirects to the login and
 * consent pages with a signed authorization query (`sig` param).
 * The signature covers every param except `sig`, so keep only the signed ones
 * (listed in `ba_param`) as Better Auth's own client does: a param added to the
 * URL afterwards (`utm_*`, by a proxy…) would invalidate it.
 */
export const getSignedOAuthQuery = (search: string) => {
  const params = new URLSearchParams(search);
  if (!params.has('sig')) return undefined;

  const signedNames = new Set(params.getAll('ba_param'));
  const signedParams = new URLSearchParams();
  for (const [key, value] of params) {
    if (key === 'sig' || key === 'ba_param' || signedNames.has(key)) {
      signedParams.append(key, value);
    }
  }
  return signedParams.toString();
};

/**
 * The signed query expires `codeExpiresIn` after the redirect (10 minutes by
 * default). Better Auth then rejects every request carrying it with this error
 * (no `code` nor `message`), as it does for a tampered query: the flow must be
 * restarted from the client.
 */
export const isInvalidOAuthQueryError = (error: unknown) =>
  typeof error === 'object' &&
  error !== null &&
  'error' in error &&
  error.error === 'invalid_signature';

/** Is the user in the middle of an OAuth authorization flow? */
export const isOAuthFlowSearch = (search: Record<string, unknown>) =>
  'sig' in search || !!search.oauthQuery;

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

/**
 * Scopes the user may leave out on the consent page (unchecked by default):
 * MCP clients always request write access, the user chooses whether to grant
 * it or to keep the client read-only.
 */
export const OAUTH_OPTIONAL_SCOPES: readonly string[] = ['mcp:write'];

export const isOptionalOAuthScope = (scope: string) =>
  OAUTH_OPTIONAL_SCOPES.includes(scope);

/**
 * Scopes granted on consent: every requested scope except the optional ones
 * the user did not check. Better Auth rejects any scope that was not
 * originally requested.
 */
export const getGrantedOAuthScopes = (
  requestedScopes: readonly string[],
  checkedOptionalScopes: ReadonlySet<string>
) =>
  requestedScopes.filter(
    (scope) => !isOptionalOAuthScope(scope) || checkedOptionalScopes.has(scope)
  );
