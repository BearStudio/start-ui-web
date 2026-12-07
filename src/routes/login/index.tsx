import { createFileRoute } from '@tanstack/react-router';

import { PageError } from '@/components/errors/page-error';

import PageLogin from '@/features/auth/page-login';

const RouteComponent = () => {
  const search = Route.useSearch();

  return <PageLogin search={search} />;
};

export const Route = createFileRoute('/login/')({
  component: RouteComponent,
  errorComponent: () => <PageError type="error-boundary" />,
});
