import type * as React from 'react';

import { cn } from '~/lib/utils';

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'flex h-10 w-full min-w-0 rounded-md border border-grey-border bg-transparent px-3 py-1 text-sm shadow-elevation-0 outline-none ring-0 transition-[color,box-shadow] selection:bg-primary-dark selection:text-general-text placeholder:text-tooltip disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-grey/30 disabled:text-grey-dim',
        'hover:border-grey hover:border-solid',
        'focus-visible:border-primary',
        'aria-invalid:border-error-dim aria-invalid:bg-card aria-invalid:text-grey-dim',
        className
      )}
      {...props}
    />
  );
}

export { Input };
