import { DEFAULT_USER_PREFS } from '~/constants/user-preferences';
import { useUserPreferences } from '~/routes/resources+/user-preferences';
import { pick } from '~/utils/utils';

const generalDomKeys = [
  'domLimitQuotes',
  'domRecenter',
  'domDisplayHorizontalLines',
  'domDisplayVerticalLines',
  'domShowAccount',
  'domHidePnl',
  'domRthDataOnly',
] as const;

const securityDomKeys = ['domLock'] as const;

const sizesAndFontDomKeys = ['domRowHeight', 'domFontSize', 'domFontType'] as const;

const generalDomDefaults = pick(DEFAULT_USER_PREFS, generalDomKeys);
const securityDomDefaults = pick(DEFAULT_USER_PREFS, securityDomKeys);
const sizesAndFontDomDefaults = pick(DEFAULT_USER_PREFS, sizesAndFontDomKeys);

export type GeneralDomSettings = typeof generalDomDefaults;
export type SecurityDomSettings = typeof securityDomDefaults;
export type SizesAndFontDomSettings = typeof sizesAndFontDomDefaults;

export const useDomSettings = (): {
  generalDomSettings: GeneralDomSettings;
  securityDomSettings: SecurityDomSettings;
  sizesAndFontDomSettings: SizesAndFontDomSettings;
} => {
  const { userPrefs } = useUserPreferences();

  if (!userPrefs) {
    return {
      generalDomSettings: generalDomDefaults,
      securityDomSettings: securityDomDefaults,
      sizesAndFontDomSettings: sizesAndFontDomDefaults,
    };
  }

  return {
    generalDomSettings: pick(userPrefs, generalDomKeys),
    securityDomSettings: pick(userPrefs, securityDomKeys),
    sizesAndFontDomSettings: pick(userPrefs, sizesAndFontDomKeys),
  };
};
