import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageError } from '@/components/errors/page-error';

import { GuardAuthenticated } from '@/features/auth/guard-authenticated';
import { Layout } from '@/layout/manager/layout';

const RouteComponent = () => (
  <GuardAuthenticated permissionApps={['manager']}>
    <Layout>
      <Outlet />
    </Layout>
  </GuardAuthenticated>
);

export const Route = createFileRoute('/manager')({
  component: RouteComponent,
  notFoundComponent: () => <PageError type="404" />,
  errorComponent: () => <PageError type="error-boundary" />,
});
