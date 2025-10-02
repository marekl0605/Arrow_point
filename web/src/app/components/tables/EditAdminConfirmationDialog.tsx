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

interface EditAdminConfirmationDialogProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  onConfirm: () => void;
}

const EditAdminConfirmationDialog: React.FC<EditAdminConfirmationDialogProps> = ({
  open,
  setOpen,
  onConfirm,
}) => {
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent className="w-80">
        <AlertDialogHeader>
          <AlertDialogTitle>Update Admin</AlertDialogTitle>
          <div className="flex flex-col gap-1.5">
            <AlertDialogDescription>
              <span className="font-bold">Press confirm to accept changes</span>
              <br />
              <span className="font-normal text-sm">Admin information will be updated</span>
            </AlertDialogDescription>
          </div>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>CANCEL</AlertDialogCancel>
          <Button size="sm" className="font-bold text-general text-xs" onClick={onConfirm}>
            CONFIRM
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export { EditAdminConfirmationDialog };
