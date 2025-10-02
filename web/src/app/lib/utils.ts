import { type ClassValue, clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

type AdditionalClassGroupIds = 'icon';

// Extends tailwind-merge to support icon-* utility class
const twMerge = extendTailwindMerge<AdditionalClassGroupIds, never>({
  extend: {
    classGroups: {
      icon: [(className: string) => /^icon-/.test(className)],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
