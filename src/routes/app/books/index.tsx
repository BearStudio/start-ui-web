import { createFileRoute } from '@tanstack/react-router';

import { PageBooks } from '@/features/book/app/page-books';

const RouteComponent = () => <PageBooks />;

export const Route = createFileRoute('/app/books/')({
  component: RouteComponent,
});
