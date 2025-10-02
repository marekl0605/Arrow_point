import type { IDockviewPanelHeaderProps } from 'dockview';
import { BaseTabHeader } from '~/components/widgets/tabs/BaseTabHeader';
import { useSymbol } from '~/stores/symbolStore';

const OrderEntryBookTabHeader = (props: IDockviewPanelHeaderProps<{ title: string }>) => {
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
    />
  );
};

export { OrderEntryBookTabHeader };
