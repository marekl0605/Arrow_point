import * as React from 'react';
import type { SelectOption } from '~/components/ui/forms';
import { Label } from '~/components/ui/label';
import { ToggleGroup, ToggleGroupItem } from '~/components/ui/toggle-group';
import { cn } from '~/lib/utils';

interface ToggleGroupSettingProps<T extends string = string> {
  id: string;
  label: string;
  value: T;
  onValueChange: (value: T) => void;
  options: SelectOption<T>[];
  toggleGroupClassName?: string;
  disabled?: boolean;
}

const ToggleGroupSetting = <T extends string>({
  id,
  label,
  value,
  onValueChange,
  options,
  toggleGroupClassName,
  disabled = false,
}: ToggleGroupSettingProps<T>) => {
  return (
    <div className="flex w-full flex-col gap-2">
      <Label id={`${id}-label`} htmlFor={id} className="font-bold text-sm">
        {label}
      </Label>

      <ToggleGroup
        id={id}
        aria-labelledby={`${id}-label`}
        type="single"
        variant="outline"
        size="sm"
        className={cn('flex flex-wrap justify-start gap-2', toggleGroupClassName)}
        value={value}
        onValueChange={onValueChange as (value: string) => void}
        disabled={disabled}
      >
        {options.map((option) => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            disabled={option.disabled || disabled}
            className="w-10 min-w-fit px-3 text-sm leading-none"
          >
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
};

export { ToggleGroupSetting };
