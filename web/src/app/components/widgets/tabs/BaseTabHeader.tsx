import type * as React from 'react';
import { Button } from '~/components/ui/button';
import { Icon } from '~/components/ui/icon';

const BaseTabHeader: React.FC<{
  title: React.ReactNode;
  onClose: () => void;
  children?: React.ReactNode;
}> = ({ title, onClose, children }) => (
  <div className="group flex h-full w-full items-center justify-between bg-transparent px-3.5 pt-4">
    <span className="font-bold text-base">{title}</span>
    <div className="flex items-center gap-1">
      {children}
      <Button
        onClick={onClose}
        variant="ghost"
        size="sm"
        className="icon-2xl p-0 text-general opacity-0 transition-opacity hover:text-general group-hover:opacity-100"
      >
        <Icon name="close" />
      </Button>
    </div>
  </div>
);

export { BaseTabHeader };
