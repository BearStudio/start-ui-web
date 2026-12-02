import { queryOptions, useMutation, useQuery } from '@tanstack/react-query';
import { AlertCircleIcon, CheckIcon } from 'lucide-react';
import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Spinner } from '@/components/ui/spinner';

import { authClient } from '@/features/auth/client';
import {
  getGrantedOAuthScopes,
  isInvalidOAuthQueryError,
  isOptionalOAuthScope,
  OAUTH_SCOPES_I18N_KEYS,
} from '@/features/auth/oauth';
import { getOAuthConsent } from '@/features/auth/oauth-consent';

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

  // Optional scopes (write access) are unchecked by default
  const [checkedOptionalScopes, setCheckedOptionalScopes] = useState<
    ReadonlySet<string>
  >(() => new Set());

  const toggleOptionalScope = (scope: string, checked: boolean) => {
    setCheckedOptionalScopes((prev) => {
      const next = new Set(prev);
      if (checked) next.add(scope);
      else next.delete(scope);
      return next;
    });
  };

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
      // scopes are sent: unchecked optional scopes are left out
      const { error } = await authClient.oauth2.consent({
        accept,
        scope:
          accept && consent.data?.isValid
            ? getGrantedOAuthScopes(
                consent.data.scopes,
                checkedOptionalScopes
              ).join(' ')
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

  const { client, redirectHost, scopes } = consent.data;
  const requiredScopes = scopes.filter((scope) => !isOptionalOAuthScope(scope));
  const optionalScopes = scopes.filter(isOptionalOAuthScope);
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

      {optionalScopes.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted-foreground">
            {t('auth:pageOAuthConsent.optionalScopes', { client: client.name })}
          </p>
          <ul className="flex flex-col gap-2">
            {optionalScopes.map((scope) => (
              <li key={scope}>
                <Checkbox
                  checked={checkedOptionalScopes.has(scope)}
                  onCheckedChange={(checked) =>
                    toggleOptionalScope(scope, checked)
                  }
                  disabled={isSubmitting}
                >
                  {getScopeLabel(scope)}
                </Checkbox>
              </li>
            ))}
          </ul>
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
