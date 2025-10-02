import { getFormProps, getInputProps, useForm } from '@conform-to/react';
import { getZodConstraint, parseWithZod } from '@conform-to/zod';
import { isAxiosError } from 'axios';
import * as React from 'react';
import { Form, useNavigate } from 'react-router';
import { dataWithError, dataWithSuccess } from 'remix-toast';
import { Button } from '~/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '~/components/ui/dialog';
import { Field, SelectField } from '~/components/ui/forms';
import { Icon } from '~/components/ui/icon';
import { Separator } from '~/components/ui/separator';
import type { ROLES } from '~/constants/roles';
import { assert } from '~/lib/assertions/utils';
import { AddAdminSchema } from '~/schemas/user';
import { createApiClient } from '~/services/api.server';
import { createUser } from '~/services/users.server';
import type { RoleId } from '~/types/user';
import type { Route } from './+types/add';

const roleOptions: {
  [K in RoleId]: {
    value: `${K}`;
    label: (typeof ROLES)[K];
    disabled?: boolean;
  };
}[RoleId][] = [
  { value: '10', label: 'Super Admin' },
  { value: '20', label: 'Admin' },
  { value: '30', label: 'Compliance' },
  { value: '40', label: 'Support' },
];

export const action = async ({ request }: Route.ActionArgs) => {
  const apiClient = await createApiClient(request);

  const formData = await request.formData();
  const submission = parseWithZod(formData, { schema: AddAdminSchema });

  assert(submission.status === 'success', 'Invalid data received');

  try {
    await createUser(submission.value, apiClient);
    return dataWithSuccess({ result: submission.reply() }, 'Admin created successfully!');
  } catch (error) {
    if (isAxiosError(error)) {
      switch (error.status) {
        case 400: {
          return dataWithError({ result: submission.reply() }, error.response?.data.response.error);
        }
      }
    }
    return dataWithError(
      { result: submission.reply() },
      'An unexpected error occurred during admin creation'
    );
  }
};

const AddAdmin: React.FC<Route.ComponentProps> = () => {
  const navigate = useNavigate();

  const [open, setOpen] = React.useState(true);

  const onClose = () => {
    navigate('..');
  };

  const [form, fields] = useForm({
    constraint: getZodConstraint(AddAdminSchema),
    onValidate: ({ formData }) => parseWithZod(formData, { schema: AddAdminSchema }),
    onSubmit: () => {
      onClose();
    },
    shouldRevalidate: 'onInput',
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(open: boolean) => {
        setOpen(open);
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent
        onInteractOutside={(event) => {
          event.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle>Add User</DialogTitle>
          <DialogDescription hidden>Enter the details of the new user</DialogDescription>
        </DialogHeader>
        <Separator className="bg-grey-border/80" />
        <div className="p-5">
          <Form
            method="POST"
            navigate={false}
            className="flex flex-col gap-5"
            {...getFormProps(form)}
          >
            <Field
              labelProps={{ children: 'Username' }}
              inputProps={{
                ...getInputProps(fields.username, { type: 'text' }),
                placeholder: 'Type Username',
                className: 'border-solid border-grey-border/80',
                autoFocus: true,
              }}
              errors={fields.username.errors}
            />
            <div className="flex items-center gap-3">
              <Field
                labelProps={{ children: 'First Name' }}
                inputProps={{
                  ...getInputProps(fields.firstName, { type: 'text' }),
                  placeholder: 'Type First Name',
                  className: 'border-solid border-grey-border/80',
                }}
                errors={fields.firstName.errors}
              />
              <Field
                labelProps={{ children: 'Last Name' }}
                inputProps={{
                  ...getInputProps(fields.lastName, { type: 'text' }),
                  placeholder: 'Type Last Name',
                  className: 'border-solid border-grey-border/80',
                }}
                errors={fields.lastName.errors}
              />
            </div>
            <Field
              labelProps={{ children: 'Email' }}
              inputProps={{
                ...getInputProps(fields.email, { type: 'email' }),
                placeholder: 'Type Email',
                className: 'border-solid border-grey-border/80',
              }}
              errors={fields.email.errors}
            />
            <div className="flex items-center gap-3">
              <Field
                labelProps={{ children: 'Password' }}
                inputProps={{
                  ...getInputProps(fields.password, { type: 'password' }),
                  placeholder: 'Type Password',
                  className: 'border-solid border-grey-border/80',
                }}
                errors={fields.password.errors}
              />
              <Field
                labelProps={{ children: 'Confirm Password' }}
                inputProps={{
                  ...getInputProps(fields.passwordConfirmed, { type: 'password' }),
                  placeholder: 'Type Confirmation',
                  className: 'border-solid border-grey-border/80',
                }}
                errors={fields.passwordConfirmed.errors}
              />
            </div>
            <SelectField
              labelProps={{ children: 'Role' }}
              selectProps={{
                ...getInputProps(fields.roleId, { type: 'text' }),
                placeholder: 'Select Role',
              }}
              options={roleOptions}
              errors={fields.roleId.errors}
            />
          </Form>
        </div>
        <Separator className="bg-grey-border/80" />
        <DialogFooter>
          <Button variant="outline" size="sm" className="font-bold text-xs" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" className="font-bold text-xs" type="submit" form={form.id}>
            <Icon name="add" />
            Add User
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddAdmin;
