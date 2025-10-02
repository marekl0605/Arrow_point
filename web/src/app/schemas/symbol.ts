import { z } from 'zod';

const SymbolIdSchema = z.number();
const RootSymbolSchema = z.string({ required_error: 'Root Symbol is required' });
const RelatedMicroSymbolSchema = z.string({ required_error: 'Related Micro Symbol is required' });
const ExchangeSchema = z.string({ required_error: 'Exchange is required' });
const InstrumentNameSchema = z.string({ required_error: 'Instrument name is required' });
const TickValueSchema = z.number({ required_error: 'Tick value is required' });
const MinimumTickIncrementSchema = z.string({
  required_error: 'Minimum tick increment is required',
});
const SettlementMethodSchema = z.string({ required_error: 'Settlement method is required' });
const NotesSchema = z.string({ required_error: 'Notes is required' });

export const AddAndUpdateSymbolSchema = z.object({
  rootSymbol: RootSymbolSchema,
  relatedMicroSymbol: RelatedMicroSymbolSchema.optional(),
  exchange: ExchangeSchema,
  instrumentName: InstrumentNameSchema,
  tickValue: TickValueSchema,
  minimumTickIncrement: MinimumTickIncrementSchema,
  settlementMethod: SettlementMethodSchema,
  notes: NotesSchema.optional(),
});

export const DeleteSymbolSchema = z.object({
  id: SymbolIdSchema,
});
