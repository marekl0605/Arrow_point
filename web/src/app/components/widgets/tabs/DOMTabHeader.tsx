import type { IDockviewPanelHeaderProps } from 'dockview';
import { DepthOfMarketSettings } from '~/components/widgets/depth-of-market/ DepthOfMarketSettings';
import { BaseTabHeader } from '~/components/widgets/tabs/BaseTabHeader';
import { useIsMicroTrade, useSymbol } from '~/stores/symbolStore';

const DOMTabHeader = (props: IDockviewPanelHeaderProps<{ title: string }>) => {
  const symbol = useSymbol();
  const isMicroTrade = useIsMicroTrade();

  return (
    <BaseTabHeader
      title={
        <>
          {props.params.title}{' '}
          {symbol && (
            <span className="font-normal">
              ({symbol.rootSymbol}
              {`${isMicroTrade ? ` X ${symbol.relatedMicroSymbol}` : ''}`})
            </span>
          )}{' '}
        </>
      }
      onClose={() => props.api.group.api.close()}
    >
      <DepthOfMarketSettings />
    </BaseTabHeader>
  );
};

export { DOMTabHeader };
