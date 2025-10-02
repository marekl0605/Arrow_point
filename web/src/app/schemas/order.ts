import { z } from 'zod';
import { ORDER_DURATION, ORDER_SIDE, ORDER_TYPE } from '~/constants/orders';
import { BracketSchema } from '~/schemas/brackets';

// TODO: Add real validations when implemented in the endpoints
const ContractSchema = z.string();
const OrderTypeSchema = z.nativeEnum(ORDER_TYPE);
const OrderDurationSchema = z.nativeEnum(ORDER_DURATION);
const OrderQuantitySchema = z
  .string()
  .refine((val) => !Number.isNaN(Number(val)), { message: 'Invalid Quantity' })
  .transform((val) => Number(val));
const OrderPriceSchema = z
  .string()
  .refine((val) => !Number.isNaN(Number(val)), { message: 'Invalid Quantity' })
  .transform((val) => Number(val));
const AccountSchema = z.string();
const SideSchema = z.nativeEnum(ORDER_SIDE);

export const CreateOrderSchema = z
  .object({
    contract: ContractSchema,
    orderType: OrderTypeSchema,
    orderDuration: OrderDurationSchema,
    orderQuantity: OrderQuantitySchema,
    orderPrice: OrderPriceSchema.optional(),
    account: AccountSchema,
    side: SideSchema,
    isBracketRequired: z.boolean().optional().default(false),
    bracket: BracketSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.orderType !== ORDER_TYPE.MARKET && data.orderPrice === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'orderPrice is required for non-market orders',
        path: ['orderPrice'],
      });
    }

    if (data.isBracketRequired && !data.bracket) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'bracket is required when isBracketRequired is true',
        path: ['bracket'],
      });
    }
  })
  .transform((data) => {
    const { isBracketRequired, bracket, ...rest } = data;

    if (bracket) {
      return {
        ...rest,
        ...bracket,
      };
    }

    return rest;
  });
