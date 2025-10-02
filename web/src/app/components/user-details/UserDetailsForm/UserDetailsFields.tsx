import type { FieldMetadata } from '@conform-to/react';
import { getInputProps, useInputControl } from '@conform-to/react';
import { format } from 'date-fns';
import { RoleBadge } from '~/components/tables/RoleBadge';
import { Field, SelectField } from '~/components/ui/forms';
import { Label } from '~/components/ui/label';
import { Switch } from '~/components/ui/switch';
import FormActions from '~/components/user-details/UserDetailsForm/FormActions';
import { cityOptions } from '~/constants/user-details';
import { FormStatusOptions } from '~/routes/admin+/$userId+/_route';
import type { User } from '~/types/user';

interface UserDetailsFieldsProps {
  fields: Record<string, FieldMetadata<unknown>>;
  formStatus: FormStatusOptions;
  formValid: boolean;
  isAdmin?: boolean;
  onInteraction?: () => void;
  onCancel: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onAdminApply?: () => void;
  userData: User;
}

const formatJoinedDate = (date: string) => {
  try {
    return format(new Date(date), 'd MMMM, yyyy');
  } catch {
    return 'N/A';
  }
};

export const UserDetailsFields: React.FC<UserDetailsFieldsProps> = ({
  fields,
  formStatus,
  formValid,
  isAdmin,
  onInteraction,
  onCancel,
  onAdminApply,
  userData,
}) => {
  const inputClassName = 'border-solid border-grey-border/80 w-full md:w-[300px] xl:w-[188px]';
  const fieldClassName = 'xl:flex-row justify-between w-full md:w-[300px]';
  const isActiveControl = useInputControl({
    name: fields.isActive.name,
    formId: (fields.isActive as { formId?: string }).formId || fields.isActive.id || '',
    initialValue: fields.isActive.value as 'Active' | 'Inactive',
  });

  return (
    <div className="grid h-fit w-full grid-cols-1 gap-5">
      <div className="flex w-full flex-col flex-wrap justify-between gap-4 py-2 md:flex-row">
        <div className="flex flex-col">
          <div className="flex h-fit w-full flex-col gap-5">
            <Field
              className={fieldClassName}
              labelProps={{ children: 'Username:', className: 'text-sm' }}
              inputProps={{
                ...getInputProps(fields.username, { type: 'text' }),
                placeholder: 'Type Username',
                className: inputClassName,
                disabled: true,
              }}
              errors={fields.username.errors}
            />
            <Field
              className={fieldClassName}
              labelProps={{ children: 'First Name:', className: 'text-sm' }}
              inputProps={{
                ...getInputProps(fields.firstName, { type: 'text' }),
                placeholder: 'Type First Name',
                className: inputClassName,
                onChange: () => {
                  onInteraction?.();
                },
                onFocus: () => {
                  onInteraction?.();
                },
              }}
              errors={fields.firstName.errors}
            />
            <Field
              className={fieldClassName}
              labelProps={{ children: 'Email:', className: 'text-sm' }}
              inputProps={{
                ...getInputProps(fields.email, { type: 'email' }),
                placeholder: 'Type Email',
                className: inputClassName,
                onChange: () => {
                  onInteraction?.();
                },
                onFocus: () => {
                  onInteraction?.();
                },
              }}
              errors={fields.email.errors}
            />
          </div>
        </div>
        <div className="flex flex-col">
          <div className={'flex h-fit w-full flex-col gap-5'}>
            <Field
              className={fieldClassName}
              labelProps={{ children: 'Password:', className: 'text-sm' }}
              inputProps={{
                ...getInputProps(fields.password, { type: 'password' }),
                placeholder: 'Type Password',
                className: inputClassName,
                onChange: () => {
                  onInteraction?.();
                },
                onFocus: () => {
                  onInteraction?.();
                },
              }}
              errors={fields.password.errors}
            />
            <Field
              className={fieldClassName}
              labelProps={{ children: 'Last Name:', className: 'text-sm' }}
              inputProps={{
                ...getInputProps(fields.lastName, { type: 'text' }),
                placeholder: 'Type Last Name',
                className: inputClassName,
                onChange: () => {
                  onInteraction?.();
                },
                onFocus: () => {
                  onInteraction?.();
                },
              }}
              errors={fields.lastName.errors}
            />
            <Field
              className={fieldClassName}
              labelProps={{ children: 'Phone:', className: 'text-sm' }}
              inputProps={{
                ...getInputProps(fields.phone, { type: 'text' }),
                placeholder: 'Type Phone',
                className: inputClassName,
                onChange: () => {
                  onInteraction?.();
                },
                onFocus: () => {
                  onInteraction?.();
                },
              }}
              errors={fields.phone.errors}
            />
          </div>
        </div>
        {!isAdmin && (
          <div className="flex flex-col">
            <div className={'flex h-fit w-full flex-col gap-5'}>
              <SelectField
                className={fieldClassName}
                labelProps={{ children: 'City:', className: 'text-sm' }}
                selectProps={{
                  ...getInputProps(fields.city, { type: 'text' }),
                  placeholder: 'Select City',
                  triggerClassName: `${inputClassName} h-10 text-sm leading-normal px-3 w-full md:w-[300px] xl:w-[188px]`,
                }}
                options={cityOptions}
                errors={fields.city.errors}
              />
              <Field
                className={fieldClassName}
                labelProps={{ children: 'Address:', className: 'text-sm' }}
                inputProps={{
                  ...getInputProps(fields.addressLine1, { type: 'text' }),
                  placeholder: 'Type Address',
                  className: inputClassName,
                  onChange: () => {
                    onInteraction?.();
                  },
                  onFocus: () => {
                    onInteraction?.();
                  },
                }}
                errors={fields.addressLine1.errors}
              />
              <Field
                className={fieldClassName}
                labelProps={{ children: 'Zip:', className: 'text-sm' }}
                inputProps={{
                  ...getInputProps(fields.postCode, { type: 'text' }),
                  placeholder: 'Type Postal Code',
                  className: inputClassName,
                  onChange: () => {
                    onInteraction?.();
                  },
                  onFocus: () => {
                    onInteraction?.();
                  },
                }}
                errors={fields.postCode.errors}
              />
            </div>
          </div>
        )}
        <div className="flex w-full flex-col 2xl:w-auto">
          <div className="flex h-fit w-full flex-col justify-between gap-5 md:flex-row 2xl:flex-col">
            <div className="flex min-h-[40px] w-full flex-col justify-center justify-items-center md:w-[300px]">
              <div className="flex w-full flex-row justify-between gap-x-4">
                <div className="flex flex-row justify-end gap-x-2">
                  <Label className="whitespace-nowrap text-base text-general-text">Role:</Label>
                  <RoleBadge roleId={userData.roleId} />
                </div>
                <div className="flex justify-between">
                  <Label
                    htmlFor={fields.isActive.id}
                    className="whitespace-nowrap text-base text-general-text"
                  >
                    Active:
                  </Label>
                  <Switch
                    id={fields.isActive.id}
                    checked={isActiveControl.value === 'Active'}
                    onCheckedChange={(checked) => {
                      isActiveControl.change(checked ? 'Active' : 'Inactive');
                      onInteraction?.();
                    }}
                    className="ml-2"
                    disabled={false}
                  />
                </div>
              </div>
            </div>
            {!isAdmin && (
              <Field
                className={`${fieldClassName} md:300px`}
                labelProps={{ children: 'Address 2:', className: 'text-sm' }}
                inputProps={{
                  ...getInputProps(fields.addressLine2, { type: 'text' }),
                  placeholder: 'Type Address 2',
                  className: inputClassName,
                  onChange: () => {
                    onInteraction?.();
                  },
                  onFocus: () => {
                    onInteraction?.();
                  },
                }}
                errors={fields.addressLine2.errors}
              />
            )}
            <div className="flex min-h-[40px] w-full flex-row items-center gap-4 align-middle md:w-[300px] lg:justify-end">
              <Label className="whitespace-nowrap text-base text-general-text">Joined:</Label>
              <span className="whitespace-nowrap font-bold text-foreground">
                {formatJoinedDate(userData.createdAt)}
              </span>
            </div>
          </div>
        </div>
      </div>
      {formStatus === FormStatusOptions.EDITING && (
        <FormActions
          formStatus={formStatus}
          formValid={formValid}
          isEditing={formStatus === FormStatusOptions.EDITING}
          isAdmin={isAdmin}
          onCancel={onCancel}
          onAdminApply={onAdminApply}
        />
      )}
    </div>
  );
};
