import {
  type DockviewDidDropEvent,
  DockviewReact,
  type DockviewReadyEvent,
  type IDockviewPanelHeaderProps,
  type IDockviewPanelProps,
  positionToDirection,
} from 'dockview';
import * as React from 'react';
import { LayoutSkeleton } from '~/components/dynamic-layout/LayoutSkeleton';
import { Chart } from '~/components/widgets/Chart';
import { Default } from '~/components/widgets/Default';
import { DepthOfMarket } from '~/components/widgets/depth-of-market/DepthOfMarket';
import { OrderEntryBook } from '~/components/widgets/order-entry-book/OrderEntryBook';
import { ChartTabHeader } from '~/components/widgets/tabs/ChartTabHeader';
import { DOMTabHeader } from '~/components/widgets/tabs/DOMTabHeader';
import { DefaultTabHeader } from '~/components/widgets/tabs/DefaultTabHeader';
import { OrderEntryBookTabHeader } from '~/components/widgets/tabs/OrderEntryBookTabHeader';
import { TimeAndSalesTabHeader } from '~/components/widgets/tabs/TimeAndSalesTabHeader';
import { TimeAndSales } from '~/components/widgets/time-and-sales/TimeAndSales';
import type { DOCKVIEW_COMPONENTS, DOCKVIEW_TAB_COMPONENTS } from '~/constants/widgets';
import { useLayouts } from '~/hooks/useLayouts';
import { WidgetButtonMetaDataSchema } from '~/schemas/widget';
import { useDockviewApi, useLayoutActions } from '~/stores/layoutStore';
import type { Route } from './+types/index';

import 'dockview/dist/styles/dockview.css';

// TODO: Add real meta tags
export const meta = (_: Route.MetaArgs) => {
  return [
    { title: 'New React Router App' },
    { name: 'description', content: 'Welcome to React Router!' },
  ];
};

export const loader = (_: Route.LoaderArgs) => {
  // TODO: Restrict access to this route once user authentication is implemented
  return {};
};

export const clientLoader = ({ serverLoader }: Route.ClientLoaderArgs) => {
  // TODO: Restrict access to this route once user authentication is implemented
  return serverLoader();
};
clientLoader.hydrate = true as const;

export const HydrateFallback: React.FC = () => {
  return <LayoutSkeleton />;
};

const components: Record<DOCKVIEW_COMPONENTS, (props: IDockviewPanelProps) => React.ReactNode> = {
  default: Default,
  chart: Chart,
  oeb: OrderEntryBook,
  ts: TimeAndSales,
  dom: DepthOfMarket,
};

const tabComponents: Record<
  DOCKVIEW_TAB_COMPONENTS,
  (props: IDockviewPanelHeaderProps) => React.ReactNode
> = {
  default: DefaultTabHeader,
  chart: ChartTabHeader,
  ts: TimeAndSalesTabHeader,
  oeb: OrderEntryBookTabHeader,
  dom: DOMTabHeader,
};

const Home: React.FC<Route.ComponentProps> = () => {
  const { layout } = useLayouts();
  const dockviewApi = useDockviewApi();
  const { setDockviewApi } = useLayoutActions();

  const prevLayoutRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    if (!dockviewApi) {
      return;
    }

    const currentSerializedLayout = JSON.stringify(layout.dockviewLayout);

    if (prevLayoutRef.current === currentSerializedLayout) {
      return;
    }

    prevLayoutRef.current = currentSerializedLayout;

    dockviewApi.clear();
    dockviewApi.fromJSON(layout.dockviewLayout);

    const disposable = dockviewApi.onUnhandledDragOverEvent((event) => {
      event.accept();
    });

    return () => {
      disposable.dispose();
    };
  }, [dockviewApi, layout.dockviewLayout]);

  const onReady = React.useCallback(
    (event: DockviewReadyEvent) => {
      setDockviewApi(event.api);
    },
    [setDockviewApi]
  );

  const onDidDrop = React.useCallback((event: DockviewDidDropEvent) => {
    if (event.nativeEvent.dataTransfer) {
      const rawData = event.nativeEvent.dataTransfer.getData('text/json');

      let widgetMetaData: unknown;
      try {
        widgetMetaData = JSON.parse(rawData);
      } catch {
        console.error('Invalid JSON dropped.');
        return;
      }

      const result = WidgetButtonMetaDataSchema.safeParse(widgetMetaData);
      if (!result.success) {
        console.error('Invalid widget metadata structure:', result.error);
        return;
      }

      const {
        id,
        component,
        tabComponent,
        params,
        minimumWidth,
        minimumHeight,
        initialHeight,
        initialWidth,
      } = result.data;

      const alreadyRendered = event.api.panels.some(
        (panel) => panel.params?.title === params.title
      );

      if (alreadyRendered) {
        return;
      }

      event.api.addPanel({
        id,
        component,
        tabComponent,
        params,
        minimumWidth,
        initialWidth,
        minimumHeight,
        initialHeight,
        position: {
          direction: positionToDirection(event.position),
          referenceGroup: event.group || undefined,
        },
      }).group.locked = true;
    }
  }, []);

  return (
    <DockviewReact
      components={components}
      tabComponents={tabComponents}
      onReady={onReady}
      singleTabMode="fullwidth"
      theme={{ className: 'bg-background', name: 'custom-theme', gap: 10 }}
      onDidDrop={onDidDrop}
    />
  );
};

export default Home;
