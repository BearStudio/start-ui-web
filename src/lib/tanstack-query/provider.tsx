import { QueryClientProvider as Provider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import { queryClient } from './query-client';

export const QueryClientProvider = (props: { children?: ReactNode }) => (
  <Provider client={queryClient}>{props.children}</Provider>
);
