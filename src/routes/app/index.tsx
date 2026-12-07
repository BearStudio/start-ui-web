import { createFileRoute } from '@tanstack/react-router';

import { PageHome } from '@/features/home/app/page-home';

const RouteComponent = () => <PageHome />;

export const Route = createFileRoute('/app/')({
  component: RouteComponent,
});
