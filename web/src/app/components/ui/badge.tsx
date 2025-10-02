import { Slot } from '@radix-ui/react-slot';
import { type VariantProps, cva } from 'class-variance-authority';
import type * as React from 'react';

import { cn } from '~/lib/utils';

const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden whitespace-nowrap rounded-full px-2 py-0.5 text-xs transition-[color,box-shadow]',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-dark [a&]:hover:bg-primary/90',
        secondary: 'bg-secondary text-primary-dark [a&]:hover:bg-secondary/90',
        tertiary: 'bg-tertiary text-primary-dark [a&]:hover:bg-tertiary/90',
        destructive:
          'bg-negative text-general focus-visible:ring-negative/20 dark:bg-negative/60 [a&]:hover:bg-negative/90',
        warning: 'bg-warning text-primary-dark [a&]:hover:bg-warning/90',
        neutral: 'bg-inactive-2 text-general [a&]:hover:bg-inactive-2/90',
        outline:
          'border border-primary text-primary [a&]:hover:border-primary-hover [a&]:hover:text-primary-hover',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<'span'> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : 'span';

  return (
    <Comp data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
