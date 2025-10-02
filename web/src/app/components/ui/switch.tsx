import * as SwitchPrimitive from '@radix-ui/react-switch';
import type * as React from 'react';

import { cn } from '~/lib/utils';

function Switch({
  className,
  size = 'md',
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & { size?: 'sm' | 'md' | 'lg' }) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        'group peer inline-flex h-5 w-9 shrink-0 items-center rounded-full border-2 border-transparent outline-none ring-0 transition-all disabled:cursor-not-allowed disabled:opacity-50 data-[size=lg]:h-6 data-[size=sm]:h-3.5 data-[size=lg]:w-11 data-[size=sm]:w-6 data-[state=checked]:bg-primary data-[state=unchecked]:bg-switch',
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          'pointer-events-none block size-4 rounded-full bg-white ring-0 transition-transform data-[state=checked]:translate-x-[calc(100%)] data-[state=unchecked]:translate-x-0 group-data-[size=lg]:size-5 group-data-[size=sm]:size-2.5'
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
