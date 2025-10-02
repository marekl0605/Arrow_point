import * as React from 'react';
import { Button } from '~/components/ui/button';
import { Card } from '~/components/ui/card';
import { Icon } from '~/components/ui/icon';
import { PopoverClose } from '~/components/ui/popover';
import { Separator } from '~/components/ui/separator';
import { WIDGET_IDS } from '~/constants/layouts';
import { DOCKVIEW_COMPONENTS, DOCKVIEW_TAB_COMPONENTS } from '~/constants/widgets';
import { cn } from '~/lib/utils';
import type { WidgetButton } from '~/types/widget';

const widgetButtons: WidgetButton[] = [
  {
    title: 'Chart',
    icon: 'bar_chart_4_bars',
    meta: {
      component: DOCKVIEW_COMPONENTS.CHART,
      tabComponent: DOCKVIEW_TAB_COMPONENTS.CHART,
      id: WIDGET_IDS.CHART,
      params: { title: 'CHART' },
    },
  },
  {
    title: 'Depth of Market',
    icon: 'browser_updated',
    meta: {
      component: DOCKVIEW_COMPONENTS.DOM,
      tabComponent: DOCKVIEW_TAB_COMPONENTS.DOM,
      id: WIDGET_IDS.DOM,
      params: { title: 'DEPTH OF MARKET' },
      minimumWidth: 399,
      initialWidth: 399,
    },
  },
  {
    title: 'Order Entry Book',
    icon: 'chrome_reader_mode',
    meta: {
      component: DOCKVIEW_COMPONENTS.OEB,
      tabComponent: DOCKVIEW_TAB_COMPONENTS.OEB,
      id: WIDGET_IDS.OEB,
      params: { title: 'ORDER ENTRY BOOK' },
      minimumWidth: 303,
      minimumHeight: 254,
      initialHeight: 513,
    },
  },
  {
    title: 'Time and Sales',
    icon: 'pace',
    meta: {
      component: DOCKVIEW_COMPONENTS.TS,
      tabComponent: DOCKVIEW_TAB_COMPONENTS.TS,
      id: WIDGET_IDS.TS,
      params: { title: 'TIME AND SALES' },
      minimumHeight: 248,
      minimumWidth: 280,
    },
  },
  {
    title: 'Grid Module',
    icon: 'background_grid_small',
    meta: {
      component: DOCKVIEW_COMPONENTS.DEFAULT,
      tabComponent: DOCKVIEW_TAB_COMPONENTS.DEFAULT,
      id: WIDGET_IDS.GM,
      params: { title: 'MARKET GRID' },
    },
  },
];

interface WidgetsManagerProps {
  onDragStart: (event: React.DragEvent, meta: WidgetButton['meta']) => void;
  className?: string;
}

const WidgetsManager: React.FC<WidgetsManagerProps> = ({ onDragStart, className }) => {
  return (
    <Card className={cn('relative w-56 items-center gap-2.5 p-5', className)}>
      <PopoverClose className="icon absolute top-2 right-1.5 cursor-pointer leading-none">
        <Icon name="close" />
      </PopoverClose>
      <div className="flex flex-col gap-1">
        <h3 className="font-bold">WIDGETS</h3>
        <p className="text-xs">Drag & Drop to Place in the Dashboard:</p>
      </div>
      <div className="flex flex-col gap-2.5">
        {widgetButtons.map((btn, index) => (
          <React.Fragment key={btn.title}>
            {index !== 0 && <Separator className="bg-primary/40" />}
            <Button
              variant="widget"
              size="widget"
              draggable
              onDragStart={(event) => onDragStart(event, btn.meta)}
            >
              <Icon name={btn.icon} />
              {btn.title}
            </Button>
          </React.Fragment>
        ))}
      </div>
    </Card>
  );
};

export { WidgetsManager };
