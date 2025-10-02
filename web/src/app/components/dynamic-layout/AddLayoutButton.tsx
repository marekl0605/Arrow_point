import { getFormProps, getInputProps, useForm } from '@conform-to/react';
import { getZodConstraint, parseWithZod } from '@conform-to/zod';
import * as React from 'react';
import { Form } from 'react-router';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '~/components/ui/alert-dialog';
import { Button } from '~/components/ui/button';
import { Field } from '~/components/ui/forms';
import { Icon } from '~/components/ui/icon';
import { useLayoutActions, useLayouts } from '~/hooks/useLayouts';
import { cn } from '~/lib/utils';
import { AddLayoutSchema } from '~/schemas/layout';
import { useDockviewApi } from '~/stores/layoutStore';

interface AddLayoutButtonProps {
  className?: string;
}

const AddLayoutButton: React.FC<AddLayoutButtonProps> = ({ className }) => {
  const [open, setOpen] = React.useState(false);
  const dockviewApi = useDockviewApi();
  const { userLayouts } = useLayouts();
  const storedLayoutsTitles = userLayouts.map((layout) => layout.title);
  const { addLayout } = useLayoutActions();

  const [form, fields] = useForm({
    constraint: getZodConstraint(AddLayoutSchema),
    onValidate: ({ formData }) => {
      return parseWithZod(formData, {
        schema: AddLayoutSchema.refine(
          (data) => {
            return data.title ? !storedLayoutsTitles.includes(data.title) : true;
          },
          { message: 'Title already exists.' }
        ),
      });
    },
    onSubmit: (event, { submission }) => {
      event.preventDefault();

      // This verification is only for type safety as it should always be true
      if (submission?.status === 'success') {
        addLayout(submission.value);
      }

      setOpen(false);
    },
    shouldRevalidate: 'onInput',
  });

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button
          variant="ghost"
          className="icon-5xl h-fit w-fit p-0 text-general outline-primary outline-offset-0 hover:text-general hover:outline-2 hover:outline-solid hover:outline-offset-2"
        >
          <div
            className={cn(
              'flex h-36 w-64 flex-col items-center justify-center rounded-sm border border-grey-border/80',
              className
            )}
          >
            <Icon name="add" className="text-5xl!" />
            <span className="text-sm">Save current Layout</span>
          </div>
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="w-80">
        <AlertDialogHeader>
          <AlertDialogTitle>Save Layout</AlertDialogTitle>
          <div className="flex flex-col gap-1.5">
            <AlertDialogDescription>Press confirm to save</AlertDialogDescription>
            <Form action="/resources/layout" method="POST" navigate={false} {...getFormProps(form)}>
              <Field
                labelProps={{ children: 'Type a name or leave it blank', className: 'text-sm' }}
                inputProps={{
                  ...getInputProps(fields.title, { type: 'text' }),
                  placeholder: 'Type name here',
                  className: 'border-solid border-grey-border h-6',
                  autoFocus: true,
                }}
                errors={form.allErrors.title}
              />
              <input
                {...getInputProps(fields.dockviewLayout, { type: 'hidden', value: false })}
                value={JSON.stringify(dockviewApi?.toJSON())}
              />
            </Form>
          </div>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => form.reset()}>CANCEL</AlertDialogCancel>
          <Button form={form.id} type="submit" size="sm" className="font-bold text-general text-xs">
            CONFIRM
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export { AddLayoutButton };
