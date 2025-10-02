import type * as React from 'react';
import { Link } from 'react-router';
import { DeleteUserDialog } from '~/components/tables/DeleteUserDialog';
import { Button } from '~/components/ui/button';
import { Icon } from '~/components/ui/icon';
import { Switch } from '~/components/ui/switch';
import { Tooltip, TooltipContent, TooltipTrigger } from '~/components/ui/tooltip';
import type { User } from '~/types/user';

interface UserActionsProps {
  userId: User['id'];
}

const UserActions: React.FC<UserActionsProps> = ({ userId }) => {
  return (
    <div className="flex items-center justify-center gap-1">
      <Switch size="sm" />
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" className="icon-base size-4 p-0 font-bold text-general" asChild>
            <Link to={`/admin/${userId}`}>
              <Icon name="edit_document" />
            </Link>
          </Button>
        </TooltipTrigger>
        <TooltipContent sideOffset={4}>Edit</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" className="icon-base size-4 p-0 font-bold text-general">
            <Icon name="history" />
          </Button>
        </TooltipTrigger>
        <TooltipContent sideOffset={4}>Recalculate</TooltipContent>
      </Tooltip>
      <DeleteUserDialog id={userId} />
    </div>
  );
};

export { UserActions };
