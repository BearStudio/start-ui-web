import { createFileRoute } from '@tanstack/react-router';

import { PageBookUpdate } from '@/features/book/manager/page-book-update';

const RouteComponent = () => {
  const params = Route.useParams();

  return <PageBookUpdate params={params} />;
};

export const Route = createFileRoute('/manager/books/$id/update/')({
  component: RouteComponent,
});
