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
import { DeleteBracketDialog } from '~/components/widgets/order-entry-book/DeleteBracketDialog';
import { useBracketActions } from '~/hooks/useBrackets';
import { EditBracketSchema } from '~/schemas/brackets';
import type { Bracket } from '~/types/order';

interface EditBracketDialogProps {
  bracket: Bracket;
}

const EditBracketDialog: React.FC<EditBracketDialogProps> = ({ bracket }) => {
  const [open, setOpen] = React.useState(false);
  const { updateBracket } = useBracketActions();

  const [form, fields] = useForm({
    id: `edit-bracket-${bracket.id}`,
    defaultValue: bracket,
    constraint: getZodConstraint(EditBracketSchema),
    onValidate: ({ formData }) => parseWithZod(formData, { schema: EditBracketSchema }),
    onSubmit: (_event, { formData }) => {
      const submission = parseWithZod(formData, { schema: EditBracketSchema });

      if (submission.status === 'success') {
        const { id, name, takeProfit, stopLoss } = submission.value;
        updateBracket({
          id,
          name,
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
        <Button variant="ghost" className="icon-base z-50 size-4 p-0 text-inherit">
          <Icon name="edit" />
        </Button>
      </DialogTrigger>
      <DialogContent
        className="w-96"
        onInteractOutside={(event) => {
          event.preventDefault();
        }}
      >
        <DialogHeader className="gap-5">
          <DialogTitle className="font-normal text-sm leading-6">Edit Bracket</DialogTitle>
          <form className="flex w-full flex-col gap-5" {...formProps} onSubmit={handleSubmit}>
            <input {...getInputProps(fields.id, { type: 'hidden' })} />
            <div className="flex w-full flex-col gap-1.5">
              <DialogDescription className="font-bold text-base">
                Press "SAVE" to keep changes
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
        <DialogFooter className="items-center gap-4 sm:justify-center">
          <DeleteBracketDialog id={bracket.id} name={bracket.name} />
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
            SAVE
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export { EditBracketDialog };
