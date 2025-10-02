import { useInputControl } from '@conform-to/react';
import * as React from 'react';
import { Button } from '~/components/ui/button';
import { ErrorList, type ListOfErrors } from '~/components/ui/forms';
import { Icon } from '~/components/ui/icon';
import { Input } from '~/components/ui/input';
import { Label } from '~/components/ui/label';

const TICK_SIZE = 0.25;

/**
 * Rounds a number to the nearest multiple of the predefined TICK_SIZE.
 *
 * @param val - The number to be rounded.
 * @returns The value rounded to the nearest tick size.
 */
const roundToTick = (val: number) => Math.round(val / TICK_SIZE) * TICK_SIZE;

interface PriceSelectorProps {
  labelProps: React.LabelHTMLAttributes<HTMLLabelElement>;
  inputProps: {
    id: string;
    name: string;
    form: string;
    defaultValue?: string;
  };
  errors?: ListOfErrors;
}

const PriceSelector: React.FC<PriceSelectorProps> = ({ labelProps, inputProps, errors }) => {
  const fallbackId = React.useId();
  const id = inputProps.id ?? fallbackId;
  const errorId = errors?.length ? `${id}-error` : undefined;

  const input = useInputControl({
    name: inputProps.name,
    formId: inputProps.form,
    initialValue: inputProps.defaultValue,
  });

  const [showChangeDisclaimer, setShowChangeDisclaimer] = React.useState(false);

  const handleChange = (
    e: React.FocusEvent<HTMLInputElement> | React.KeyboardEvent<HTMLInputElement>
  ) => {
    const raw = Number.parseFloat(e.currentTarget.value);
    if (!Number.isNaN(raw) || raw <= 0) {
      const adjusted = roundToTick(raw);
      setShowChangeDisclaimer(adjusted !== raw);
      input.change(adjusted.toString());
    } else {
      input.change(inputProps.defaultValue);
    }
  };

  const increment = () => {
    input.change(roundToTick(Number(input.value) + TICK_SIZE).toString());
    setShowChangeDisclaimer(false);
  };
  const decrement = () => {
    input.change(roundToTick(Number(input.value) - TICK_SIZE).toString());
    setShowChangeDisclaimer(false);
  };

  return (
    <div className="relative flex w-fit flex-col">
      <Label htmlFor={id} {...labelProps} hidden />
      <div className="relative">
        <Input
          id={id}
          name={inputProps.name}
          form={inputProps.form}
          aria-invalid={errorId ? true : undefined}
          aria-describedby={errorId}
          type="number"
          inputMode="decimal"
          step={TICK_SIZE}
          value={Number(input.value)}
          onChange={(event) => {
            input.change(event.target.value);
          }}
          onBlur={handleChange}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              handleChange(event);
            }
          }}
          className="h-7 w-full max-w-44 px-2 py-1 pr-6 text-xs [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <div className="absolute inset-y-0 right-2 flex h-full flex-col justify-center">
          <Button
            variant="ghost"
            type="button"
            className="icon-xxs size-2.5 p-0 font-bold text-general"
            onClick={increment}
          >
            <Icon name="add" />
          </Button>
          <Button
            variant="ghost"
            type="button"
            className="icon-xxs size-2.5 p-0 font-bold text-general"
            onClick={decrement}
          >
            <Icon name="remove" />
          </Button>
        </div>
      </div>
      <div className="-translate-x-1/2 absolute top-full left-1/2 mt-1">
        {errorId ? (
          <ErrorList id={errorId} errors={errors} />
        ) : (
          showChangeDisclaimer && (
            <p className="text-nowrap text-xxs">*The price was adjusted to the nearest tick</p>
          )
        )}
      </div>
    </div>
  );
};

export { PriceSelector };
