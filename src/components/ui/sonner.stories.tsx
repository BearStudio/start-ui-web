import type { Meta } from '@storybook/tanstack-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import type { Sonner } from '@/components/ui/sonner';

export default {
  title: 'Sonner',
  parameters: {
    docs: {
      description: {
        component:
          'Find everything about sonner in [Sonner docs](https://sonner.emilkowal.ski/toast)',
      },
    },
  },
} satisfies Meta<typeof Sonner>;

export const Default = () => (
  <Button
    onClick={() =>
      toast.success('Hey there, thanks for checking out Start UI! [web]')
    }
  >
    Show toast
  </Button>
);
