import { createFileRoute, redirect } from '@tanstack/react-router';

const RouteComponent = () => null;

export const Route = createFileRoute('/manager/')({
  component: RouteComponent,
  beforeLoad: () => {
    throw redirect({ to: '/manager/dashboard' });
  },
});
