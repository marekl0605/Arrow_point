import type React from 'react';
import { Button } from '~/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '~/components/ui/dialog';
import type { SelectOption } from '~/components/ui/forms';
import { Icon } from '~/components/ui/icon';
import { Label } from '~/components/ui/label';
import { Switch } from '~/components/ui/switch';
import { SettingRow } from '~/components/widgets/time-and-sales/SettingRow';
import { ToggleGroupSetting } from '~/components/widgets/time-and-sales/ToggleGroupSetting';
import { useTimeAndSalesSettings } from '~/hooks/useTimeAndSalesSettings';
import { useUpdateUserPreferences } from '~/routes/resources+/user-preferences';
import type { UserPreferences } from '~/types/user-preferences';

const priceFormatOptions: SelectOption<UserPreferences['tnsPriceFormat']>[] = [
  { label: 'All', value: 'all' },
  { label: '2', value: '2' },
  { label: '3', value: '3' },
  { label: '4', value: '4' },
  { label: '5', value: '5' },
  { label: '6', value: '6' },
];

const timeFormatOptions: SelectOption<UserPreferences['tnsTimeFormat']>[] = [
  { label: 'Full', value: 'full' },
  { label: 'hh:mm:ss', value: 'hh:mm:ss' },
  { label: 'mm:ss', value: 'mm:ss' },
];

const TimeAndSalesSettings: React.FC = () => {
  const {
    tnsTimeFormat,
    tnsPriceFormat,
    tnsTimeColumnActive,
    tnsHighlightBigSizesActive,
    tnsHighlightBigSizesValue,
    tnsMinTradeSizeActive,
    tnsMinTradeSizeValue,
    tnsMaxTradeSizeActive,
    tnsMaxTradeSizeValue,
  } = useTimeAndSalesSettings();

  const { updateUserPreferences } = useUpdateUserPreferences();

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
          <DialogTitle>T&S CONFIGURATION</DialogTitle>
          <ToggleGroupSetting
            id="tns-price-format"
            label="Price Format: (Last number of digits)"
            value={tnsPriceFormat}
            onValueChange={(value) => updateUserPreferences({ tnsPriceFormat: value })}
            options={priceFormatOptions}
            toggleGroupClassName="gap-1.5 justify-between"
          />
          <ToggleGroupSetting
            id="tns-time-format"
            label="Time Format:"
            value={tnsTimeFormat}
            onValueChange={(value) => updateUserPreferences({ tnsTimeFormat: value })}
            options={timeFormatOptions}
          />
          <div className="flex w-full flex-col gap-2.5">
            <SettingRow
              id="tnsHighlightBigSizes"
              label="Highlight big sizes"
              value={tnsHighlightBigSizesValue}
              active={tnsHighlightBigSizesActive}
              onValueChange={(value) => updateUserPreferences({ tnsHighlightBigSizesValue: value })}
              onActiveChange={(active) =>
                updateUserPreferences({ tnsHighlightBigSizesActive: active })
              }
            />
            <SettingRow
              id="tnsMinTradeSize"
              label="Min trade size"
              value={tnsMinTradeSizeValue}
              active={tnsMinTradeSizeActive}
              onValueChange={(value) => updateUserPreferences({ tnsMinTradeSizeValue: value })}
              onActiveChange={(active) => updateUserPreferences({ tnsMinTradeSizeActive: active })}
            />
            <SettingRow
              id="tnsMaxTradeSize"
              label="Max trade size"
              value={tnsMaxTradeSizeValue}
              active={tnsMaxTradeSizeActive}
              onValueChange={(value) => updateUserPreferences({ tnsMaxTradeSizeValue: value })}
              onActiveChange={(active) => updateUserPreferences({ tnsMaxTradeSizeActive: active })}
            />
            <div className="flex h-5 w-full items-center justify-between">
              <Label htmlFor="tnsTimeColumnActive" className="text-sm">
                Show time column
              </Label>
              <Switch
                id="tnsTimeColumnActive"
                checked={tnsTimeColumnActive}
                onCheckedChange={(value) => updateUserPreferences({ tnsTimeColumnActive: value })}
              />
            </div>
          </div>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
};

export { TimeAndSalesSettings };
