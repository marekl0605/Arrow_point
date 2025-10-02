import type * as React from 'react';
import { Link } from 'react-router';
import { DeleteSymbolDialog } from '~/components/tables/symbols/DeleteSymbolDialog';
import { Button } from '~/components/ui/button';
import { Icon } from '~/components/ui/icon';
import { Tooltip, TooltipContent, TooltipTrigger } from '~/components/ui/tooltip';
import type { SupportedSymbol } from '~/types/symbol';

interface SymbolActionsProps {
  symbolId: SupportedSymbol['id'];
}

const SymbolActions: React.FC<SymbolActionsProps> = ({ symbolId }) => {
  return (
    <div className="flex items-center justify-center gap-1">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" className="icon-base size-4 p-0 text-general" asChild>
            <Link to={`./edit?id=${symbolId}`}>
              <Icon name="edit_document" />
            </Link>
          </Button>
        </TooltipTrigger>
        <TooltipContent sideOffset={4}>Edit</TooltipContent>
      </Tooltip>
      <DeleteSymbolDialog id={symbolId} />
    </div>
  );
};

export { SymbolActions };
