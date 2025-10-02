import * as React from 'react';
import { Button } from '~/components/ui/button';
import { Checkbox } from '~/components/ui/checkbox';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '~/components/ui/command';
import { Icon } from '~/components/ui/icon';
import { Label } from '~/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '~/components/ui/popover';
import { cn } from '~/lib/utils';

export interface ComboboxItem {
  value: string;
  label: string;
  disabled?: boolean;
}

interface ComboboxBaseProps {
  items: ComboboxItem[];
  placeholder?: string;
  searchPlaceholder?: string;
  notFoundText?: string;
  label?: string;
  id?: string;
  triggerClassName?: string;
  popoverClassName?: string;
  disabled?: boolean;
  size?: 'default' | 'sm';
}

interface ComboboxSingleProps extends ComboboxBaseProps {
  multiple?: false;
  value: string | undefined;
  onValueChange: (value: string | undefined) => void;
}

interface ComboboxMultipleProps extends ComboboxBaseProps {
  multiple: true;
  value: string[];
  onValueChange: (value: string[]) => void;
}

export type ComboboxProps = ComboboxSingleProps | ComboboxMultipleProps;

export function Combobox(props: ComboboxProps) {
  const {
    items,
    placeholder = 'Select...',
    searchPlaceholder = 'Search...',
    notFoundText = 'Not found.',
    label,
    id,
    triggerClassName,
    popoverClassName,
    disabled = false,
    size = 'default',
    multiple,
    value,
    onValueChange,
  } = props;

  const [open, setOpen] = React.useState(false);
  const [inputValue, setInputValue] = React.useState('');

  const handleSelect = (itemValue: string) => {
    if (multiple) {
      const currentValues = value as string[];
      const onChange = onValueChange as (v: string[]) => void;
      let newValues: string[];

      if (currentValues.includes(itemValue)) {
        newValues = currentValues.filter((v) => v !== itemValue);
      } else {
        newValues = [...currentValues, itemValue];
      }
      onChange(newValues);
    } else {
      const onChange = onValueChange as (v: string | undefined) => void;
      onChange(itemValue);
      setOpen(false);
    }

    if (!multiple) {
      setInputValue('');
    }
  };

  const renderTriggerDisplay = () => {
    if (multiple) {
      const selectedValues = value as string[];
      if (selectedValues.length === 0) {
        return placeholder;
      }
      return `${selectedValues.length} selected`;
    }
    const selectedValue = value as string | undefined;
    return items.find((item) => item.value === selectedValue)?.label || placeholder;
  };

  return (
    <div className="flex flex-col space-y-1.5">
      {label && <Label htmlFor={id}>{label}</Label>}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size={size}
            // biome-ignore lint/a11y/useSemanticElements: This button functions as a combobox
            role="combobox"
            aria-expanded={open}
            aria-controls={open ? `combobox-list-${id}` : undefined}
            className={cn(
              'h-10 w-full justify-between rounded-md border border-grey-border px-4 py-2 text-general text-sm hover:border-grey-border hover:text-general',
              // Placeholder styling (single)
              !multiple && !value && 'text-general/40',
              // Placeholder styling (multiple)
              multiple && Array.isArray(value) && value.length === 0 && 'text-general/40',
              size === 'sm' && 'h-6 rounded-sm px-2 py-1 text-xs',
              triggerClassName
            )}
            id={id}
            disabled={disabled}
          >
            <span className="truncate">{renderTriggerDisplay()}</span>
            <Icon name="expand_all" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className={cn(
            'w-[var(--radix-popover-trigger-width)] min-w-40 p-0',
            size === 'sm' && 'rounded-sm',
            popoverClassName
          )}
        >
          <Command shouldFilter={false}>
            <CommandInput
              className={cn('h-10 py-0.5', size === 'sm' && 'h-6 px-1.5 py-1 text-xs')}
              placeholder={searchPlaceholder}
              value={inputValue}
              onValueChange={setInputValue}
            />
            <CommandList id={`combobox-list-${id}`}>
              <CommandEmpty>{notFoundText}</CommandEmpty>
              <CommandGroup>
                {items
                  .filter((item) => item.label.toLowerCase().includes(inputValue.toLowerCase()))
                  .map((item) => {
                    const isSelected = multiple
                      ? (value as string[]).includes(item.value)
                      : (value as string | undefined) === item.value;

                    return (
                      <CommandItem
                        key={item.value}
                        value={item.value}
                        onSelect={() => handleSelect(item.value)}
                        disabled={item.disabled}
                        className={cn(
                          item.disabled && 'cursor-not-allowed opacity-50',
                          size === 'sm' && 'px-1.5 py-1'
                        )}
                      >
                        <Checkbox checked={isSelected} />
                        {item.label}
                      </CommandItem>
                    );
                  })}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
