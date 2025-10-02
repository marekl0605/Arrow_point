import {
  type GroupPanelViewState,
  type GroupviewPanelState,
  type ISerializedNode,
  Orientation,
  type SerializedGridObject,
} from 'dockview';
import type * as React from 'react';
import { Skeleton } from '~/components/ui/skeleton';
import { defaultLayouts } from '~/constants/layouts';
import { cn } from '~/lib/utils';

interface SkeletonNodeProps {
  node: ISerializedNode | SerializedGridObject<GroupPanelViewState>;
  panelsInfo: Record<string, GroupviewPanelState>;
  currentOrientation: Orientation;
}

const SkeletonNode: React.FC<SkeletonNodeProps> = ({ node, panelsInfo, currentOrientation }) => {
  if (node.type === 'leaf') {
    return (
      <Skeleton
        className="flex shrink basis-0 items-center justify-center gap-2.5 overflow-hidden rounded-2xl border border-transparent bg-primary/10"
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
        className={cn('flex shrink basis-0 gap-2.5 overflow-hidden', flexDirectionClass)}
        style={{
          flexGrow: node.size,
        }}
      >
        {node.data.map((childNode, index) => (
          <SkeletonNode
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

interface LayoutSkeletonProps {
  className?: string;
}

const LayoutSkeleton: React.FC<LayoutSkeletonProps> = ({ className }) => {
  const layoutData = defaultLayouts[0].dockviewLayout;
  const { root } = layoutData.grid;

  const rootLayoutOrientation = layoutData.grid.orientation || 'HORIZONTAL';
  const rootContainerFlexDirection =
    rootLayoutOrientation === 'HORIZONTAL' ? 'flex-row' : 'flex-col';

  return (
    <div
      className={cn(
        'flex overflow-hidden rounded-2xl',
        rootContainerFlexDirection,
        'h-full w-full',
        className
      )}
    >
      <SkeletonNode
        node={root}
        panelsInfo={layoutData.panels || {}}
        currentOrientation={rootLayoutOrientation}
      />
    </div>
  );
};

export { LayoutSkeleton };
