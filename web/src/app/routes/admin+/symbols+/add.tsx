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
import { AddAndUpdateSymbolSchema } from '~/schemas/symbol';
import { createApiClient } from '~/services/api.server';
import { createSymbol } from '~/services/symbols.server';
import type { Route } from './+types/add';

export const action = async ({ request }: Route.ActionArgs) => {
  const apiClient = await createApiClient(request);

  const formData = await request.formData();
  const submission = parseWithZod(formData, { schema: AddAndUpdateSymbolSchema });

  assert(submission.status === 'success', 'Invalid data received');

  try {
    await createSymbol(submission.value, apiClient);
    return dataWithSuccess(
      { result: submission.reply() },
      'Supported Symbol created successfully!'
    );
  } catch (error) {
    if (isAxiosError(error)) {
      switch (error.status) {
        case 400: {
          return dataWithError({ result: submission.reply() }, error.response?.data.error);
        }
      }
    }
    return dataWithError(
      { result: submission.reply() },
      'An unexpected error occurred during Supported Symbol creation'
    );
  }
};

const AddSupportedSymbol: React.FC<Route.ComponentProps> = () => {
  const navigate = useNavigate();

  const [open, setOpen] = React.useState(true);

  const onClose = () => {
    navigate('..');
  };

  const [form, fields] = useForm({
    constraint: getZodConstraint(AddAndUpdateSymbolSchema),
    onValidate: ({ formData }) => parseWithZod(formData, { schema: AddAndUpdateSymbolSchema }),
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
          <DialogTitle>Add Supported Symbol</DialogTitle>
          <DialogDescription hidden>
            Enter the details of the new supported symbol
          </DialogDescription>
        </DialogHeader>
        <Separator className="bg-grey-border/80" />
        <div className="p-5">
          <Form
            method="POST"
            navigate={false}
            className="flex flex-col gap-5"
            {...getFormProps(form)}
          >
            <div className="flex items-center gap-3">
              <Field
                labelProps={{ children: 'Root Symbol' }}
                inputProps={{
                  ...getInputProps(fields.rootSymbol, { type: 'text' }),
                  placeholder: 'Type Root Symbol',
                  className: 'border-solid border-grey-border/80',
                }}
                errors={fields.rootSymbol.errors}
              />
              <Field
                labelProps={{ children: 'Related Micro Symbol (Optional)' }}
                inputProps={{
                  ...getInputProps(fields.relatedMicroSymbol, { type: 'text' }),
                  placeholder: 'Type Related Micro Symbol',
                  className: 'border-solid border-grey-border/80',
                }}
                errors={fields.relatedMicroSymbol.errors}
              />
            </div>

            <Field
              labelProps={{ children: 'Exchange' }}
              inputProps={{
                ...getInputProps(fields.exchange, { type: 'text' }),
                placeholder: 'Type Exchange',
                className: 'border-solid border-grey-border/80',
              }}
              errors={fields.exchange.errors}
            />
            <Field
              labelProps={{ children: 'Instrument Name' }}
              inputProps={{
                ...getInputProps(fields.instrumentName, { type: 'text' }),
                placeholder: 'Type Instrument Name',
                className: 'border-solid border-grey-border/80',
              }}
              errors={fields.instrumentName.errors}
            />
            <div className="flex items-center gap-3">
              <Field
                labelProps={{ children: 'Tick Value' }}
                inputProps={{
                  ...getInputProps(fields.tickValue, { type: 'number' }),
                  placeholder: 'Type Tick Value',
                  className:
                    'border-solid border-grey-border/80 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
                }}
                errors={fields.tickValue.errors}
              />
              <Field
                labelProps={{ children: 'Minimum Tick Increment' }}
                inputProps={{
                  ...getInputProps(fields.minimumTickIncrement, { type: 'text' }),
                  placeholder: 'Type Minimum Tick Increment',
                  className: 'border-solid border-grey-border/80',
                }}
                errors={fields.minimumTickIncrement.errors}
              />
            </div>
            <Field
              labelProps={{ children: 'Settlement Method' }}
              inputProps={{
                ...getInputProps(fields.settlementMethod, { type: 'text' }),
                placeholder: 'Type Settlement Method',
                className: 'border-solid border-grey-border/80',
              }}
              errors={fields.settlementMethod.errors}
            />
            <Field
              labelProps={{ children: 'Notes (Optional)' }}
              inputProps={{
                ...getInputProps(fields.notes, { type: 'text' }),
                placeholder: 'Enter Notes',
                className: 'border-solid border-grey-border/80',
              }}
              errors={fields.notes.errors}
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
            data-testid="add-symbol-button"
          >
            <Icon name="add" />
            Add Symbol
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AddSupportedSymbol;
