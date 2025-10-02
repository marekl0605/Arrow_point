import * as React from 'react';
import { useSubmit } from 'react-router';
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
import { Tooltip, TooltipContent, TooltipTrigger } from '~/components/ui/tooltip';
import type { ProviderAdminAccount } from '~/types/providers';

interface DeleteAdminAccountDialogProps {
  id: ProviderAdminAccount['id'];
}

const DeleteAdminAccountDialog: React.FC<DeleteAdminAccountDialogProps> = ({ id }) => {
  const [open, setOpen] = React.useState(false);

  const submit = useSubmit();

  const handleDeleteUser = () => {
    submit({ id }, { action: '.', method: 'DELETE', navigate: false });
    setOpen(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" className="icon-base size-4 p-0 text-general">
              <Icon name="delete" />
            </Button>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent sideOffset={4}>Delete</TooltipContent>
      </Tooltip>
      <AlertDialogContent className="w-80">
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Admin Account</AlertDialogTitle>
          <div className="flex flex-col gap-1.5">
            <AlertDialogDescription>Press confirm to delete</AlertDialogDescription>
            <span className="text-sm">Admin Account will be permanently deleted</span>
          </div>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>CANCEL</AlertDialogCancel>
          <Button size="sm" className="font-bold text-general text-xs" onClick={handleDeleteUser}>
            CONFIRM
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export { DeleteAdminAccountDialog };
