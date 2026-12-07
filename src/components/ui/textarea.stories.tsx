import type { Meta } from '@storybook/tanstack-react';

import { Textarea } from '@/components/ui/textarea';

export default {
  title: 'Textarea',
} satisfies Meta<typeof Textarea>;

export const Default = () => <Textarea placeholder="Placeholder..." />;

export const Invalid = () => (
  <Textarea aria-invalid placeholder="Placeholder..." />
);

export const Disabled = () => (
  <Textarea disabled placeholder="Placeholder..." />
);

export const ReadOnly = () => (
  <Textarea readOnly placeholder="Placeholder..." />
);

export const Sizes = () => (
  <div className="flex flex-col gap-4">
    <Textarea size="sm" placeholder="Small" />
    <Textarea placeholder="Default" />
    <Textarea size="lg" placeholder="Large" />
  </div>
);

export const MinHeight = () => (
  <div className="flex flex-col gap-4">
    <Textarea placeholder="Placeholder..." className="[&>textarea]:min-h-0" />
    <Textarea placeholder="Placeholder..." className="[&>textarea]:min-h-24" />
  </div>
);

export const FixedHeight = () => (
  <div className="flex flex-col gap-4">
    <Textarea
      placeholder="Placeholder..."
      className="[&>textarea]:max-h-32 [&>textarea]:min-h-32"
    />
  </div>
);

export const MaxHeight = () => (
  <div className="flex flex-col gap-4">
    <Textarea placeholder="Placeholder..." className="[&>textarea]:max-h-24" />
    <Textarea placeholder="Placeholder..." className="[&>textarea]:max-h-64" />
  </div>
);
