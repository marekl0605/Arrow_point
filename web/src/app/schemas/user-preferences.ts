import z from 'zod';
import { ORDER_DURATION, ORDER_TYPE } from '~/constants/orders';
import { DEFAULT_USER_PREFS } from '~/constants/user-preferences';

export const TnsPriceFormatSchema = z.enum(['all', '2', '3', '4', '5', '6']);
export const TnsTimeFormatSchema = z.enum(['full', 'hh:mm:ss', 'mm:ss']);
export const TnsTimeColumnActiveSchema = z.boolean();
export const TnsHighlightBigSizesValueSchema = z.number();
export const TnsHighlightBigSizesActiveSchema = z.boolean();
export const TnsMinTradeSizeValueSchema = z.number();
export const TnsMinTradeSizeActiveSchema = z.boolean();
export const TnsMaxTradeSizeValueSchema = z.number();
export const TnsMaxTradeSizeActiveSchema = z.boolean();
export const OebOrderTypeSchema = z.nativeEnum(ORDER_TYPE);
export const OebOrderDurationSchema = z.nativeEnum(ORDER_DURATION);
export const OebNumberOfContractsSchema = z.number();
export const OebBracketsEnabledSchema = z.boolean();
export const OebBracketsSchema = z.string();
export const LayoutSchema = z.string();
export const DomLimitQuotesSchema = z.boolean();
export const DomRecenterSchema = z.boolean();
export const DomDisplayHorizontalLinesSchema = z.boolean();
export const DomDisplayVerticalLinesSchema = z.boolean();
export const DomShowAccountSchema = z.boolean();
export const DomHidePnlSchema = z.boolean();
export const DomRthDataOnlySchema = z.boolean();
export const DomLockSchema = z.boolean();
export const DomRowHeightSchema = z.number();
export const DomFontSizeSchema = z.number();
export const DomFontTypeSchema = z.string();
export const DomSelectedSymbolIdSchema = z.string().default('');
export const DomMicroToggleSchema = z.boolean();
export const DomContractSchema = z.string();
export const DomAccountSchema = z.string();
export const DomOrderDurationSchema = z.nativeEnum(ORDER_DURATION);
export const DomNumberOfContractsSchema = z.number();
export const DomBracketsEnabledSchema = z.boolean();
export const DomBracketsSchema = z.string();
export const DomPnlColumnSchema = z.number();
export const AutoConfirmOrdersSchema = z.boolean();

