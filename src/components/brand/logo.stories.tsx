import type { Meta } from '@storybook/tanstack-react';

import { Logo } from '@/components/brand/logo';

export default {
  title: 'Brand/Logo',
} satisfies Meta<typeof Logo>;

export const Default = () => <Logo className="w-32" />;

export const Color = () => <Logo className="w-32 text-neutral-400" />;
