import type { Meta } from '@storybook/tanstack-react';

import { LocalSwitcher } from '@/components/ui/local-switcher';

export default {
  title: 'Local Switcher',
} satisfies Meta<typeof LocalSwitcher>;

export const Default = () => <LocalSwitcher />;

export const IconOnly = () => <LocalSwitcher iconOnly />;
