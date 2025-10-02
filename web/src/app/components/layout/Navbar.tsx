import type * as React from 'react';
import { Form, Link, useLoaderData } from 'react-router';
import { Layouts } from '~/components/dynamic-layout/Layouts';
import { Avatar, AvatarFallback, AvatarImage } from '~/components/ui/avatar';
import { Button } from '~/components/ui/button';
import { Combobox } from '~/components/ui/combobox';
import { Icon } from '~/components/ui/icon';
import { Label } from '~/components/ui/label';
import { Logo } from '~/components/ui/logo';
import { Switch } from '~/components/ui/switch';
import { Tooltip, TooltipContent, TooltipTrigger } from '~/components/ui/tooltip';
import { useUpdateUserPreferences, useUserPreferences } from '~/routes/resources+/user-preferences';
import type { loader } from '~/routes/dashboard+/_layout';

const Navbar: React.FC = () => {
  const loaderData = useLoaderData<typeof loader>();
  const isAuthenticated = loaderData.isAuthenticated;
  const supportedSymbols = loaderData.supportedSymbols;
  const { updateUserPreferences } = useUpdateUserPreferences();
  const { userPrefs } = useUserPreferences();
  const symbolId = userPrefs?.domSelectedSymbolId;
  const isMicroTrade = userPrefs?.domMicroToggle === true;

  const supportedSymbolsOptions = supportedSymbols
    .filter(({ relatedMicroSymbol }) => !isMicroTrade || relatedMicroSymbol)
    .map(({ rootSymbol, relatedMicroSymbol }) => {
      const value = isMicroTrade ? (relatedMicroSymbol as string) : rootSymbol;
      return { value, label: value };
    });

  const symbol = supportedSymbols.find((s) => s.rootSymbol === symbolId);

  const isTradeMicroSupported = !symbol || isMicroTrade || symbol.relatedMicroSymbol !== null;

  const handleSymbolChange = (value: string | undefined) => {
    const symbol = supportedSymbols.find(
      (s) => s.rootSymbol === value || s.relatedMicroSymbol === value
    );
    updateUserPreferences({ domSelectedSymbolId: symbol?.rootSymbol as string });
  };

  const handleIsMicroTradeChange = (checked: boolean) => {
    updateUserPreferences({ domMicroToggle: checked });
  };

  const currentSymbolValue = !isMicroTrade
    ? symbol?.rootSymbol
    : (symbol?.relatedMicroSymbol as string);

  return (
    <header className="relative flex h-fit w-full flex-0 items-center justify-between px-6">
      <Logo orientation="horizontal" variant="white" className="h-16" />
      <div className="flex items-center gap-7">
        <div className="flex items-center gap-2.5">
          {isAuthenticated ? (
            // Show logout button if authenticated
            <Form method="post" action="/auth/logout">
              <Button
                type="submit"
                variant="outline"
                size="sm"
                className="border-primary text-primary hover:bg-primary hover:text-general"
              >
                Logout
              </Button>
            </Form>
          ) : (
            // Show login/register links if not authenticated
            <>
              <p className="text-xs">
                New here?{' '}
                <Link
                  to="/auth/register"
                  className="text-primary underline hover:text-primary-hover"
                >
                  Register
                </Link>
              </p>
              <p className="text-xs">
                Already have an account?{' '}
                <Link to="/auth/login" className="text-primary underline hover:text-primary-hover">
                  Log In
                </Link>
              </p>
            </>
          )}
        </div>
        <div className="flex items-center gap-2.5">
          <Combobox
            triggerClassName="w-40"
            popoverClassName="w-40"
            size="sm"
            items={supportedSymbolsOptions}
            value={currentSymbolValue}
            multiple={false}
            onValueChange={handleSymbolChange}
            placeholder="Select a symbol"
          />
          <Label htmlFor="trade-micro-switch">
            <Tooltip>
              <TooltipTrigger>
                <Icon name="info" className="text-xs!" />
              </TooltipTrigger>
              <TooltipContent>
                Sends orders to the micro product while showing data for the main symbol.
              </TooltipContent>
            </Tooltip>
            Trade Micro
          </Label>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="inline-block">
                <Switch
                  id="trade-micro-switch"
                  checked={isMicroTrade}
                  onCheckedChange={handleIsMicroTradeChange}
                  disabled={!isTradeMicroSupported}
                />
              </div>
            </TooltipTrigger>
            {!isTradeMicroSupported && (
              <TooltipContent>Cross trading not available for this product</TooltipContent>
            )}
          </Tooltip>
        </div>
        <Button className="h-5 w-32 justify-center gap-1 rounded-full font-bold text-xs">
          Rithmic
          <span className="size-2.5 rounded-full border border-black-border bg-positive" />
        </Button>
        <div className="flex items-center gap-5">
          <Layouts />
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" className="icon-2xl h-10 w-11 p-0 text-general">
                <Icon name="notifications" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Notifications</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" className="icon-2xl h-10 w-11 p-0 text-general">
                <Icon name="settings" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Settings</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" className="icon-2xl h-10 w-11 p-0 text-general">
                <Icon name="help" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Support</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Avatar>
                {/*TODO: Replace with real image when available from the backend*/}
                <AvatarImage src="https://i.pravatar.cc/150?img=11" />
                <AvatarFallback>JD</AvatarFallback>
              </Avatar>
            </TooltipTrigger>
            <TooltipContent>Profile</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </header>
  );
};

export { Navbar };
