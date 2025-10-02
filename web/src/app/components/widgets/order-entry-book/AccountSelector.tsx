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
}

const AccountSelector: React.FC<AccountSelectorProps> = ({
  fieldId,
  name,
  form,
  defaultValue,
  disabled,
  errors,
  options,
}) => {
  const fallbackId = React.useId();
  const id = fieldId ?? fallbackId;
  const errorId = errors?.length ? `${id}-error` : undefined;

  const input = useInputControl({
    name,
    formId: form,
    initialValue: defaultValue,
  });

  const [showAccounts, setShowAccounts] = React.useState(false);
  const toggleAccountsVisibility = () => setShowAccounts((prev) => !prev);

  const formattedOptions = options.map((option) => ({
    value: option.value,
    label: showAccounts ? option.label : maskString(option.label),
    disabled: option.disabled,
  }));

  return (
    <div className="relative flex w-full flex-col gap-1.5">
      <div className="flex w-fit items-center gap-2">
        <Label htmlFor={id} className="font-bold text-base">
          Account
        </Label>
        <Button
          type="button"
          onClick={toggleAccountsVisibility}
          className="icon-base size-4 p-0 text-general"
          variant="ghost"
          size="sm"
          tabIndex={-1}
          aria-label={showAccounts ? 'Hide accounts' : 'Show accounts'}
        >
          <Icon name={showAccounts ? 'visibility_off' : 'visibility'} />
        </Button>
      </div>
      <Combobox
        id={id}
        triggerClassName="w-full  max-w-96"
        size="sm"
        disabled={disabled}
        items={formattedOptions}
        value={input.value}
        multiple={false}
        onValueChange={input.change}
        placeholder="Select an Account"
        searchPlaceholder="Search account..."
      />
      <div className="absolute top-full mt-1">
        {errorId ? <ErrorList id={errorId} errors={errors} /> : null}
      </div>
    </div>
  );
};

export { AccountSelector };
