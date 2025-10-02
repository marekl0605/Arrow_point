import { z } from 'zod';

const TakeProfitSchema = z.number().positive({ message: 'Must be positive.' });
const StopLossSchema = z.number().positive({ message: 'Must be positive.' });

export const BracketSchema = z.object({
  takeProfit: z
    .string()
    .refine((val) => !Number.isNaN(Number(val)), { message: 'Invalid TakeProfit' })
    .transform((val) => Number(val)),
  stopLoss: z
    .string()
    .refine((val) => !Number.isNaN(Number(val)), { message: 'Invalid StopLoss' })
    .transform((val) => Number(val)),
});
const BracketIdSchema = z.number();
const BracketNameSchema = z
  .string()
  .min(3, { message: 'Min 3 characters.' })
  .max(15, { message: 'Max 15 characters.' });

export const AddBracketSchema = z.object({
  name: BracketNameSchema,
  takeProfit: TakeProfitSchema,
  stopLoss: StopLossSchema,
});

export const EditBracketSchema = z.object({
  id: BracketIdSchema,
  name: BracketNameSchema,
  takeProfit: TakeProfitSchema,
  stopLoss: StopLossSchema,
});

export const DeleteBracketSchema = z.object({
  id: BracketIdSchema,
});

export const SelectBracketSchema = z.object({
  id: BracketIdSchema,
});

export const UpdateBracketSchema = z.object({
  id: BracketIdSchema,
  name: BracketNameSchema,
  takeProfit: TakeProfitSchema,
  stopLoss: StopLossSchema,
});

export type AddBracket = z.infer<typeof AddBracketSchema>;
export type DeleteBracket = z.infer<typeof DeleteBracketSchema>;
export type SelectBracket = z.infer<typeof SelectBracketSchema>;
export type UpdateBracket = z.infer<typeof UpdateBracketSchema>;
