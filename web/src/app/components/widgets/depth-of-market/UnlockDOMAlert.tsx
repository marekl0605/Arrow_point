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

interface UnlockDOMAlertProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  onUpdate: () => void;
}

const UnlockDOMAlert: React.FC<UnlockDOMAlertProps> = ({ open, setOpen, onUpdate }) => {
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent className="w-80">
        <AlertDialogHeader>
          <AlertDialogTitle>Unlock DoM</AlertDialogTitle>
          <div className="flex flex-col">
            <AlertDialogDescription>Press confirm to unlock</AlertDialogDescription>
            <p className="text-sm">
              You’ll be able to buy/sell limit orders by clicking on the DoM or using the buttons
              below
            </p>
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

export { UnlockDOMAlert };
