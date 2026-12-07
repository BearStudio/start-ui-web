import { useRouter, useSearch } from '@tanstack/react-router';
import { useEffect } from 'react';

import { checkRolePermission } from '@/features/auth/check-role-permission';
import { isOAuthFlowSearch } from '@/features/auth/oauth';
import { useSession } from '@/features/auth/use-session';

export const useRedirectAfterLogin = () => {
  const search = useSearch({ strict: false });
  const router = useRouter();
  const session = useSession();
  const searchRedirect = search.redirect;
  // During an OAuth authorization flow (MCP clients), Better Auth redirects
  const isOAuthFlow = isOAuthFlowSearch(search);

  useEffect(() => {
    const exec = () => {
      if (session.isPending || !session.data || isOAuthFlow) {
        return;
      }

      if (searchRedirect) {
        const redirectUrl = new URL(searchRedirect);
        router.navigate({
          replace: true,
          to: redirectUrl.pathname,
          search: Object.fromEntries(redirectUrl.searchParams),
        });

        return;
      }

      const userRole = session.data?.user.role;

      if (!userRole) {
        router.navigate({
          replace: true,
          to: '/',
        });

        return;
      }

      if (
        checkRolePermission(userRole, {
          apps: ['manager'],
        })
      ) {
        router.navigate({
          replace: true,
          to: '/manager',
        });

        return;
      }

      if (
        checkRolePermission(userRole, {
          apps: ['app'],
        })
      ) {
        router.navigate({
          replace: true,
          to: '/app',
        });

        return;
      }

      router.navigate({
        replace: true,
        to: '/',
      });
    };

    exec();
  }, [searchRedirect, isOAuthFlow, session.isPending, session.data, router]);
};
