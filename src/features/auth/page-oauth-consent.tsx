import { queryOptions, useMutation, useQuery } from '@tanstack/react-query';
import { AlertCircleIcon, CheckIcon } from 'lucide-react';
import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/toast';

import { authClient } from '@/features/auth/client';
import {
  isInvalidOAuthQueryError,
  OAUTH_SCOPES_I18N_KEYS,
} from '@/features/auth/oauth';
import { getOAuthConsent } from '@/features/auth/oauth-consent';
import { MCP_SCOPES } from '@/server/mcp/config';

const oauthConsentQueryOptions = (oauthQuery: string) =>
  queryOptions({
    queryKey: ['oauth-consent', oauthQuery],
    queryFn: () => getOAuthConsent({ data: { oauthQuery } }),
    retry: false,
    staleTime: Infinity,
  });

export default function PageOAuthConsent({
  oauthQuery,
}: {
  oauthQuery: string;
}) {
  const { t } = useTranslation(['auth']);

  const consent = useQuery(oauthConsentQueryOptions(oauthQuery));

  const [isWriteGranted, setIsWriteGranted] = useState(false);

  // MCP clients request write access on top of read access: the user chooses
  // whether to grant it or to keep the client read-only. A client requesting
  // write without read gets it like any other scope, or it would get nothing
  const scopes = consent.data?.isValid ? consent.data.scopes : [];
  const isWriteOptional =
    scopes.includes(MCP_SCOPES.write) && scopes.includes(MCP_SCOPES.read);
  const requiredScopes = isWriteOptional
    ? scopes.filter((scope) => scope !== MCP_SCOPES.write)
    : scopes;

  const getScopeLabel = (scope: string) =>
    scope in OAUTH_SCOPES_I18N_KEYS
      ? t(
          `auth:pageOAuthConsent.scopes.${OAUTH_SCOPES_I18N_KEYS[scope as keyof typeof OAUTH_SCOPES_I18N_KEYS]}`
        )
      : scope;

  const submit = useMutation({
    mutationFn: async (accept: boolean) => {
      // The signed query of the page is sent by the oauthProviderClient plugin
      // and the response redirects back to the client. Only the granted
      // scopes are sent (Better Auth rejects a scope that was not requested)
      const { error } = await authClient.oauth2.consent({
        accept,
        scope: accept
          ? (isWriteGranted ? scopes : requiredScopes).join(' ')
          : undefined,
      });
      if (error) throw new Error(error.message, { cause: error });
    },
    onError: (error) => {
      // Displayed as an invalid request below
      if (isInvalidOAuthQueryError(error.cause)) return;
      toast.error(t('auth:pageOAuthConsent.error'));
    },
  });

  if (consent.isPending) {
    return <Spinner full />;
  }

  if (
    consent.isError ||
    !consent.data.isValid ||
    // The signed query expired while the page was open
    isInvalidOAuthQueryError(submit.error?.cause)
  ) {
    return (
      <Alert variant="destructive">
        <AlertCircleIcon />
        <AlertTitle>{t('auth:pageOAuthConsent.invalid.title')}</AlertTitle>
        <AlertDescription>
          {t('auth:pageOAuthConsent.invalid.description')}
        </AlertDescription>
      </Alert>
    );
  }

  const { client, redirectHost } = consent.data;
  const isSubmitting = submit.isPending || submit.isSuccess;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <Avatar size="lg">
          {!!client.logoUrl && <AvatarImage src={client.logoUrl} alt="" />}
          <AvatarFallback variant="initials" name={client.name} />
        </Avatar>
        <h1 className="text-2xl font-bold">
          {t('auth:pageOAuthConsent.title', { client: client.name })}
        </h1>
        {!!client.host && client.host !== client.name && (
          <p className="text-sm wrap-break-word text-muted-foreground">
            <Trans
              t={t}
              i18nKey="auth:pageOAuthConsent.clientHost"
              values={{ host: client.host }}
              components={{ b: <strong className="text-foreground" /> }}
            />
          </p>
        )}
        <p className="text-sm text-balance text-muted-foreground">
          {t('auth:pageOAuthConsent.description', { client: client.name })}
        </p>
      </div>

      {requiredScopes.length > 0 && (
        <ul className="flex flex-col gap-2 text-sm">
          {requiredScopes.map((scope) => (
            <li key={scope} className="flex items-start gap-2">
              <CheckIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              {getScopeLabel(scope)}
            </li>
          ))}
        </ul>
      )}

      {isWriteOptional && (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted-foreground">
            {t('auth:pageOAuthConsent.optionalScopes', { client: client.name })}
          </p>
          <Checkbox
            checked={isWriteGranted}
            onCheckedChange={(checked) => setIsWriteGranted(checked === true)}
            disabled={isSubmitting}
          >
            {getScopeLabel(MCP_SCOPES.write)}
          </Checkbox>
        </div>
      )}

      {!!redirectHost && (
        <p className="text-xs text-balance wrap-break-word text-muted-foreground">
          <Trans
            t={t}
            i18nKey="auth:pageOAuthConsent.redirectHint"
            values={{ host: redirectHost }}
            components={{ b: <strong /> }}
          />
        </p>
      )}

      <div className="grid grid-cols-2 gap-4">
        <Button
          variant="secondary"
          size="lg"
          className="w-full"
          disabled={isSubmitting}
          loading={isSubmitting && submit.variables === false}
          onClick={() => submit.mutate(false)}
        >
          {t('auth:pageOAuthConsent.deny')}
        </Button>
        <Button
          size="lg"
          disabled={isSubmitting}
          className="w-full"
          loading={isSubmitting && submit.variables === true}
          onClick={() => submit.mutate(true)}
        >
          {t('auth:pageOAuthConsent.allow')}
        </Button>
      </div>
    </div>
  );
}
