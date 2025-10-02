import { getFormProps, getInputProps, useForm } from '@conform-to/react';
import { getZodConstraint, parseWithZod } from '@conform-to/zod';
import type * as React from 'react';
import { Form, Link, useNavigation, redirect } from 'react-router';
import { dataWithError } from 'remix-toast';
import { Button } from '~/components/ui/button';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '~/components/ui/input-otp';
import BackgroundPattern from '~/components/auth/BackgroundPattern';
import { ResetPasswordSchema } from '../../schemas/auth';
import { redirectToDashboard } from '~/services/auth.server';
import type { Route } from './+types/reset-password';

export const loader = async ({ request }: Route.LoaderArgs) => {
  await redirectToDashboard(request);

  // Get email from query parameters
  const url = new URL(request.url);
  const email = url.searchParams.get('email');

  return { email };
};

export const action = async ({ request }: Route.ActionArgs) => {
  const formData = await request.formData();
  const submission = parseWithZod(formData, { schema: ResetPasswordSchema });

  if (submission.status !== 'success') {
    return dataWithError({ result: submission.reply() }, 'Please check your input data');
  }

  const { code } = submission.value;

  try {
    // TODO: Implement code verification logic here
    console.log('Verifying code:', code);

    // For now, return success for client-side navigation
    return redirect('/auth/set-new-password');
  } catch (error) {
    console.error('Reset password error:', error);

    let errorMessage = 'Failed to verify code';
    if (error instanceof Error) {
      errorMessage = error.message;
    }

    return dataWithError({ result: submission.reply() }, errorMessage);
  }
};

const ResetPasswordPage: React.FC<Route.ComponentProps> = ({ actionData, loaderData }) => {
  const navigation = useNavigation();
  const isSubmitting = navigation.state === 'submitting';

  const [form, fields] = useForm({
    constraint: getZodConstraint(ResetPasswordSchema),
    onValidate: ({ formData }) => parseWithZod(formData, { schema: ResetPasswordSchema }),
    shouldRevalidate: 'onInput',
  });
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-dashboard">
      <BackgroundPattern />

      {/* Main Content */}
      <div className="relative z-10 mx-auto w-full max-w-[620px]">
        <div className="mb-10.5 text-center">
          <h1 className="mb-10.5 font-bold text-[64px] text-general">Password Reset</h1>
          <p className="mb-2 text-general text-xl">
            An email has been sent to{' '}
            <span className="font-bold">{loaderData?.email || 'example@email.com'}</span>
          </p>
          <p className="font-bold text-general text-xl">Please enter the code</p>
        </div>

        <Form method="post" className="space-y-7.5" {...getFormProps(form)}>
          <div className="space-y-3">
            <div className="flex justify-center">
              <InputOTP
                maxLength={5}
                {...getInputProps(fields.code, { type: 'text' })}
                disabled={isSubmitting}
                className="gap-4"
                containerClassName="gap-4"
              >
                <InputOTPGroup className="gap-4">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <InputOTPSlot
                      key={i}
                      index={i}
                      className="h-20 w-16.5 cursor-pointer rounded-lg border border-transparent bg-surface-dark font-bold text-5xl text-general"
                    />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            </div>
            {fields.code.errors?.[0] && (
              <div className="text-center">
                <p className="mt-1 text-error text-xs">{fields.code.errors?.[0]}</p>
              </div>
            )}
          </div>

          {actionData && typeof actionData === 'object' && 'error' in actionData && (
            <div className="rounded-md border border-red-800 bg-red-900/20 p-3 text-red-400 text-sm">
              <p className="font-medium">Error</p>
              <p>{String(actionData.error)}</p>
            </div>
          )}

          <div className="flex gap-3">
            <Link to="/auth/forgot-password" className="flex-1">
              <Button
                type="button"
                variant="outline"
                className="w-full border-primary bg-surface-dark font-bold text-primary hover:bg-primary hover:text-primary-dark"
              >
                <span>←</span> Return
              </Button>
            </Link>
            <Button type="submit" className="flex-1 font-bold" disabled={isSubmitting}>
              {isSubmitting ? 'Verifying...' : 'Continue'}
            </Button>
          </div>
        </Form>

        <div className="mt-6 text-center">
          {/* TODO: Implement resend code logic */}
          {/* This should:
                        1. Send a new verification code to the email
                        2. Show a success message
                        3. Handle rate limiting (e.g., max 3 resends per hour)
                        4. Update the UI to show resend status */}
          <div className="text-general text-xl">
            Didn't receive the email?{' '}
            <button
              type="button"
              className="cursor-pointer font-bold underline hover:text-white-hover"
            >
              Click here
            </button>{' '}
            to resend
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
