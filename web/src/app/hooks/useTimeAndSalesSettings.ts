import { DEFAULT_USER_PREFS } from '~/constants/user-preferences';
import { useUserPreferences } from '~/routes/resources+/user-preferences';
import { pick } from '~/utils/utils';

const tnsKeys = [
  'tnsPriceFormat',
  'tnsTimeFormat',
  'tnsTimeColumnActive',
  'tnsHighlightBigSizesValue',
  'tnsHighlightBigSizesActive',
  'tnsMinTradeSizeValue',
  'tnsMinTradeSizeActive',
  'tnsMaxTradeSizeValue',
  'tnsMaxTradeSizeActive',
] as const;

const tnsDefaults = pick(DEFAULT_USER_PREFS, tnsKeys);

export type tnsSettings = typeof tnsDefaults;

export const useTimeAndSalesSettings = (): tnsSettings => {
  const { userPrefs } = useUserPreferences();

  return !userPrefs ? tnsDefaults : pick(userPrefs, tnsKeys);
};
