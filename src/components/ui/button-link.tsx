import type { LinkProps } from '@tanstack/react-router';
import { Link } from '@tanstack/react-router';
import type { VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/tailwind/utils';

import { buttonVariants } from '@/components/ui/button';

function ButtonLink({
  className,
  children,
  variant,
  size,
  ...props
}: VariantProps<typeof buttonVariants> &
  Omit<ComponentProps<'a'>, 'disabled'> &
  LinkProps & { className?: string }) {
  return (
    <Link
      {...props}
      className={cn(buttonVariants({ variant, size, className }))}
    >
      <span className="flex min-w-0 flex-1 items-center justify-center">
        {children}
      </span>
    </Link>
  );
}

export { ButtonLink };
