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
import { Field } from '~/components/ui/forms';
import { Icon } from '~/components/ui/icon';
import { Separator } from '~/components/ui/separator';
import { assert } from '~/lib/assertions/utils';
import { AddAndUpdateSystemSchema } from '~/schemas/providers/systems';
import { createApiClient } from '~/services/api.server';
import { createSystem } from '~/services/rithmic/systems.server';
import type { Route } from './+types/add';

export const action = async ({ request }: Route.ActionArgs) => {
  const apiClient = await createApiClient(request);

  const formData = await request.formData();
  const submission = parseWithZod(formData, { schema: AddAndUpdateSystemSchema });

  assert(submission.status === 'success', 'Invalid data received');

  try {
    await createSystem(submission.value, apiClient);
    return dataWithSuccess({ result: submission.reply() }, 'Rithmic System created successfully!');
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
      'An unexpected error occurred during Rithmic System creation'
    );
  }
};

const AddRithmicSystem: React.FC<Route.ComponentProps> = () => {
  const navigate = useNavigate();

  const [open, setOpen] = React.useState(true);

  const onClose = () => {
    navigate('..');
  };

  const [form, fields] = useForm({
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
          <DialogTitle>Add System</DialogTitle>
          <DialogDescription hidden>Enter the details of the new system</DialogDescription>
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
            data-testid="add-rithmic-system-button"
          >
            <Icon name="add" />
            Add System
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddRithmicSystem;
