import type * as React from 'react';
import { cn } from '~/lib/utils';

interface LogoProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  variant: 'black' | 'white' | 'gradient';
  orientation: 'horizontal' | 'vertical';
}

const Logo: React.FC<LogoProps> = ({ variant, orientation, className, ...props }) => {
  const src = `/images/logo-${variant}-${orientation}.svg`;
  return <img src={src} className={cn(className)} {...props} alt="Logo" />;
};

export { Logo };
