import type { IDockviewPanelHeaderProps } from 'dockview';
import { BaseTabHeader } from '~/components/widgets/tabs/BaseTabHeader';

const DefaultTabHeader = (props: IDockviewPanelHeaderProps<{ title: string }>) => {
  return <BaseTabHeader title={props.params.title} onClose={() => props.api.group.api.close()} />;
};

export { DefaultTabHeader };
