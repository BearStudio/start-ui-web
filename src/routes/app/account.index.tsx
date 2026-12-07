import { createFileRoute } from '@tanstack/react-router';

import { PageAccount } from '@/features/account/app/page-account';

const RouteComponent = () => <PageAccount />;

export const Route = createFileRoute('/app/account/')({
  component: RouteComponent,
});
