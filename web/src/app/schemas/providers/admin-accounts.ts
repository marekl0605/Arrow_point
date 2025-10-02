import { z } from 'zod';

// TODO: Add real validations when implemented in the endpoints
const AdminAccountIdSchema = z.number();
const SystemIdSchema = z
  .string({ required_error: 'System is required' })
  .refine((val) => !Number.isNaN(Number(val)), { message: 'Invalid System' })
  .transform((val) => Number(val));
const FcmIdSchema = z.string({ required_error: 'FCM ID is required' });
const IbIdSchema = z.string({ required_error: 'IB ID is required' });
const UserIdSchema = z.string({ required_error: 'User ID is required' });
const PasswordSchema = z.string({ required_error: 'Password is required' });
const AdminAccountDescriptionSchema = z.string({ required_error: 'Description is required' });

export const AddAndUpdateAdminAccountSchema = z.object({
  systemId: SystemIdSchema,
  fcmId: FcmIdSchema,
  ibId: IbIdSchema,
  userId: UserIdSchema,
  password: PasswordSchema,
  description: AdminAccountDescriptionSchema.optional(),
});

export const DeleteAdminAccountSchema = z.object({
  id: AdminAccountIdSchema,
});
