import {
  type GroupPanelViewState,
  type GroupviewPanelState,
  type ISerializedNode,
  Orientation,
  type SerializedDockview,
  type SerializedGridObject,
} from 'dockview';
import type * as React from 'react';
import { DeleteLayoutButton } from '~/components/dynamic-layout/DeleteLayoutButton';
import { UpdateLayoutButton } from '~/components/dynamic-layout/UpdateLayoutButton';
import { Button } from '~/components/ui/button';
import { Icon } from '~/components/ui/icon';
import { Label } from '~/components/ui/label';
import { RadioGroupItem } from '~/components/ui/radio-group';
import { cn } from '~/lib/utils';

interface PreviewNodeProps {
  node: ISerializedNode | SerializedGridObject<GroupPanelViewState>;
  panelsInfo: Record<string, GroupviewPanelState>;
  currentOrientation: Orientation;
}

const PreviewNode: React.FC<PreviewNodeProps> = ({ node, panelsInfo, currentOrientation }) => {
  if (node.type === 'leaf') {
    return (
      <div
        className="flex shrink basis-0 items-center justify-center gap-1 overflow-hidden rounded-md border border-primary/10 bg-dashboard"
        style={{
          flexGrow: node.size,
        }}
      />
    );
  }

  if (node.type === 'branch' && Array.isArray(node.data)) {
    const flexDirectionClass = currentOrientation === 'HORIZONTAL' ? 'flex-row' : 'flex-col';
    const nextBranchOrientation =
      currentOrientation === 'HORIZONTAL' ? Orientation.VERTICAL : Orientation.HORIZONTAL;

    return (
      <div
        className={cn('flex shrink basis-0 gap-1 overflow-hidden', flexDirectionClass)}
        style={{
          flexGrow: node.size,
        }}
      >
        {node.data.map((childNode, index) => (
          <PreviewNode
            key={childNode.type === 'leaf' ? childNode.data.id : `branch-${index}`}
            node={childNode}
            panelsInfo={panelsInfo}
            currentOrientation={nextBranchOrientation}
          />
        ))}
      </div>
    );
  }

  return null;
};

interface LayoutPreviewProps {
  layoutData: SerializedDockview;
  id: string;
  title: string;
  value: string;
  onValueChange: (value: string) => void;
  isDefault?: boolean;
  className?: string;
}

const LayoutPreview: React.FC<LayoutPreviewProps> = ({
  layoutData,
  id,
  title,
  value,
  onValueChange,
  isDefault = false,
  className,
}) => {
  if (!layoutData || !layoutData.grid || !layoutData.grid.root) {
    return (
      <div className={cn('border border-slate-300 p-2.5', className)}>
        There is no data to preview.
      </div>
    );
  }

  const { root } = layoutData.grid;

  const rootLayoutOrientation = layoutData.grid.orientation || 'HORIZONTAL';
  const rootContainerFlexDirection =
    rootLayoutOrientation === 'HORIZONTAL' ? 'flex-row' : 'flex-col';

  return (
    <div className="group flex h-fit w-fit flex-col gap-2.5">
      <Button
        variant="ghost"
        className="h-fit w-fit p-0 outline-primary outline-offset-0 hover:outline-offset-2 group-hover:outline-2 group-hover:outline-solid aria-selected:outline-2 aria-selected:outline-solid aria-selected:outline-offset-2"
        aria-selected={value === title}
        onClick={() => onValueChange(title)}
      >
        <div
          className={cn(
            'flex overflow-hidden rounded-md',
            rootContainerFlexDirection,
            'h-36 max-h-36 w-64 max-w-64',
            className
          )}
        >
          <PreviewNode
            node={root}
            panelsInfo={layoutData.panels || {}}
            currentOrientation={rootLayoutOrientation}
          />
        </div>
      </Button>
      {/*TODO: Add action buttons*/}
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <RadioGroupItem value={title} id={`label-${title}`} />
          <Label htmlFor={`label-${title}`} className="text-sm leading-none">
            {title}
          </Label>
        </div>
        {!isDefault && (
          <div className="flex items-center gap-1">
            <UpdateLayoutButton id={id} title={title} />
            <Button variant="ghost" className="icon-base size-4 p-0 text-general">
              <Icon name="edit_square" />
            </Button>
            <DeleteLayoutButton title={title} />
          </div>
        )}
      </div>
    </div>
  );
};

export { LayoutPreview };
