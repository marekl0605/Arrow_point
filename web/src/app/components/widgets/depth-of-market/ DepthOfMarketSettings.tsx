import * as React from 'react';
import { Button } from '~/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '~/components/ui/dialog';
import { Icon } from '~/components/ui/icon';
import { Label } from '~/components/ui/label';
import { Switch } from '~/components/ui/switch';
import { LimitQuoteAlert } from '~/components/widgets/depth-of-market/LimitQuoteAlert';
import { PrefsSelect } from '~/components/widgets/depth-of-market/PrefsSelect';
import { ResetDOMSettingsAlert } from '~/components/widgets/depth-of-market/ResetDOMSettingsAlert';
import { UnlockDOMAlert } from '~/components/widgets/depth-of-market/UnlockDOMAlert';
import {
  DEFAULT_DOM_USER_PREFS,
  FONT_SIZE_OPTIONS,
  FONT_TYPE_OPTIONS,
  ROW_HEIGHT_OPTIONS,
} from '~/constants/user-preferences';
import { useDomSettings } from '~/hooks/useDomSettings';
import { cn } from '~/lib/utils';
import { useUpdateUserPreferences } from '~/routes/resources+/user-preferences';
import type { UserPreferences } from '~/types/user-preferences';

const domSettingsLabels: Partial<Record<keyof UserPreferences, string | React.ReactNode>> = {
  domLimitQuotes: (
    <span>
      Limit quotes (40 levels)
      <br />
      <small className="text-xxs leading-none">20 up and 20 down</small>
    </span>
  ),
  domRecenter: 'Re-center DOM',
  domDisplayHorizontalLines: 'Display horizontal lines',
  domDisplayVerticalLines: 'Display vertical lines',
  domShowAccount: 'Show account',
  domHidePnl: 'Hide P&L',
  domRthDataOnly: 'RTH data only',
  domLock: 'Lock DOM',
  domRowHeight: 'Row height',
  domFontSize: 'Font size',
  domFontType: 'Font type',
};

const DepthOfMarketSettings: React.FC = () => {
  const { generalDomSettings, securityDomSettings, sizesAndFontDomSettings } = useDomSettings();
  const { updateUserPreferences } = useUpdateUserPreferences();

  const [isLimitQuoteAlertOpen, setIsLimitQuoteAlertOpen] = React.useState(false);
  const [isResetDOMSettingAlertOpen, setIsResetDOMSettingAlertOpen] = React.useState(false);
  const [isUnlockDOMAlertOpen, setIsUnlockDOMAlertOpen] = React.useState(false);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="icon-2xl p-0 text-general opacity-0 transition-opacity hover:text-general group-hover:opacity-100"
        >
          <Icon name="settings" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-80">
        <DialogHeader className="gap-5">
          <DialogTitle>DOM Settings</DialogTitle>
          <Button
            variant="outline"
            size="sm"
            className="font-bold text-xs"
            onClick={() => setIsResetDOMSettingAlertOpen(true)}
          >
            Reset to Default Settings
          </Button>
          <div className="flex w-full flex-col gap-4">
            <h3 className="font-bold text-sm">General</h3>
            <div className="flex flex-col gap-2.5">
              {Object.entries(generalDomSettings).map(([key, value]) => (
                <div key={key} className="flex h-5 w-full items-center justify-between">
                  <Label htmlFor={key}>{domSettingsLabels[key as keyof UserPreferences]}</Label>
                  <Switch
                    id={key}
                    checked={value}
                    onCheckedChange={(value) => {
                      if (key === 'domLimitQuotes' && !value) {
                        setIsLimitQuoteAlertOpen(true);
                      } else {
                        updateUserPreferences({ [key]: value });
                      }
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="flex w-full flex-col gap-4">
            <h3 className="font-bold text-sm">Security</h3>
            <div className="flex flex-col gap-2.5">
              <div className="icon-base flex h-5 w-full items-center justify-between gap-2.5">
                <Label htmlFor="domLock" className="flex-1">
                  {domSettingsLabels.domLock}
                </Label>
                <Icon
                  name={securityDomSettings.domLock ? 'lock' : 'lock_open_right'}
                  className={cn(securityDomSettings.domLock && 'text-primary')}
                />
                <Switch
                  id="domLock"
                  checked={securityDomSettings.domLock}
                  onCheckedChange={(value) => {
                    if (!value) {
                      setIsUnlockDOMAlertOpen(true);
                    } else {
                      updateUserPreferences({ domLock: value });
                    }
                  }}
                />
              </div>
            </div>
          </div>
          <div className="flex w-full flex-col gap-4">
            <h3 className="font-bold text-sm">Sizes and Font</h3>
            <div className="flex flex-col gap-2.5">
              <PrefsSelect
                id="domRowHeight"
                label={domSettingsLabels.domRowHeight}
                options={ROW_HEIGHT_OPTIONS}
                onValueChange={(value) => updateUserPreferences({ domRowHeight: Number(value) })}
                value={sizesAndFontDomSettings.domRowHeight.toString()}
                triggerClassName="w-18"
              />
              <PrefsSelect
                id="domFontSize"
                label={domSettingsLabels.domFontSize}
                options={FONT_SIZE_OPTIONS}
                onValueChange={(value) => updateUserPreferences({ domFontSize: Number(value) })}
                value={sizesAndFontDomSettings.domFontSize.toString()}
                triggerClassName="w-18"
              />
              <PrefsSelect
                id="domFontType"
                label={domSettingsLabels.domFontType}
                options={FONT_TYPE_OPTIONS}
                onValueChange={(value) => updateUserPreferences({ domFontType: value })}
                value={sizesAndFontDomSettings.domFontType}
              />
            </div>
          </div>
        </DialogHeader>
      </DialogContent>
      <LimitQuoteAlert
        setOpen={setIsLimitQuoteAlertOpen}
        open={isLimitQuoteAlertOpen}
        onUpdate={() => updateUserPreferences({ domLimitQuotes: false })}
      />
      <ResetDOMSettingsAlert
        setOpen={setIsResetDOMSettingAlertOpen}
        open={isResetDOMSettingAlertOpen}
        onUpdate={() => updateUserPreferences(DEFAULT_DOM_USER_PREFS)}
      />
      <UnlockDOMAlert
        onUpdate={() => updateUserPreferences({ domLock: false })}
        open={isUnlockDOMAlertOpen}
        setOpen={setIsUnlockDOMAlertOpen}
      />
    </Dialog>
  );
};

export { DepthOfMarketSettings };
