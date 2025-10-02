import * as React from 'react';
import { useSpinDelay } from 'spin-delay';
import { cn } from '~/lib/utils';
import { Button, type ButtonProps } from '~/components/ui/button';
import { Icon } from '~/components/ui/icon';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '~/components/ui/tooltip';

export const StatusButton = React.forwardRef<
  HTMLButtonElement,
  ButtonProps & {
    status: 'pending' | 'success' | 'error' | 'idle' | 'editing';
    message?: string | null;
    spinDelay?: Parameters<typeof useSpinDelay>[1];
  }
>(({ message, status, className, children, spinDelay, ...props }, ref) => {
  const delayedPending = useSpinDelay(status === 'pending', {
    delay: 200,
    minDuration: 300,
    ...spinDelay,
  });

  let content: React.ReactNode;
  switch (status) {
    case 'pending':
      content = (
        <div className="inline-flex h-6 w-6 items-center justify-center">
          <Icon name="update" className={delayedPending ? 'animate-spin' : ''} />
        </div>
      );
      break;
    case 'success':
      content = (
        <div className="inline-flex h-6 w-6 items-center justify-center">
          <Icon name="check" />
        </div>
      );
      break;
    case 'error':
      content = children;
      break;
    default:
      content = children;
      break;
  }

  const buttonContent =
    message && status !== 'error' ? (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger>{content}</TooltipTrigger>
          <TooltipContent>{message}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    ) : (
      content
    );

  return (
    <Button
      ref={ref}
      className={cn('flex items-center justify-center gap-4 text-base', className)}
      {...props}
    >
      {buttonContent}
    </Button>
  );
});
StatusButton.displayName = 'Button';
