import * as React from 'react';
import { Link } from 'react-router';
import { getInputProps, useInputControl, type FieldMetadata } from '@conform-to/react';
import { PolicyDialog } from './PolicyDialog';
import { Checkbox } from '~/components/ui/checkbox';
import { Label } from '~/components/ui/label';

type PolicyType = 'privacy' | 'cookies' | 'terms';

export function GatedCheckbox({
  field,
  label,
  linkText,
  type,
  isSubmitting,
  className = '',
}: {
  field: FieldMetadata<string>;
  label: React.ReactNode;
  linkText?: string;
  type: PolicyType;
  isSubmitting?: boolean;
  className?: string;
}) {
  const ctrl = useInputControl(field);
  const [open, setOpen] = React.useState(false);

  const checked = ctrl.value === 'on' || field.initialValue === 'on';

  const handleUIChange = (v: boolean | 'indeterminate') => {
    if (v === true) {
      setOpen(true);
    } else {
      ctrl.change(undefined);
    }
  };

  const accept = () => {
    ctrl.change('on');
    setOpen(false);
  };

  const cancel = () => setOpen(false);

  return (
    <>
      <input {...getInputProps(field, { type: 'checkbox' })} className="hidden" />

      <div className={`flex items-start space-x-3 ${className}`}>
        <Checkbox
          id={field.id}
          checked={checked}
          onCheckedChange={handleUIChange}
          disabled={isSubmitting}
          aria-describedby={field.descriptionId}
          className="mt-0.5"
        />
        <Label
          htmlFor={field.id}
          className="inline-flex cursor-pointer flex-wrap items-baseline text-base text-general"
        >
          <span>
            {label}{' '}
            <button
              type="button"
              className="cursor-pointer underline hover:text-white-hover"
              onClick={(e) => {
                e.stopPropagation();
                setOpen(true);
              }}
            >
              {linkText ?? 'Read'}
            </button>
            {!!field.errors?.length && (
              <span className="ml-2 text-error text-xs">{field.errors[0]}</span>
            )}
          </span>
        </Label>
      </div>

      <PolicyDialog type={type} open={open} onAccept={accept} onCancel={cancel} />
    </>
  );
}
