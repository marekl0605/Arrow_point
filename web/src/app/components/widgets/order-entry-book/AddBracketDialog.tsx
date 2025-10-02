import { getFormProps, getInputProps, useForm } from '@conform-to/react';
import { getZodConstraint, parseWithZod } from '@conform-to/zod';
import * as React from 'react';
import { Button } from '~/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '~/components/ui/dialog';
import { Field } from '~/components/ui/forms';
import { Icon } from '~/components/ui/icon';
import { useBracketActions } from '~/hooks/useBrackets';
import { AddBracketSchema } from '~/schemas/brackets';

const AddBracketDialog: React.FC = () => {
  const [open, setOpen] = React.useState(false);
  const { addBracket } = useBracketActions();

  const [form, fields] = useForm({
    id: 'add-bracket-form',
    defaultValue: {
      name: '',
      takeProfit: 0,
      stopLoss: 0,
    },
    constraint: getZodConstraint(AddBracketSchema),
    onValidate: ({ formData }) => parseWithZod(formData, { schema: AddBracketSchema }),
    onSubmit: (_event, { formData }) => {
      const submission = parseWithZod(formData, { schema: AddBracketSchema });

      if (submission.status === 'success') {
        const { name, takeProfit, stopLoss } = submission.value;
        addBracket({
          name: name,
          takeProfit,
          stopLoss,
        });
        setOpen(false);
      }
    },
    shouldRevalidate: 'onInput',
  });

  const { onSubmit, ...formProps } = getFormProps(form);
  const handleSubmit = React.useCallback<React.FormEventHandler<HTMLFormElement>>(
    (event) => {
      event.preventDefault();
      event.stopPropagation();
      onSubmit(event);
    },
    [onSubmit]
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          size="sm"
          className="h-6 w-full justify-between rounded-md bg-primary/20 p-1 text-general text-xs"
        >
          Add New Bracket
          <Icon name="add" />
        </Button>
      </DialogTrigger>
      <DialogContent
        className="w-96"
        onInteractOutside={(event) => {
          event.preventDefault();
        }}
      >
        <DialogHeader className="gap-5">
          <DialogTitle className="font-normal text-sm leading-6">Create Bracket</DialogTitle>
          <form className="flex w-full flex-col gap-5" {...formProps} onSubmit={handleSubmit}>
            <div className="flex w-full flex-col gap-1.5">
              <DialogDescription className="font-bold text-base">
                Press "OK" to create new bracket
              </DialogDescription>
              <Field
                labelProps={{ children: 'Bracket Name', className: 'hidden' }}
                inputProps={{
                  ...getInputProps(fields.name, { type: 'text' }),
                  placeholder: 'Type name here',
                  className: 'border-solid border-grey-border h-6 text-xs px-2',
                  autoFocus: true,
                }}
                errors={form.allErrors.name}
              />
            </div>
            <div className="flex w-full flex-col">
              <div className="flex w-full items-center justify-between">
                <span className="w-24 shrink-0 text-center text-sm">Take Profit</span>
                <span className="w-24 shrink-0-0 text-center text-sm">Stop Loss</span>
              </div>
              <div className="relative h-5 w-full">
                <span className="-translate-x-1/2 absolute top-1/2 left-1/2 w-14 transform bg-card text-center text-sm">
                  Ticks
                </span>
              </div>
              <div className="mx-12 h-3.5 border-grey-border border-x border-t" />
              <div className="flex w-full items-center justify-between">
                <Field
                  className="w-24"
                  labelProps={{ children: 'Take Profit', className: 'hidden' }}
                  inputProps={{
                    ...getInputProps(fields.takeProfit, { type: 'number' }),
                    className:
                      'border-solid border-grey-border h-7 text-xs px-4 py-2 font-bold text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
                  }}
                  errors={form.allErrors.takeProfit}
                />
                <Field
                  className="w-24"
                  labelProps={{ children: 'Stop Loss', className: 'hidden' }}
                  inputProps={{
                    ...getInputProps(fields.stopLoss, { type: 'number' }),
                    className:
                      'border-solid border-grey-border h-7 text-xs px-4 py-2 font-bold text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
                  }}
                  errors={form.allErrors.stopLoss}
                />
              </div>
            </div>
          </form>
        </DialogHeader>
        <DialogFooter className="gap-4 sm:justify-center">
          <Button
            variant="outline"
            size="sm"
            className="min-w-24 font-bold text-xs"
            type="button"
            onClick={() => setOpen(false)}
          >
            CANCEL
          </Button>
          <Button size="sm" className="min-w-24 font-bold text-xs" type="submit" form={form.id}>
            OK
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export { AddBracketDialog };
