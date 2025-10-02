import { useInputControl } from '@conform-to/react';
import * as React from 'react';
import { Button } from '~/components/ui/button';
import { Combobox } from '~/components/ui/combobox';
import { ErrorList, type ListOfErrors, type SelectOption } from '~/components/ui/forms';
import { Icon } from '~/components/ui/icon';
import { Label } from '~/components/ui/label';
import { maskString } from '~/utils/utils';

interface AccountSelectorProps {
  fieldId?: string;
  name: string;
  form: string;
  defaultValue?: string;
  disabled?: boolean;
  errors?: ListOfErrors;
  options: SelectOption[];
  showAccounts: boolean;
  toggleAccountsVisibility: () => void;
}

const AccountSelector: React.FC<AccountSelectorProps> = ({
  fieldId,
  name,
  form,
  defaultValue,
  disabled,
  errors,
  options,
  showAccounts,
  toggleAccountsVisibility,
}) => {
  const fallbackId = React.useId();
  const id = fieldId ?? fallbackId;
  const errorId = errors?.length ? `${id}-error` : undefined;

  const input = useInputControl({
    name,
    formId: form,
    initialValue: defaultValue,
  });

  const formattedOptions = options.map((option) => ({
    value: option.value,
    label: showAccounts ? option.label : maskString(option.label),
    disabled: option.disabled,
  }));

  return (
    <div className="mix-w-px relative flex h-7 w-full items-center gap-1">
      <Label htmlFor={id} hidden>
        Account
      </Label>
      <Combobox
        id={id}
        triggerClassName="w-21 rounded-full h-5 px-1.5 py-0.5 text-xxs font-bold icon-sm"
        popoverClassName="**:text-xxs"
        size="sm"
        disabled={disabled}
        items={formattedOptions}
        value={input.value}
        multiple={false}
        onValueChange={input.change}
        placeholder="Select an Account"
        searchPlaceholder="Search account..."
      />
      <Button
        type="button"
        onClick={toggleAccountsVisibility}
        className="icon-base size-4 flex-0 p-0 text-general"
        variant="ghost"
        size="sm"
        tabIndex={-1}
        aria-label={showAccounts ? 'Hide accounts' : 'Show accounts'}
      >
        <Icon name={showAccounts ? 'visibility_off' : 'visibility'} />
      </Button>
      <div className="absolute top-full mt-1">
        {errorId ? <ErrorList id={errorId} errors={errors} /> : null}
      </div>
    </div>
  );
};

export { AccountSelector };
