import { getFormProps, getInputProps, useForm } from '@conform-to/react';
import { getZodConstraint, parseWithZod } from '@conform-to/zod';
import { isAxiosError } from 'axios';
import * as React from 'react';
import { Form, useNavigate } from 'react-router';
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
import { Field } from '~/components/ui/forms';
import { Icon } from '~/components/ui/icon';
import { Separator } from '~/components/ui/separator';
import { assert } from '~/lib/assertions/utils';
import { AddAndUpdateSystemSchema } from '~/schemas/providers/systems';
import { createApiClient } from '~/services/api.server';
import { getSystemById, updateSystem } from '~/services/rithmic/systems.server';
import type { Route } from './+types/edit';

export const loader = async ({ request }: Route.LoaderArgs) => {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id || Number.isNaN(Number(id))) {
    return redirectWithError(
      '/admin/execution-providers/rithmic/systems',
      'Invalid Rithmic System received'
    );
  }

  const apiClient = await createApiClient(request);

  try {
    const system = await getSystemById(Number(id), apiClient);
    return { system };
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) {
      return redirectWithError(
        '/admin/execution-providers/rithmic/systems',
        'Rithmic System not found'
      );
    }
    return redirectWithError(
      '/admin/execution-providers/rithmic/systems',
      'An unexpected error occurred during Rithmic System data loading'
    );
  }
};

export const action = async ({ request }: Route.ActionArgs) => {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id || Number.isNaN(Number(id))) {
    return redirectWithError(
      '/admin/execution-providers/rithmic/systems',
      'Invalid Rithmic System received'
    );
  }

  const apiClient = await createApiClient(request);

  const formData = await request.formData();
  const submission = parseWithZod(formData, { schema: AddAndUpdateSystemSchema });

  assert(submission.status === 'success', 'Invalid data received');

  try {
    await updateSystem(Number(id), submission.value, apiClient);
    return dataWithSuccess({ result: submission.reply() }, 'Rithmic System updated successfully!');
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
      'An unexpected error occurred during Rithmic System update'
    );
  }
};

const EditRithmicSystem: React.FC<Route.ComponentProps> = ({ loaderData }) => {
  const { system } = loaderData;

  const navigate = useNavigate();

  const [open, setOpen] = React.useState(true);

  const onClose = () => {
    navigate('..');
  };

  const [form, fields] = useForm({
    defaultValue: { ...system },
    constraint: getZodConstraint(AddAndUpdateSystemSchema),
    onValidate: ({ formData }) => parseWithZod(formData, { schema: AddAndUpdateSystemSchema }),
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
          <DialogTitle>Edit System</DialogTitle>
          <DialogDescription hidden>Enter the details of the new system</DialogDescription>
        </DialogHeader>
        <Separator className="bg-grey-border/80" />
        <div className="p-5">
          <Form
            method="PUT"
            navigate={false}
            className="flex flex-col gap-5"
            {...getFormProps(form)}
          >
            <Field
              labelProps={{ children: 'Name' }}
              inputProps={{
                ...getInputProps(fields.name, { type: 'text' }),
                placeholder: 'Type Name',
                className: 'border-solid border-grey-border/80',
                autoFocus: true,
              }}
              errors={fields.name.errors}
            />
            <Field
              labelProps={{ children: 'URI' }}
              inputProps={{
                ...getInputProps(fields.uri, { type: 'text' }),
                placeholder: 'Type URI',
                className: 'border-solid border-grey-border/80',
              }}
              errors={fields.uri.errors}
            />
            <Field
              labelProps={{ children: 'Description (Optional)' }}
              inputProps={{
                ...getInputProps(fields.description, { type: 'text' }),
                placeholder: 'Enter System Description',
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
            data-testid="edit-rithmic-system-button"
          >
            <Icon name="check" />
            Confirm Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditRithmicSystem;
