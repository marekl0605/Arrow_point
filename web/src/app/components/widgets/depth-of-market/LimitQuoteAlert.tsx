import type * as React from 'react';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '~/components/ui/alert-dialog';
import { Button } from '~/components/ui/button';

interface LimitQuoteAlertProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  onUpdate: () => void;
}

const LimitQuoteAlert: React.FC<LimitQuoteAlertProps> = ({ open, setOpen, onUpdate }) => {
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent className="w-80">
        <AlertDialogHeader>
          <AlertDialogTitle>Limit Quotes</AlertDialogTitle>
          <div className="flex flex-col gap-1.5">
            <AlertDialogDescription>
              This change may impact the performance of the application
            </AlertDialogDescription>
          </div>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>CANCEL</AlertDialogCancel>
          <Button
            size="sm"
            className="font-bold text-xs"
            onClick={() => {
              onUpdate();
              setOpen(false);
            }}
          >
            CONFIRM
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export { LimitQuoteAlert };
