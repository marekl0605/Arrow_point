import { getFormProps, getInputProps, useForm } from '@conform-to/react';
import { getZodConstraint, parseWithZod } from '@conform-to/zod';
import { isAxiosError } from 'axios';
import * as React from 'react';
import { Form, useNavigate, useOutletContext } from 'react-router';
import { dataWithError, dataWithSuccess, redirectWithError } from 'remix-toast';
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
import { assert } from '~/lib/assertions/utils';
import type { loader as adminAccountsLoader } from '~/routes/admin+/execution-providers+/rithmic+/admins+/_route';
import { AddAndUpdateAdminAccountSchema } from '~/schemas/providers/admin-accounts';
import { createApiClient } from '~/services/api.server';
import { getAdminAccountById, updateAdminAccount } from '~/services/rithmic/admin-accounts.server';
import type { Route } from './+types/edit';

export const loader = async ({ request }: Route.LoaderArgs) => {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id || Number.isNaN(Number(id))) {
    return redirectWithError(
      '/admin/execution-providers/rithmic/admins',
      'Invalid Rithmic Admin Account received'
    );
  }

  const apiClient = await createApiClient(request);

  try {
    const adminAccount = await getAdminAccountById(Number(id), apiClient);
    return { adminAccount };
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) {
      return redirectWithError(
        '/admin/execution-providers/rithmic/admins',
        'Rithmic Admin Account not found'
      );
    }
    return redirectWithError(
      '/admin/execution-providers/rithmic/admins',
      'An unexpected error occurred during Rithmic Admin Account data loading'
    );
  }
};

export const action = async ({ request }: Route.ActionArgs) => {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id || Number.isNaN(Number(id))) {
    return redirectWithError(
      '/admin/execution-providers/rithmic/admins',
      'Invalid Rithmic Admin Account received'
    );
  }

  const apiClient = await createApiClient(request);

  const formData = await request.formData();
  const submission = parseWithZod(formData, { schema: AddAndUpdateAdminAccountSchema });

  assert(submission.status === 'success', 'Invalid data received');

  try {
    await updateAdminAccount(Number(id), submission.value, apiClient);
    return dataWithSuccess(
      { result: submission.reply() },
      'Rithmic Admin Account updated successfully!'
    );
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
      'An unexpected error occurred during Rithmic Admin Account update'
    );
  }
};

const EditRithmicAdminAccount: React.FC<Route.ComponentProps> = ({ loaderData }) => {
  const systemOptions =
    useOutletContext<Awaited<ReturnType<typeof adminAccountsLoader>>['systemOptions']>();
  const { adminAccount } = loaderData;

  const navigate = useNavigate();

  const [open, setOpen] = React.useState(true);

  const onClose = () => {
    navigate('..');
  };

  const [form, fields] = useForm({
    defaultValue: { ...adminAccount, systemId: adminAccount.systemId.toString() },
    constraint: getZodConstraint(AddAndUpdateAdminAccountSchema),
    onValidate: ({ formData }) =>
      parseWithZod(formData, { schema: AddAndUpdateAdminAccountSchema }),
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
          <DialogTitle>Edit Admin Account</DialogTitle>
          <DialogDescription hidden>
            Enter the updated details of the admin account
          </DialogDescription>
        </DialogHeader>
        <Separator className="bg-grey-border/80" />
        <div className="p-5">
          <Form
            method="PUT"
            navigate={false}
            className="flex flex-col gap-5"
            {...getFormProps(form)}
          >
            <SelectField
              labelProps={{ children: 'System Name' }}
              selectProps={{
                ...getInputProps(fields.systemId, { type: 'text' }),
                placeholder: 'Select System Name',
              }}
              options={systemOptions}
              errors={fields.systemId.errors}
            />
            <Field
              labelProps={{ children: 'FCM ID' }}
              inputProps={{
                ...getInputProps(fields.fcmId, { type: 'text' }),
                placeholder: 'Type FCM ID',
                className: 'border-solid border-grey-border/80',
              }}
              errors={fields.fcmId.errors}
            />
            <Field
              labelProps={{ children: 'IB ID' }}
              inputProps={{
                ...getInputProps(fields.ibId, { type: 'text' }),
                placeholder: 'Type IB ID',
                className: 'border-solid border-grey-border/80',
              }}
              errors={fields.ibId.errors}
            />
            <div className="flex items-center gap-3">
              <Field
                labelProps={{ children: 'User ID' }}
                inputProps={{
                  ...getInputProps(fields.userId, { type: 'text' }),
                  placeholder: 'Type User ID',
                  className: 'border-solid border-grey-border/80',
                }}
                errors={fields.userId.errors}
              />
              <Field
                labelProps={{ children: 'Password' }}
                inputProps={{
                  ...getInputProps(fields.password, { type: 'password' }),
                  placeholder: 'Type Password',
                  className: 'border-solid border-grey-border/80',
                }}
                errors={fields.password.errors}
              />
            </div>
            <Field
              labelProps={{ children: 'Description (Optional)' }}
              inputProps={{
                ...getInputProps(fields.description, { type: 'text' }),
                placeholder: 'Enter Admin Account Description',
                className: 'border-solid border-grey-border/80',
              }}
              errors={fields.description.errors}
            />
          </Form>
        </div>
        <Separator className="bg-grey-border/80" />
        <DialogFooter>
          <Button variant="outline" size="sm" className="font-bold text-xs" onClick={onClose}>
            Cancel
          </Button>
          <Button
            size="sm"
            className="font-bold text-xs"
            type="submit"
            form={form.id}
            data-testid="edit-rithmic-admin-account-button"
          >
            <Icon name="check" />
            Confirm Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditRithmicAdminAccount;
