import { createFileRoute } from '@tanstack/react-router';

import { PageUserNew } from '@/features/user/manager/page-user-new';

const RouteComponent = () => <PageUserNew />;

export const Route = createFileRoute('/manager/users/new/')({
  component: RouteComponent,
});
