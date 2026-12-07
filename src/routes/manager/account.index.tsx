import { createFileRoute } from '@tanstack/react-router';

import { PageAccount } from '@/features/account/manager/page-account';

const RouteComponent = () => <PageAccount />;

export const Route = createFileRoute('/manager/account/')({
  component: RouteComponent,
});
