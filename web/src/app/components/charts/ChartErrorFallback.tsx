import React from 'react';
import type { FallbackProps } from 'react-error-boundary';
import { Button } from '~/components/ui/button';
import { Icon } from '~/components/ui/icon';

export function ChartErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <div
      role="alert"
      className="flex h-full w-full flex-col items-center justify-center bg-destructive/10 p-4 text-destructive"
    >
      <Icon name={'warning'} weight="700" className={'pb-2 text-4xl'} opticalSize={48} size={32} />
      <h3 className="mb-2 font-bold text-xl">Chart Error</h3>
      <p className="text-center font-light text-lg">
        Oops! The chart could not be displayed at this moment.
      </p>
      {error?.message && (
        <p className="mb-3 max-w-full overflow-x-auto whitespace-pre-wrap rounded bg-destructive/20 p-2 text-left font-light text-sm">
          {error.message}
        </p>
      )}
      <Button
        onClick={resetErrorBoundary} // This function is provided by react-error-boundary
        variant={'ghost'}
        className={'font-bold'}
        size="sm"
      >
        <Icon name={'refresh'} weight="700" /> Reload chart
      </Button>
    </div>
  );
}
