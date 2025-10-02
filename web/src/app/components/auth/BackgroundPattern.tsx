import type * as React from 'react';
import { cn } from '~/lib/utils';

interface BackgroundPatternProps {
  className?: string;
  opacity?: number;
  imageUrl?: string;
  backgroundPosition?: string;
  backgroundRepeat?: string;
  backgroundSize?: string;
}

const BackgroundPattern: React.FC<BackgroundPatternProps> = ({
  className,
  opacity = 100,
  imageUrl = '/images/ArrowPoint - Favicon - Gradient 1.svg',
  backgroundPosition = 'center',
  backgroundRepeat = 'no-repeat',
  backgroundSize = 'cover',
}) => {
  return (
    <div
      className={cn('absolute inset-0', className)}
      style={{
        opacity: opacity / 100,
        backgroundImage: `url('${imageUrl}')`,
        backgroundPosition,
        backgroundRepeat,
        backgroundSize,
      }}
    />
  );
};

export default BackgroundPattern;
