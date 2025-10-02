import type * as React from 'react';
import { useSubmit } from 'react-router';
import { AddLayoutButton } from '~/components/dynamic-layout/AddLayoutButton';
import { LayoutPreview } from '~/components/dynamic-layout/LayoutPreview';
import { Card } from '~/components/ui/card';
import { Icon } from '~/components/ui/icon';
import { PopoverClose } from '~/components/ui/popover';
import { RadioGroup } from '~/components/ui/radio-group';
import { Separator } from '~/components/ui/separator';
import { defaultLayouts } from '~/constants/layouts';
import { useLayoutActions, useLayouts } from '~/hooks/useLayouts';
import { cn } from '~/lib/utils';
import type { Layout } from '~/types/layout';

const MAX_LAYOUTS = 6;

interface LayoutsManagerProps {
  onClose: () => void;
  className?: string;
}

const LayoutsManager: React.FC<LayoutsManagerProps> = ({ onClose, className }) => {
  const {
    layout: { title: layoutTitle },
    userLayouts,
  } = useLayouts();
  const totalUserLayouts = userLayouts.length;
  const { selectLayout } = useLayoutActions();

  const onValueChange = (value: string) => {
    onClose();
    selectLayout({ title: value });
  };

  return (
    <RadioGroup value={layoutTitle} onValueChange={onValueChange}>
      <Card className={cn('relative h-fit w-fit items-center gap-7 p-5', className)}>
        <PopoverClose className="icon absolute top-2 right-1.5 cursor-pointer leading-none">
          <Icon name="close" />
        </PopoverClose>
        <div className="flex flex-col gap-5">
          <h3 className="font-bold">RECOMMENDED LAYOUTS</h3>
          <div className="flex gap-7">
            {defaultLayouts.map(({ id, dockviewLayout, title }: Layout) => (
              <LayoutPreview
                key={title}
                layoutData={dockviewLayout}
                title={title}
                id={id}
                value={layoutTitle}
                onValueChange={onValueChange}
                isDefault
              />
            ))}
          </div>
        </div>
        <Separator className="bg-primary/40" />
        <div className="flex w-full flex-col gap-5">
          <div className="flex w-full items-center justify-between">
            <h3 className="font-bold">USER'S LAYOUTS</h3>
            <span className="font-bold">{`${totalUserLayouts}/${MAX_LAYOUTS}`}</span>
          </div>
          <div className="grid grid-cols-2 gap-x-7 gap-y-5">
            {userLayouts.map(({ id, title, dockviewLayout }) => (
              <LayoutPreview
                key={id}
                layoutData={dockviewLayout}
                title={title}
                id={id}
                value={layoutTitle}
                onValueChange={onValueChange}
              />
            ))}
            {totalUserLayouts < MAX_LAYOUTS && <AddLayoutButton />}
          </div>
        </div>
      </Card>
    </RadioGroup>
  );
};

export { LayoutsManager };
