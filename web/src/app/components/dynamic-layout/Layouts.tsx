import * as React from 'react';
import { LayoutsManager } from '~/components/dynamic-layout/LayoutsManager';
import { WidgetsManager } from '~/components/dynamic-layout/WidgetsManager';
import { Button } from '~/components/ui/button';
import { Icon } from '~/components/ui/icon';
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from '~/components/ui/popover';
import { Tooltip, TooltipContent, TooltipTrigger } from '~/components/ui/tooltip';
import type { WidgetButton } from '~/types/widget';

const Layouts: React.FC = () => {
  const [open, setOpen] = React.useState(false);

  const onDragStart = (event: React.DragEvent, meta: WidgetButton['meta']) => {
    event.dataTransfer.setData('text/json', JSON.stringify(meta));

    const target = event.currentTarget;
    const handleDragEnd = () => {
      setOpen(true);
      target.removeEventListener('dragend', handleDragEnd);
    };
    // Add 'dragend' listener to the target as the dragged button unmounts with the popover, making its local onDrop or onDragEnd unreliable.
    target.addEventListener('dragend', handleDragEnd);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Tooltip>
        <PopoverTrigger asChild>
          <TooltipTrigger asChild>
            <Button variant="ghost" className="icon-2xl h-10 w-11 p-0 text-general">
              <Icon name="dashboard" />
            </Button>
          </TooltipTrigger>
        </PopoverTrigger>
        <TooltipContent>Layouts</TooltipContent>
      </Tooltip>
      {/*Invisible anchor to place the popover correctly*/}
      <PopoverAnchor asChild>
        <div className="absolute top-full right-4" />
      </PopoverAnchor>
      <PopoverContent
        className="flex w-fit gap-3 rounded-none border-none bg-transparent p-0 shadow-none"
        align="end"
        sideOffset={0}
      >
        <LayoutsManager onClose={() => setOpen(false)} />
        <WidgetsManager onDragStart={onDragStart} />
      </PopoverContent>
    </Popover>
  );
};

export { Layouts };
