import type * as React from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '~/components/ui/alert-dialog';

interface InvalidOrderDialogProps {
  title: string;
  message: string;
  open: boolean;
  setOpen: (open: boolean) => void;
}

const InvalidOrderDialog: React.FC<InvalidOrderDialogProps> = ({
  title,
  message,
  open,
  setOpen,
}) => {
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent className="w-80">
        <AlertDialogHeader>
          <AlertDialogTitle>Error</AlertDialogTitle>
          <div className="flex flex-col gap-0">
            <AlertDialogDescription>{title}</AlertDialogDescription>
            <span className="text-sm">{message}</span>
          </div>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction>CONFIRM</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export { InvalidOrderDialog };