export const AddUserPreferencesSchema = z.object({
  userId: z.number(),
  tnsPriceFormat: TnsPriceFormatSchema.default(DEFAULT_USER_PREFS.tnsPriceFormat),
  tnsTimeFormat: TnsTimeFormatSchema.default(DEFAULT_USER_PREFS.tnsTimeFormat),
  tnsTimeColumnActive: TnsTimeColumnActiveSchema.default(DEFAULT_USER_PREFS.tnsTimeColumnActive),
  tnsHighlightBigSizesValue: TnsHighlightBigSizesValueSchema.default(
    DEFAULT_USER_PREFS.tnsHighlightBigSizesValue
  ),
  tnsHighlightBigSizesActive: TnsHighlightBigSizesActiveSchema.default(
    DEFAULT_USER_PREFS.tnsHighlightBigSizesActive
  ),
  tnsMinTradeSizeValue: TnsMinTradeSizeValueSchema.default(DEFAULT_USER_PREFS.tnsMinTradeSizeValue),
  tnsMinTradeSizeActive: TnsMinTradeSizeActiveSchema.default(
    DEFAULT_USER_PREFS.tnsMinTradeSizeActive
  ),
  tnsMaxTradeSizeValue: TnsMaxTradeSizeValueSchema.default(DEFAULT_USER_PREFS.tnsMaxTradeSizeValue),
  tnsMaxTradeSizeActive: TnsMaxTradeSizeActiveSchema.default(
    DEFAULT_USER_PREFS.tnsMaxTradeSizeActive
  ),
  oebOrderType: OebOrderTypeSchema.default(DEFAULT_USER_PREFS.oebOrderType),
  oebOrderDuration: OebOrderDurationSchema.default(DEFAULT_USER_PREFS.oebOrderDuration),
  oebNumberOfContracts: OebNumberOfContractsSchema.default(DEFAULT_USER_PREFS.oebNumberOfContracts),
  oebBracketsEnabled: OebBracketsEnabledSchema.default(DEFAULT_USER_PREFS.oebBracketsEnabled),
  oebBrackets: OebBracketsSchema.default(DEFAULT_USER_PREFS.oebBrackets),
  layout: LayoutSchema.default(DEFAULT_USER_PREFS.layout),
  domLimitQuotes: DomLimitQuotesSchema.default(DEFAULT_USER_PREFS.domLimitQuotes),
  domRecenter: DomRecenterSchema.default(DEFAULT_USER_PREFS.domRecenter),
  domDisplayHorizontalLines: DomDisplayHorizontalLinesSchema.default(
    DEFAULT_USER_PREFS.domDisplayHorizontalLines
  ),
  domDisplayVerticalLines: DomDisplayVerticalLinesSchema.default(
    DEFAULT_USER_PREFS.domDisplayVerticalLines
  ),
  domShowAccount: DomShowAccountSchema.default(DEFAULT_USER_PREFS.domShowAccount),
  domHidePnl: DomHidePnlSchema.default(DEFAULT_USER_PREFS.domHidePnl),
  domRthDataOnly: DomRthDataOnlySchema.default(DEFAULT_USER_PREFS.domRthDataOnly),
  domLock: DomLockSchema.default(DEFAULT_USER_PREFS.domLock),
  domRowHeight: DomRowHeightSchema.default(DEFAULT_USER_PREFS.domRowHeight),
  domFontSize: DomFontSizeSchema.default(DEFAULT_USER_PREFS.domFontSize),
  domFontType: DomFontTypeSchema.default(DEFAULT_USER_PREFS.domFontType),
  domSelectedSymbolId: DomSelectedSymbolIdSchema.default(DEFAULT_USER_PREFS.domSelectedSymbolId),
  domMicroToggle: DomMicroToggleSchema.default(DEFAULT_USER_PREFS.domMicroToggle),
  domContract: DomContractSchema.default(DEFAULT_USER_PREFS.domContract),
  domAccount: DomAccountSchema.default(DEFAULT_USER_PREFS.domAccount),
  domOrderDuration: DomOrderDurationSchema.default(DEFAULT_USER_PREFS.domOrderDuration),
  domNumberOfContracts: DomNumberOfContractsSchema.default(DEFAULT_USER_PREFS.domNumberOfContracts),
  domBracketsEnabled: DomBracketsEnabledSchema.default(DEFAULT_USER_PREFS.domBracketsEnabled),
  domBrackets: DomBracketsSchema.default(DEFAULT_USER_PREFS.domBrackets),
  domPnlColumn: DomPnlColumnSchema.default(DEFAULT_USER_PREFS.domPnlColumn),
  autoConfirmOrders: AutoConfirmOrdersSchema.default(DEFAULT_USER_PREFS.autoConfirmOrders),
});

export const UpdateUserPreferencesSchema = z.object({
  id: z.number(),
  userId: z.number(),
  tnsPriceFormat: TnsPriceFormatSchema,
  tnsTimeFormat: TnsTimeFormatSchema,
  tnsTimeColumnActive: TnsTimeColumnActiveSchema,
  tnsHighlightBigSizesValue: TnsHighlightBigSizesValueSchema,
  tnsHighlightBigSizesActive: TnsHighlightBigSizesActiveSchema,
  tnsMinTradeSizeValue: TnsMinTradeSizeValueSchema,
  tnsMinTradeSizeActive: TnsMinTradeSizeActiveSchema,
  tnsMaxTradeSizeValue: TnsMaxTradeSizeValueSchema,
  tnsMaxTradeSizeActive: TnsMaxTradeSizeActiveSchema,
  oebOrderType: OebOrderTypeSchema,
  oebOrderDuration: OebOrderDurationSchema,
  oebNumberOfContracts: OebNumberOfContractsSchema,
  oebBracketsEnabled: OebBracketsEnabledSchema,
  oebBrackets: OebBracketsSchema,
  layout: LayoutSchema,
  domLimitQuotes: DomLimitQuotesSchema,
  domRecenter: DomRecenterSchema,
  domDisplayHorizontalLines: DomDisplayHorizontalLinesSchema,
  domDisplayVerticalLines: DomDisplayVerticalLinesSchema,
  domShowAccount: DomShowAccountSchema,
  domHidePnl: DomHidePnlSchema,
  domRthDataOnly: DomRthDataOnlySchema,
  domLock: DomLockSchema,
  domRowHeight: DomRowHeightSchema,
  domFontSize: DomFontSizeSchema,
  domFontType: DomFontTypeSchema,
  domSelectedSymbolId: DomSelectedSymbolIdSchema,
  domMicroToggle: DomMicroToggleSchema,
  domContract: DomContractSchema,
  domAccount: DomAccountSchema,
  domOrderDuration: DomOrderDurationSchema,
  domNumberOfContracts: DomNumberOfContractsSchema,
  domBracketsEnabled: DomBracketsEnabledSchema,
  domBrackets: DomBracketsSchema,
  domPnlColumn: DomPnlColumnSchema,
  autoConfirmOrders: AutoConfirmOrdersSchema,
});
