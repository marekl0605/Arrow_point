import type * as React from 'react';
import { Link } from 'react-router';
import { DeleteSystemDialog } from '~/components/tables/providers/systems/DeleteSystemDialog';
import { Button } from '~/components/ui/button';
import { Icon } from '~/components/ui/icon';
import { Tooltip, TooltipContent, TooltipTrigger } from '~/components/ui/tooltip';
import type { System } from '~/types/providers';

interface SystemActionsProps {
  systemId: System['id'];
}

const SystemActions: React.FC<SystemActionsProps> = ({ systemId }) => {
  return (
    <div className="flex items-center justify-center gap-1">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" className="icon-base size-4 p-0 text-general" asChild>
            <Link to={`./edit?id=${systemId}`}>
              <Icon name="edit_document" />
            </Link>
          </Button>
        </TooltipTrigger>
        <TooltipContent sideOffset={4}>Edit</TooltipContent>
      </Tooltip>
      <DeleteSystemDialog id={systemId} />
    </div>
  );
};

export { SystemActions };
