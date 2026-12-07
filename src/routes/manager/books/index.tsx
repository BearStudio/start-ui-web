import { createFileRoute, stripSearchParams } from '@tanstack/react-router';
import { z } from 'zod';

import { PageBooks } from '@/features/book/manager/page-books';

const RouteComponent = () => {
  const search = Route.useSearch();

  return <PageBooks search={search} />;
};

export const Route = createFileRoute('/manager/books/')({
  component: RouteComponent,
  validateSearch: z.object({
    searchTerm: z.string().prefault(''),
  }),
  search: {
    middlewares: [stripSearchParams({ searchTerm: '' })],
  },
});
