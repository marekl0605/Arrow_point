import type * as React from 'react';
import { cn } from '~/lib/utils';

interface IconProps {
  name: string;
  weight?: '100' | '200' | '300' | '400' | '500' | '600' | '700';
  grade?: '-25' | '0' | '200';
  opticalSize?: number;
  size?: number;
  className?: string;
}

const Icon: React.FC<IconProps> = ({
  name,
  weight = '400',
  grade = '0',
  opticalSize = 48,
  size = 24,
  className,
}) => {
  return (
    <span
      className={cn('material-symbols-outlined', className)}
      style={{
        fontVariationSettings: `'FILL' 0, 'wght' ${weight}, 'GRAD' ${grade}, 'opsz' ${opticalSize}`,
        fontSize: `${size}px`,
      }}
    >
      {name}
    </span>
  );
};

export { Icon };
