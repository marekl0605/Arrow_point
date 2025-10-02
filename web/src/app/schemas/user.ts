import { z } from 'zod';

// TODO: Add real validations when implemented in the endpoints
const IdSchema = z.number();
const UsernameSchema = z.string({ required_error: 'Username is required' });
const FirstNameSchema = z.string({ required_error: 'First name is required' });
const LastNameSchema = z.string({ required_error: 'Last name is required' });
const EmailSchema = z
  .string({ required_error: 'Email is required' })
  .email('Invalid email address');
const PasswordSchema = z.string({ required_error: 'Password is required' });
const PasswordConfirmedSchema = z.string({
  required_error: 'Password confirmation is required',
});
const RoleSchema = z.union([z.literal(10), z.literal(20), z.literal(30), z.literal(40)], {
  required_error: 'Role is required',
});

export const AddUserSchema = z
  .object({
    username: UsernameSchema,
    firstName: FirstNameSchema,
    lastName: LastNameSchema,
    email: EmailSchema,
    password: PasswordSchema,
    passwordConfirmed: PasswordConfirmedSchema,
  })
  .superRefine(({ password, passwordConfirmed }, ctx) => {
    if (password !== passwordConfirmed) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Passwords do not match',
        path: ['passwordConfirmed'],
      });
    }
  });

export const AddAdminSchema = z
  .object({
    username: UsernameSchema,
    firstName: FirstNameSchema,
    lastName: LastNameSchema,
    email: EmailSchema,
    password: PasswordSchema,
    passwordConfirmed: PasswordConfirmedSchema,
    roleId: RoleSchema,
  })
  .superRefine(({ password, passwordConfirmed }, ctx) => {
    if (password !== passwordConfirmed) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Passwords do not match',
        path: ['passwordConfirmed'],
      });
    }
  });
export const UpdateUserSchema = z.object({
  username: z.string().min(1, 'Username is required').optional(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  email: z.string().email('Invalid email address').optional(),
  password: z.string().optional(),
  phone: z.string().optional(),
  city: z.string().optional(),
  addressLine1: z.string().optional(),
  addressLine2: z.string().optional(),
  postCode: z.string().optional(),
  isActive: z.enum(['Active', 'Inactive']).optional(),
  createdAt: z.string().optional(),
});

export const DeleteUserSchema = z.object({
  id: IdSchema,
});
