import { createFileRoute } from '@tanstack/react-router';

import { PageDashboard } from '@/features/dashboard/manager/page-dashboard';

const RouteComponent = () => <PageDashboard />;

export const Route = createFileRoute('/manager/dashboard/')({
  component: RouteComponent,
});
