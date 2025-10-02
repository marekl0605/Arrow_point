import type * as React from 'react';
import type { SelectOption } from '~/components/ui/forms';
import { Label } from '~/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';
import { cn } from '~/lib/utils';

interface PrefsSelectProps {
  id: string;
  label: string | React.ReactNode;
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  triggerClassName?: string;
}

const PrefsSelect: React.FC<PrefsSelectProps> = ({
  id,
  label,
  value,
  onValueChange,
  options,
  triggerClassName,
}) => {
  return (
    <div className="icon-base flex h-5 w-full items-center justify-between">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger
          id={id}
          size="sm"
          className={cn(
            'w-26 gap-0 rounded-full! px-2! font-bold text-center! *:data-[slot=select-value]:inline *:data-[slot=select-value]:truncate',
            triggerClassName
          )}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent size="sm">
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export { PrefsSelect };
