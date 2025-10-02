import { type FieldName, useInputControl } from '@conform-to/react';
import * as React from 'react';
import { Button } from '~/components/ui/button';
import { Command, CommandGroup, CommandItem, CommandList } from '~/components/ui/command';
import { ErrorList, type ListOfErrors } from '~/components/ui/forms';
import { Icon } from '~/components/ui/icon';
import { Label } from '~/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '~/components/ui/popover';
import { AddBracketDialog } from '~/components/widgets/order-entry-book/AddBracketDialog';
import { EditBracketDialog } from '~/components/widgets/order-entry-book/EditBracketDialog';
import { cn } from '~/lib/utils';
import { useBracketActions } from '~/hooks/useBrackets';

interface BracketSelectorProps {
  labelProps: React.LabelHTMLAttributes<HTMLLabelElement>;
  fieldSetProps: {
    'aria-invalid'?: boolean;
    'aria-describedby'?: string;
    id: string;
    name?: FieldName<{
      takeProfit: string;
      stopLoss: string;
    }>;
    form: string;
  };
  takeProfitProps: React.InputHTMLAttributes<HTMLInputElement>;
  stopLossProps: React.InputHTMLAttributes<HTMLInputElement>;
  errors?: ListOfErrors;
  disabled: boolean;
}

const BracketSelector: React.FC<BracketSelectorProps> = ({
  labelProps,
  fieldSetProps,
  takeProfitProps,
  stopLossProps,
  errors,
  disabled,
}) => {
  const [open, setOpen] = React.useState(false);

  const fallbackId = React.useId();
  const id = fieldSetProps.id ?? fallbackId;
  const errorId = errors?.length ? `${id}-error` : undefined;

  const takeProfitInput = useInputControl({
    name: takeProfitProps.name ?? '',
    formId: takeProfitProps.form ?? '',
    initialValue: takeProfitProps.defaultValue?.toString(),
  });

  const stopLossInput = useInputControl({
    name: stopLossProps.name ?? '',
    formId: stopLossProps.form ?? '',
    initialValue: stopLossProps.defaultValue?.toString(),
  });

  const { brackets, selectBracket, selectedBracket } = useBracketActions();

  const options = brackets.map((bracket) => ({
    value: bracket.id.toString(),
    label: bracket.name,
    data: bracket,
  }));

  React.useEffect(() => {
    if (selectedBracket) {
      takeProfitInput.change(selectedBracket?.takeProfit.toString());
      stopLossInput.change(selectedBracket?.stopLoss.toString());
    }
  }, [selectedBracket, takeProfitInput, stopLossInput]);

  const currentValue = selectedBracket?.id.toString();
  const selectedLabel = options.find((option) => option.value === currentValue)?.label;

  const handleSelect = (optionValue: string) => {
    const bracketId = Number(optionValue);
    selectBracket({ id: bracketId });
    setOpen(false);
  };

  return (
    <div className="relative flex w-fit flex-col gap-1.5">
      <Label htmlFor={id} {...labelProps} />
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            variant="outline"
            size="sm"
            // biome-ignore lint/a11y/useSemanticElements: This button functions as a combobox
            role="combobox"
            aria-expanded={open}
            aria-invalid={errorId ? true : undefined}
            aria-describedby={errorId}
            disabled={disabled}
            className={cn(
              'h-6 w-40 justify-between rounded-sm border border-grey-border px-2 py-1 text-general text-xs hover:border-grey-border hover:text-general',
              !selectedLabel && 'text-general/40'
            )}
          >
            {selectedBracket?.name ?? 'Select a bracket...'}
            <Icon name="expand_all" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-40 rounded-sm p-1" align="start">
          <Command className="gap-2">
            <CommandList className="max-h-80">
              <CommandGroup className="*:flex *:w-full *:flex-col *:gap-2">
                {options.map((option) => (
                  <CommandItem
                    key={option.value}
                    value={option.label}
                    onSelect={() => {
                      handleSelect(option.value);
                    }}
                    className="m-0 flex h-5.5 w-full cursor-pointer items-center justify-between gap-1.5 rounded-md p-1 pl-1.5 text-xs"
                  >
                    <span>{option.label}</span>
                    <div
                      className="size-4"
                      onClick={(event) => event.stopPropagation()}
                      onKeyDown={(event) => event.stopPropagation()}
                    >
                      <EditBracketDialog bracket={option.data} />
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
            <AddBracketDialog />
          </Command>
        </PopoverContent>
      </Popover>
      <div className="absolute top-full mt-1">
        {errorId ? <ErrorList id={errorId} errors={errors} /> : null}
      </div>
    </div>
  );
};

export { BracketSelector };
