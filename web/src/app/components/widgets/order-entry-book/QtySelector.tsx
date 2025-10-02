import { useInputControl } from '@conform-to/react';
import * as React from 'react';
import { Button } from '~/components/ui/button';
import { ErrorList, type ListOfErrors } from '~/components/ui/forms';
import { Input } from '~/components/ui/input';
import { Label } from '~/components/ui/label';
import { toggleVariants } from '~/components/ui/toggle';
import { cn } from '~/lib/utils';

const QTY_OPTIONS = [1, 3, 5, 10, 15];
const MIN_QTY = 1;
const MAX_QTY = 99;

const isValidUpdate = (newValue: number) => {
  const isAboveMin = newValue >= MIN_QTY;
  const isBelowMax = newValue <= MAX_QTY;

  const isValid = isAboveMin && isBelowMax;

  if (isValid) {
    return { isValid };
  }

  return {
    isValid: isValid,
    errorMessage: !isAboveMin
      ? 'Must be positive'
      : !isBelowMax
        ? 'Must be below 100'
        : 'Must be a valid number',
  };
};

interface QtySelectorProps {
  labelProps: React.LabelHTMLAttributes<HTMLLabelElement>;
  inputProps: {
    id: string;
    name: string;
    form: string;
    defaultValue?: string;
  };
  errors?: ListOfErrors;
  onInvalidUpdate?: (errorMessage: string) => void;
}

const QtySelector: React.FC<QtySelectorProps> = ({
  inputProps,
  labelProps,
  errors,
  onInvalidUpdate,
}) => {
  const fallbackId = React.useId();
  const id = inputProps.id ?? fallbackId;
  const errorId = errors?.length ? `${id}-error` : undefined;

  const input = useInputControl({
    name: inputProps.name,
    formId: inputProps.form,
    initialValue: inputProps.defaultValue,
  });

  const updateQuantity = (newValue: number) => {
    const { isValid, errorMessage } = isValidUpdate(newValue);

    if (!isValid && onInvalidUpdate) {
      onInvalidUpdate(errorMessage);
      return;
    }

    input.change(newValue.toString());
  };

  return (
    <div className="flex w-full items-end justify-between gap-1.5">
      <div className="flex items-center gap-0.5">
        {QTY_OPTIONS.map((option) => (
          <Button
            key={option}
            className={cn(
              toggleVariants({ variant: 'outline', size: 'sm' }),
              'size-7 rounded-sm text-general hover:bg-primary hover:text-primary-dark'
            )}
            onClick={() => input.change(option.toString())}
            data-state={option.toString() === input.value ? 'on' : 'off'}
          >
            {option}
          </Button>
        ))}
      </div>
      <div className="relative flex w-fit flex-0 flex-col gap-1.5">
        <Label htmlFor={id} {...labelProps} />
        <div className="flex flex-0 items-center justify-end gap-0.5">
          <Input
            id={inputProps.id}
            className={cn(
              'size-7 rounded-sm p-0 text-center font-bold text-general text-xs [appearance:textfield] focus:bg-toast focus:text-tooltip [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
              !QTY_OPTIONS.includes(Number(input.value)) && 'bg-primary text-primary-dark'
            )}
            form={inputProps.form}
            value={input.value}
            onChange={(event) => {
              input.change(event.target.value);
            }}
            onBlur={(event) => {
              updateQuantity(Number(event.target.value));
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                updateQuantity(Number(event.currentTarget.value));
              }
            }}
            name={inputProps.name}
            type="number"
          />
          <Button
            variant="outline"
            size="sm"
            className="size-7 border-grey-border px-1.5 py-0.5 font-bold text-general text-xs hover:border-primary hover:text-general"
            type="button"
            onClick={() => updateQuantity(Number(input.value) - 1)}
          >
            -
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="size-7 border-grey-border px-1.5 py-0.5 font-bold text-general text-xs hover:border-primary hover:text-general"
            type="button"
            onClick={() => updateQuantity(Number(input.value) + 1)}
          >
            +
          </Button>
        </div>
        <div className="absolute top-full mt-1">
          {errorId ? <ErrorList id={errorId} errors={errors} /> : null}
        </div>
      </div>
    </div>
  );
};

export { QtySelector };
