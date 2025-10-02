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
import { Tooltip, TooltipContent, TooltipTrigger } from '~/components/ui/tooltip';
import { useBracketActions } from '~/hooks/useBrackets';
import type { Bracket } from '~/types/order';

interface DeleteBracketDialogProps {
  id: Bracket['id'];
  name: Bracket['name'];
}

const DeleteBracketDialog: React.FC<DeleteBracketDialogProps> = ({ id, name }) => {
  const [open, setOpen] = React.useState(false);
  const { deleteBracket } = useBracketActions();

  const handleDeleteBracket = () => {
    deleteBracket({ id });
    setOpen(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" className="icon-base mx-4 size-4 p-0">
              <Icon name="delete" />
            </Button>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent sideOffset={4}>Delete</TooltipContent>
      </Tooltip>
      <AlertDialogContent className="w-80">
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Bracket</AlertDialogTitle>
          <div className="flex flex-col gap-1.5">
            <AlertDialogDescription>Press confirm to delete</AlertDialogDescription>
            <span className="text-sm">{name}</span>
          </div>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>CANCEL</AlertDialogCancel>
          <Button size="sm" className="font-bold text-xs" onClick={handleDeleteBracket}>
            CONFIRM
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export { DeleteBracketDialog };
