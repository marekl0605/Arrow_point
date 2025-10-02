import type { IDockviewPanelHeaderProps } from 'dockview';
import * as React from 'react';
import { BaseTabHeader } from '~/components/widgets/tabs/BaseTabHeader';
import { TimeAndSalesSettings } from '~/components/widgets/time-and-sales/TimeAndSalesSettings';
import { useSymbol } from '~/stores/symbolStore';

const TimeAndSalesTabHeader = (props: IDockviewPanelHeaderProps<{ title: string }>) => {
  const symbol = useSymbol();

  return (
    <BaseTabHeader
      title={
        <>
          {props.params.title}{' '}
          {symbol && <span className="font-normal">({symbol.rootSymbol})</span>}{' '}
        </>
      }
      onClose={() => props.api.group.api.close()}
    >
      <TimeAndSalesSettings />
    </BaseTabHeader>
  );
};

export { TimeAndSalesTabHeader };
