import { z } from 'zod';

const UsernameSchema = z.string({ required_error: 'Username is required' });
const PasswordSchema = z.string({ required_error: 'Password is required' });
const EmailSchema = z
  .string({ required_error: 'Email is required' })
  .email('Please enter a valid email address');

export const LoginSchema = z.object({
  username: UsernameSchema,
  password: PasswordSchema,
});

export const ForgotPasswordSchema = z.object({
  email: EmailSchema,
});

export const ResetPasswordSchema = z.object({
  code: z
    .string({ required_error: 'Code required' })
    .min(1, 'Code required')
    .min(5, 'Code must be 5 digits')
    .max(5, 'Code must be 5 digits')
    .regex(/^\d{5}$/, 'Code must contain only numbers'),
});

export const SetNewPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .refine((v) => /[A-Z]/.test(v), 'Password must contain at least one uppercase letter'),
    confirmPassword: z.string().min(1, 'Required'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

export const RegisterSchema = z
  .object({
    email: EmailSchema,
    firstName: z.string({ required_error: 'Name is required' }).min(1, 'Name is required'),
    lastName: z.string({ required_error: 'Last name is required' }).min(1, 'Last name is required'),
    username: UsernameSchema,
    password: z
      .string({ required_error: 'Password is required' })
      .min(8, 'Password must be at least 8 characters')
      .refine((v) => /[A-Z]/.test(v), 'Password must contain at least one uppercase letter'),
    passwordConfirmed: z
      .string({ required_error: 'Confirm password is required' })
      .min(1, 'Required'),
    privacyPolicy: z.literal('on', {
      errorMap: () => ({ message: 'You must acknowledge the Privacy Policy' }),
    }),
    cookiePolicy: z.literal('on', {
      errorMap: () => ({ message: 'You must acknowledge the Cookie Policy' }),
    }),
    termsAndConditions: z.literal('on', {
      errorMap: () => ({ message: 'You must acknowledge the Terms and Conditions' }),
    }),
  })
  .refine((data) => data.password === data.passwordConfirmed, {
    message: "Passwords don't match",
    path: ['passwordConfirmed'],
  });

export type LoginFormData = z.infer<typeof LoginSchema>;
export type ForgotPasswordFormData = z.infer<typeof ForgotPasswordSchema>;
export type ResetPasswordFormData = z.infer<typeof ResetPasswordSchema>;
export type SetNewPasswordFormData = z.infer<typeof SetNewPasswordSchema>;
export type RegisterFormData = z.infer<typeof RegisterSchema>;
