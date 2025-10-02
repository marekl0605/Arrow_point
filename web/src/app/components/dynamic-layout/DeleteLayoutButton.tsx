import * as React from 'react';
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
import { Icon } from '~/components/ui/icon';
import { useLayoutActions, useLayouts } from '~/hooks/useLayouts';
import { cn } from '~/lib/utils';

interface DeleteLayoutButtonProps {
  title: string;
  className?: string;
}

const DeleteLayoutButton: React.FC<DeleteLayoutButtonProps> = ({ title, className }) => {
  const [open, setOpen] = React.useState(false);
  const {
    layout: { title: layoutTitle },
  } = useLayouts();
  const { deleteLayout } = useLayoutActions();

  const handleDelete = () => {
    if (layoutTitle !== title) {
      deleteLayout({ title });
      setOpen(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" className={cn('icon-base size-4 p-0 text-general', className)}>
          <Icon name="delete" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="w-80">
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Layout</AlertDialogTitle>
          <div className="flex flex-col gap-1.5">
            <AlertDialogDescription>Press confirm to delete</AlertDialogDescription>
            <span className="text-sm">{`"${title}"`}</span>
          </div>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>CANCEL</AlertDialogCancel>
          <Button size="sm" className="font-bold text-general text-xs" onClick={handleDelete}>
            CONFIRM
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export { DeleteLayoutButton };
