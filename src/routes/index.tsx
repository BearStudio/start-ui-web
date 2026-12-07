import { createFileRoute, redirect } from '@tanstack/react-router';

import { checkRolePermission } from '@/features/auth/check-role-permission';
import { initAuthSsr } from '@/features/auth/session';

const RouteComponent = () => null;

export const Route = createFileRoute('/')({
  component: RouteComponent,
  beforeLoad: async () => {
    const { authSession } = await initAuthSsr();

    if (!authSession?.session) {
      throw redirect({ to: '/login' });
    }

    if (
      checkRolePermission(authSession.user.role, {
        apps: ['manager'],
      })
    ) {
      throw redirect({ to: '/manager' });
    }

    throw redirect({ to: '/app' });
  },
});
