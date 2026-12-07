import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from '@tanstack/react-router';
import { ArrowLeftIcon } from 'lucide-react';
import type { SubmitHandler } from 'react-hook-form';
import { useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import {
  Form,
  FormField,
  FormFieldController,
  FormFieldHelper,
  FormFieldLabel,
} from '@/components/form';
import { Button } from '@/components/ui/button';
import { ButtonLink } from '@/components/ui/button-link';

import { authClient } from '@/features/auth/client';
import {
  AUTH_EMAIL_OTP_EXPIRATION_IN_MINUTES,
  AUTH_SIGNUP_ENABLED,
} from '@/features/auth/config';
import { useMascot } from '@/features/auth/mascot';
import { isInvalidOAuthQueryError } from '@/features/auth/oauth';
import type { FormFieldsLoginVerify } from '@/features/auth/schema';
import { zFormFieldsLoginVerify } from '@/features/auth/schema';
import { useSession } from '@/features/auth/use-session';
import { LoginEmailOtpHint } from '@/features/devtools/login-hint';

const I18N_KEY_PAGE_PREFIX = AUTH_SIGNUP_ENABLED
  ? ('auth:pageLoginVerifyWithSignUp' as const)
  : ('auth:pageLoginVerify' as const);

export default function PageLoginVerify({
  search,
}: {
  search: { redirect?: string; email: string; oauthQuery?: string };
}) {
  const { t } = useTranslation(['auth', 'common']);
  const router = useRouter();
  const session = useSession();

  const form = useForm({
    mode: 'onSubmit',
    resolver: zodResolver(zFormFieldsLoginVerify()),
    defaultValues: {
      otp: '',
    },
  });
  const { isValid, isSubmitted } = form.formState;
  useMascot({ isError: !isValid && isSubmitted });

  // With an OAuth query (MCP clients), back to the login page as a raw href:
  // the router would re-serialize its repeated `ba_param` keys
  const oauthLoginHref = search.oauthQuery
    ? `/login?${[
        search.oauthQuery,
        search.redirect && `redirect=${encodeURIComponent(search.redirect)}`,
      ]
        .filter(Boolean)
        .join('&')}`
    : undefined;

  const submitHandler: SubmitHandler<FormFieldsLoginVerify> = async ({
    otp,
  }) => {
    const { data, error } = await authClient.signIn.emailOtp({
      email: search.email,
      otp,
      // Continue the OAuth authorization flow (MCP clients) after sign-in
      ...(search.oauthQuery ? { oauth_query: search.oauthQuery } : {}),
    });

    // The OAuth flow expired: the OTP is not checked, retrying cannot succeed
    if (isInvalidOAuthQueryError(error)) {
      router.navigate({
        replace: true,
        to: '/login/error',
        search: { error: 'invalid_signature' },
      });
      return;
    }

    if (error) {
      toast.error(
        error.code
          ? t(
              `auth:errorCode.${error.code as unknown as keyof typeof authClient.$ERROR_CODES}`
            )
          : error.message || t('auth:errorCode.UNKNOWN_ERROR')
      );
      form.setError('otp', {
        message: t('auth:common.otp.invalid'),
      });
      return;
    }

    // OAuth flow: the auth client follows the returned redirect URL
    if (data && 'redirect' in data && data.redirect) return;

    // Refetch session to update guards and redirect
    session.refetch();
  };

  return (
    <Form
      {...form}
      onSubmit={submitHandler}
      className="flex flex-col gap-4 pb-12"
    >
      <div className="flex flex-col gap-1">
        {oauthLoginHref ? (
          <Button
            variant="link"
            render={<a href={oauthLoginHref} />}
            nativeButton={false}
          >
            <ArrowLeftIcon />
            {t('common:actions.back')}
          </Button>
        ) : (
          <ButtonLink
            variant="link"
            to="/login"
            search={{ redirect: search.redirect }}
          >
            <ArrowLeftIcon />
            {t('common:actions.back')}
          </ButtonLink>
        )}
        <h1 className="text-lg font-bold text-balance">
          {t(`${I18N_KEY_PAGE_PREFIX}.title`)}
        </h1>
        <p className="text-sm text-balance wrap-break-word text-muted-foreground">
          <Trans
            t={t}
            i18nKey={`${I18N_KEY_PAGE_PREFIX}.description`}
            values={{
              email: search.email,
            }}
            components={{
              b: <strong />,
            }}
          />
        </p>
      </div>
      <div className="grid gap-4">
        <FormField>
          <FormFieldLabel>{t('auth:common.otp.label')}</FormFieldLabel>
          <FormFieldController
            type="otp"
            control={form.control}
            name="otp"
            size="lg"
            maxLength={6}
            autoSubmit
            autoFocus
          />
          <FormFieldHelper className="text-xs">
            {t(`${I18N_KEY_PAGE_PREFIX}.expireHint`, {
              expiration: AUTH_EMAIL_OTP_EXPIRATION_IN_MINUTES,
            })}
          </FormFieldHelper>
        </FormField>
        <Button loading={form.formState.isSubmitting} type="submit" size="lg">
          {t(`${I18N_KEY_PAGE_PREFIX}.confirm`)}
        </Button>
        <LoginEmailOtpHint />
      </div>
    </Form>
  );
}
