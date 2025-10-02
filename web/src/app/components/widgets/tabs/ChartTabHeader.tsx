import type { IDockviewPanelHeaderProps } from 'dockview';
import { BaseTabHeader } from '~/components/widgets/tabs/BaseTabHeader';
import { useSymbol } from '~/stores/symbolStore';

const ChartTabHeader = (props: IDockviewPanelHeaderProps<{ title: string }>) => {
  const symbol = useSymbol();
  const currentSymbol = symbol?.rootSymbol;
  const title = currentSymbol ? currentSymbol : props.params.title;

  return <BaseTabHeader title={title} onClose={() => props.api.group.api.close()} />;
};

export { ChartTabHeader };
