import type { IDockviewPanelProps } from 'dockview';
import * as React from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { ChartErrorFallback } from '~/components/charts/ChartErrorFallback';
import { TVChartContainer } from '~/components/charts/TVChartContainer';
import { cn } from '~/lib/utils';
import { useSymbol } from '~/stores/symbolStore';

const Chart = (props: IDockviewPanelProps<{ title: string }>) => {
  const [isDragging, setIsDragging] = React.useState(false);
  const symbol = useSymbol();
  const currentSymbol = symbol?.rootSymbol;

  React.useEffect(() => {
    const handleDragStart = () => {
      setIsDragging(true);
    };
    const handleDragEnd = () => {
      setIsDragging(false);
    };
    document.addEventListener('dragstart', handleDragStart, true);
    document.addEventListener('dragend', handleDragEnd, true);
    document.addEventListener('drop', handleDragEnd, true);
    return () => {
      document.removeEventListener('dragstart', handleDragStart, true);
      document.removeEventListener('dragend', handleDragEnd, true);
      document.removeEventListener('drop', handleDragEnd, true);
    };
  }, []);

  // Update the Dockview panel title when the symbol changes
  React.useEffect(() => {
    if (props.api && currentSymbol && props.params.title !== currentSymbol) {
      props.api.setTitle(currentSymbol);
      // Also update the params.title so tabComponents get the new value
      props.api.updateParameters({ ...props.params, title: currentSymbol });
    }
  }, [currentSymbol, props.api, props.params]);

  return (
    <div className={cn('h-full w-full', isDragging && 'pointer-events-none')}>
      <ErrorBoundary
        FallbackComponent={ChartErrorFallback}
        onReset={(details) => {
          console.log('Chart error boundary is being reset. Details:', details);
        }}
      >
        <TVChartContainer />
      </ErrorBoundary>
    </div>
  );
};

export { Chart };
