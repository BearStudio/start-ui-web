import type { Meta } from '@storybook/tanstack-react';

import { PageError } from '@/components/errors/page-error';

export default {
  title: 'Errors/Page Error',
} satisfies Meta<typeof PageError>;

export const Error404 = () => <PageError type="404" />;

export const Error403 = () => <PageError type="403" />;

export const ErrorBoundary = () => <PageError type="error-boundary" />;

export const UnknownServerError = () => (
  <PageError type="unknown-server-error" />
);

export const UnknownAuthError = () => <PageError type="unknown-auth-error" />;

export const Unknown = () => <PageError type="unknown" />;

export const WithErrorCode = () => (
  <PageError type="unknown" errorCode="CP304" />
);

export const WithCustomMessage = () => (
  <PageError
    type="404"
    message="This book does not exist"
    errorCode="book404"
  />
);
