import type { SelectOption } from '~/components/ui/forms';
import { ORDER_DURATION, ORDER_TYPE } from '~/constants/orders';
import type { UserPreferences } from '~/types/user-preferences';
import { pick } from '~/utils/utils';

export const DEFAULT_USER_PREFS: Omit<UserPreferences, 'id' | 'userId'> = {
  tnsPriceFormat: '3',
  tnsTimeFormat: 'mm:ss',
  tnsTimeColumnActive: true,
  tnsHighlightBigSizesValue: 0,
  tnsHighlightBigSizesActive: true,
  tnsMinTradeSizeValue: 0,
  tnsMinTradeSizeActive: true,
  tnsMaxTradeSizeValue: 0,
  tnsMaxTradeSizeActive: true,
  oebOrderType: ORDER_TYPE.MARKET,
  oebOrderDuration: ORDER_DURATION.GTC,
  oebNumberOfContracts: 0,
  oebBracketsEnabled: true,
  oebBrackets: '{}',
  layout: '{}',
  domLimitQuotes: true,
  domRecenter: false,
  domDisplayHorizontalLines: false,
  domDisplayVerticalLines: true,
  domShowAccount: true,
  domHidePnl: true,
  domRthDataOnly: false,
  domLock: true,
  domRowHeight: 20,
  domFontSize: 12,
  domFontType: 'Montserrat, sans-serif',
  domSelectedSymbolId: '',
  domMicroToggle: false,
  domContract: '{}',
  domAccount: '{}',
  domOrderDuration: ORDER_DURATION.GTC,
  domNumberOfContracts: 0,
  domBracketsEnabled: false,
  domBrackets: '{}',
  domPnlColumn: 0.1,
  autoConfirmOrders: true,
} as const;

export const DEFAULT_DOM_USER_PREFS = pick(DEFAULT_USER_PREFS, [
  'domLimitQuotes',
  'domRecenter',
  'domDisplayHorizontalLines',
  'domDisplayVerticalLines',
  'domShowAccount',
  'domHidePnl',
  'domRthDataOnly',
  'domLock',
  'domRowHeight',
  'domFontSize',
  'domFontType',
  'domSelectedSymbolId',
  'domMicroToggle',
  'domContract',
  'domAccount',
  'domOrderDuration',
  'domNumberOfContracts',
  'domBracketsEnabled',
  'domBrackets',
  'domPnlColumn',
  'autoConfirmOrders',
]);

export const ROW_HEIGHT_OPTIONS: SelectOption[] = [
  { label: '16 px', value: '16' },
  { label: '18 px', value: '18' },
  { label: '20 px', value: '20' },
  { label: '22 px', value: '22' },
  { label: '24 px', value: '24' },
];

export const FONT_SIZE_OPTIONS: SelectOption[] = [
  { label: '8 px', value: '8' },
  { label: '10 px', value: '10' },
  { label: '12 px', value: '12' },
  { label: '14 px', value: '14' },
  { label: '16 px', value: '16' },
];

export const FONT_TYPE_OPTIONS: SelectOption[] = [
  { label: 'Montserrat', value: DEFAULT_USER_PREFS.domFontType },
  { label: 'Arial', value: 'Arial, sans-serif' },
  { label: 'Segoe UI', value: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif' },
  { label: 'Helvetica', value: 'Helvetica, Arial, sans-serif' },
  { label: 'Verdana', value: 'Verdana, Geneva, sans-serif' },
  { label: 'Tahoma', value: 'Tahoma, Geneva, sans-serif' },
  { label: 'Georgia', value: 'Georgia, "Times New Roman", serif' },
  { label: 'Times New Roman', value: '"Times New Roman", Times, serif' },
  { label: 'Consolas', value: 'Consolas, "Courier New", monospace' },
  { label: 'Monaco', value: 'Monaco, "Lucida Console", monospace' },
];
