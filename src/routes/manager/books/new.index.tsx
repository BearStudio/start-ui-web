import { createFileRoute } from '@tanstack/react-router';

import { PageBookNew } from '@/features/book/manager/page-book-new';

const RouteComponent = () => <PageBookNew />;

export const Route = createFileRoute('/manager/books/new/')({
  component: RouteComponent,
});
