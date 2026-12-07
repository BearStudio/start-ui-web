import { createFileRoute, stripSearchParams } from '@tanstack/react-router';
import { z } from 'zod';

import { PageUsers } from '@/features/user/manager/page-users';

const RouteComponent = () => {
  const search = Route.useSearch();

  return <PageUsers search={search} />;
};

export const Route = createFileRoute('/manager/users/')({
  component: RouteComponent,
  validateSearch: z.object({
    searchTerm: z.string().prefault(''),
  }),
  search: {
    middlewares: [stripSearchParams({ searchTerm: '' })],
  },
});
