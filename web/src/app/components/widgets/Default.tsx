import type { IDockviewPanelProps } from 'dockview';
import * as React from 'react';

const Default = (props: IDockviewPanelProps<{ title: string }>) => {
  return (
    <div className="flex h-full items-center justify-center text-center text-3xl text-general">
      {props.params.title}
    </div>
  );
};

export { Default };
