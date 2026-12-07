import { createFileRoute, Outlet } from '@tanstack/react-router';

import { PageError } from '@/components/errors/page-error';

import { GuardAuthenticated } from '@/features/auth/guard-authenticated';
import { Layout } from '@/layout/app/layout';

const RouteComponent = () => (
  <GuardAuthenticated permissionApps={['app']}>
    <Layout>
      <Outlet />
    </Layout>
  </GuardAuthenticated>
);

export const Route = createFileRoute('/app')({
  component: RouteComponent,
  notFoundComponent: () => <PageError type="404" />,
  errorComponent: () => <PageError type="error-boundary" />,
});
