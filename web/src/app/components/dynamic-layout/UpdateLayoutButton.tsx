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
import { useLayoutActions } from '~/hooks/useLayouts';
import { cn } from '~/lib/utils';
import { useDockviewApi } from '~/stores/layoutStore';

interface UpdateLayoutButtonProps {
  id: string;
  title: string;
  className?: string;
}

const UpdateLayoutButton: React.FC<UpdateLayoutButtonProps> = ({ id, title, className }) => {
  const [open, setOpen] = React.useState(false);
  const dockviewApi = useDockviewApi();
  const { updateLayout } = useLayoutActions();

  const handleUpdate = () => {
    if (dockviewApi) {
      updateLayout({ id, dockviewLayout: JSON.stringify(dockviewApi.toJSON()) });
      setOpen(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" className={cn('icon-base size-4 p-0 text-general', className)}>
          <Icon name="save" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="w-80">
        <AlertDialogHeader>
          <AlertDialogTitle>Save Layout</AlertDialogTitle>
          <div className="flex flex-col gap-1.5">
            <AlertDialogDescription>Press confirm to save changes</AlertDialogDescription>
            <span className="text-sm">{`"${title}"`}</span>
          </div>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>CANCEL</AlertDialogCancel>
          <Button size="sm" className="font-bold text-general text-xs" onClick={handleUpdate}>
            CONFIRM
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export { UpdateLayoutButton };
