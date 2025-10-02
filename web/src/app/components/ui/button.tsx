import { Slot } from '@radix-ui/react-slot';
import { type VariantProps, cva } from 'class-variance-authority';
import type * as React from 'react';

import { cn } from '~/lib/utils';

const buttonVariants = cva(
  'icon-base inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-sm px-4 py-2 text-base outline-none transition-all disabled:pointer-events-none',
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-dark hover:bg-primary-hover disabled:bg-black-hover disabled:text-white/50',
        secondary:
          'bg-secondary text-secondary-dark hover:bg-secondary-hover disabled:bg-black-hover disabled:text-white/50',
        tertiary:
          'bg-tertiary text-tertiary-dark hover:bg-tertiary-hover disabled:bg-black-hover disabled:text-white/50',
        outline:
          'border border-primary bg-transparent text-primary hover:border-primary-hover hover:text-primary-hover disabled:border-black-hover disabled:text-black-hover',
        ghost:
          'bg-transparent text-primary hover:text-accent-foreground hover:text-primary-hover disabled:text-black-hover',
        widget:
          'icon-3xl flex-col gap-0 whitespace-normal rounded-2xl p-0 font-bold text-general text-xs hover:bg-primary hover:text-primary-dark',
      },
      size: {
        default: 'h-10',
        sm: 'h-7',
        widget: 'h-20 w-20',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : 'button';

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
