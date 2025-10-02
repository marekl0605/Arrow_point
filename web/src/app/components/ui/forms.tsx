import { useInputControl } from '@conform-to/react';
import type { VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { Button } from '~/components/ui/button';
import { Icon } from '~/components/ui/icon';
import { Input } from '~/components/ui/input';
import { Label } from '~/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';
import type { toggleVariants } from '~/components/ui/toggle';
import { ToggleGroup, ToggleGroupItem } from '~/components/ui/toggle-group';
import { cn } from '~/lib/utils';

type ListOfErrors = Array<string | null | undefined> | null | undefined;

interface ErrorListProps {
  id?: string;
  errors?: ListOfErrors;
}

const ErrorList: React.FC<ErrorListProps> = ({ id, errors }) => {
  const errorsToRender = errors?.filter(Boolean);
  if (!errorsToRender?.length) {
    return null;
  }
  return (
    <ul id={id} className="flex flex-col gap-1">
      {errorsToRender.map((e) => (
        <li key={e} className="text-error text-xs">
          {e}
        </li>
      ))}
    </ul>
  );
};

interface FieldProps {
  labelProps: React.LabelHTMLAttributes<HTMLLabelElement>;
  inputProps: React.InputHTMLAttributes<HTMLInputElement>;
  errors?: ListOfErrors;
  className?: string;
}

const Field: React.FC<FieldProps> = ({ labelProps, inputProps, errors, className }) => {
  const fallbackId = React.useId();
  const id = inputProps.id ?? fallbackId;
  const errorId = errors?.length ? `${id}-error` : undefined;

  const [showPassword, setShowPassword] = React.useState(false);
  const isPassword = inputProps.type === 'password';

  const togglePasswordVisibility = () => setShowPassword((prev) => !prev);

  return (
    <div className={cn('relative flex w-full flex-col gap-1.5', className)}>
      <Label htmlFor={id} {...labelProps} />
      <div className="relative">
        <Input
          id={id}
          aria-invalid={errorId ? true : undefined}
          aria-describedby={errorId}
          {...inputProps}
          type={isPassword && showPassword ? 'text' : inputProps.type}
          className={cn(isPassword && 'pr-10', inputProps.className)}
        />
        {isPassword && (
          <Button
            type="button"
            onClick={togglePasswordVisibility}
            className="icon-base absolute inset-y-0 right-2 h-full px-1 text-general"
            variant="ghost"
            size="sm"
            tabIndex={-1}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            <Icon name={showPassword ? 'visibility_off' : 'visibility'} />
          </Button>
        )}
      </div>
      <div className="absolute top-full mt-1">
        {errorId ? <ErrorList id={errorId} errors={errors} /> : null}
      </div>
    </div>
  );
};

interface SelectOption<TValue = string, TLabel = string> {
  value: TValue;
  label: TLabel;
  disabled?: boolean;
}

interface SelectFieldProps {
  labelProps: React.LabelHTMLAttributes<HTMLLabelElement>;
  selectProps: {
    name: string;
    form: string;
    id?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    disabled?: boolean;
    required?: boolean;
    placeholder?: string;
    triggerClassName?: string;
    contentClassName?: string;
    itemClassName?: string;
  };
  options: SelectOption[];
  errors?: ListOfErrors;
  className?: string;
}

const SelectField: React.FC<SelectFieldProps> = ({
  labelProps,
  selectProps,
  options,
  errors,
  className,
}) => {
  const fallbackId = React.useId();
  const id = selectProps.id ?? fallbackId;
  const errorId = errors?.length ? `${id}-error` : undefined;

  const input = useInputControl({
    name: selectProps.name,
    formId: selectProps.form,
    initialValue: selectProps.defaultValue ?? '',
  });

  return (
    <div className={cn('relative flex w-full flex-col gap-1.5', className)}>
      <Label htmlFor={id} {...labelProps} />
      <Select
        value={input.value}
        onValueChange={(value) => {
          input.change(value);
          selectProps.onValueChange?.(value);
        }}
        disabled={selectProps.disabled}
        required={selectProps.required}
      >
        <SelectTrigger
          id={id}
          className={cn('w-full', selectProps.triggerClassName)}
          aria-invalid={errorId ? true : undefined}
          aria-describedby={errorId}
          onBlur={() => input.blur()}
          onFocus={() => input.focus()}
        >
          <SelectValue placeholder={selectProps.placeholder} />
        </SelectTrigger>
        <SelectContent className={cn(selectProps.contentClassName)}>
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              disabled={option.disabled}
              className={cn(selectProps.itemClassName)}
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="absolute top-full mt-1">
        {errorId ? <ErrorList id={errorId} errors={errors} /> : null}
      </div>
    </div>
  );
};

interface ToggleGroupFieldProps {
  labelProps: React.LabelHTMLAttributes<HTMLLabelElement>;
  toggleGroupProps: {
    name: string;
    form: string;
    id?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    disabled?: boolean;
    className?: string;
  } & VariantProps<typeof toggleVariants>;
  options: SelectOption[];
  errors?: ListOfErrors;
  className?: string;
}

const ToggleGroupField: React.FC<ToggleGroupFieldProps> = ({
  labelProps,
  toggleGroupProps,
  options,
  errors,
  className,
}) => {
  const fallbackId = React.useId();
  const id = toggleGroupProps.id ?? fallbackId;
  const errorId = errors?.length ? `${id}-error` : undefined;

  const input = useInputControl({
    name: toggleGroupProps.name,
    formId: toggleGroupProps.form,
    initialValue: toggleGroupProps.defaultValue ?? options[0]?.value,
  });

  return (
    <div className={cn('relative flex w-full flex-col gap-1.5', className)}>
      <Label id={`label-${id}`} htmlFor={id} {...labelProps} />
      <ToggleGroup
        id={id}
        aria-labelledby={`label-${id}`}
        type="single"
        variant={toggleGroupProps.variant}
        size={toggleGroupProps.size}
        className={cn('justify-start', toggleGroupProps.className)}
        value={input.value}
        onValueChange={(value) => {
          if (value) {
            input.change(value);
            toggleGroupProps.onValueChange?.(value);
          }
        }}
        onBlur={() => input.blur()}
        disabled={toggleGroupProps.disabled}
        aria-invalid={errorId ? true : undefined}
        aria-describedby={errorId}
      >
        {options.map((option) => (
          <ToggleGroupItem key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div className="absolute top-full mt-1">
        {errorId ? <ErrorList id={errorId} errors={errors} /> : null}
      </div>
    </div>
  );
};

export { ErrorList, Field, SelectField, ToggleGroupField, type SelectOption, type ListOfErrors };
