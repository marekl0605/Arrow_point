import type * as React from 'react';
import { DeleteAdminAccountDialog } from '~/components/tables/providers/admin-accounts/DeleteAdminAccountDialog';
import { Link } from 'react-router';
import { Button } from '~/components/ui/button';
import { Icon } from '~/components/ui/icon';
import { Tooltip, TooltipContent, TooltipTrigger } from '~/components/ui/tooltip';
import type { ProviderAdminAccount } from '~/types/providers';

interface AdminAccountsActionsProps {
  accountId: ProviderAdminAccount['id'];
}

const AdminAccountsActions: React.FC<AdminAccountsActionsProps> = ({ accountId }) => {
  return (
    <div className="flex items-center justify-center gap-1">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" className="icon-base size-4 p-0 text-general" asChild>
            <Link to={`./edit?id=${accountId}`}>
              <Icon name="edit_document" />
            </Link>
          </Button>
        </TooltipTrigger>
        <TooltipContent sideOffset={4}>Edit</TooltipContent>
      </Tooltip>
      <DeleteAdminAccountDialog id={accountId} />
    </div>
  );
};

export { AdminAccountsActions };
