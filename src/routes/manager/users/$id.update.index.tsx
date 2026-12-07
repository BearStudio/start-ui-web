import { createFileRoute } from '@tanstack/react-router';

import { PageUserUpdate } from '@/features/user/manager/page-user-update';

const RouteComponent = () => {
  const params = Route.useParams();

  return <PageUserUpdate params={params} />;
};

export const Route = createFileRoute('/manager/users/$id/update/')({
  component: RouteComponent,
});
