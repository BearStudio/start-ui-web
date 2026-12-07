import { cn } from '@/lib/tailwind/utils';

export const FormFieldContainer = (props: React.ComponentProps<'div'>) => (
  <div
    {...props}
    className={cn('flex flex-1 flex-col gap-1', props.className)}
  />
);
