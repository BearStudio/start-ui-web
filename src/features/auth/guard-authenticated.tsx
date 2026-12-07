import { useRouter } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { useEffect } from 'react';

import { PageError } from '@/components/errors/page-error';
import { Spinner } from '@/components/ui/spinner';

import { checkRolePermission } from '@/features/auth/check-role-permission';
import { PageOnboarding } from '@/features/auth/page-onboarding';
import type { Permission } from '@/features/auth/permissions';
import { useSession } from '@/features/auth/use-session';

export const GuardAuthenticated = ({
  children,
  permissionApps,
}: {
  children?: ReactNode;
  permissionApps?: Permission['apps'];
}) => {
  const session = useSession();
  const router = useRouter();

  useEffect(() => {
    if (
      session.isPending ||
      (session.error && session.error.status > 0) ||
      session.data?.user
    )
      return;

    router.navigate({
      to: '/login',
      replace: true,
      search: {
        redirect: location.href,
      },
    });
  }, [router, session.isPending, session.data?.user, session.error]);

  if (session.isPending) {
    return <Spinner full />;
  }

  if (session.error && session.error.status > 0) {
    return <PageError type="unknown-auth-error" />;
  }

  if (!session.data?.user) {
    return null;
  }

  if (!session.data.user.onboardedAt) {
    return <PageOnboarding />;
  }

  if (
    permissionApps &&
    !checkRolePermission(session.data.user.role, {
      apps: permissionApps,
    })
  ) {
    return <PageError type="403" />;
  }

  return children;
};
