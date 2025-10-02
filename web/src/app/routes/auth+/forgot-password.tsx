import { getFormProps, getInputProps, useForm } from '@conform-to/react';
import { getZodConstraint, parseWithZod } from '@conform-to/zod';
import type * as React from 'react';
import { Form, Link, redirect, useNavigation } from 'react-router';
import { dataWithError } from 'remix-toast';
import { Button } from '~/components/ui/button';
import { Field } from '~/components/ui/forms';
import BackgroundPattern from '~/components/auth/BackgroundPattern';
import { ForgotPasswordSchema } from '../../schemas/auth';
import { redirectToDashboard } from '~/services/auth.server';
import type { Route } from './+types/forgot-password';

export const loader = async ({ request }: Route.LoaderArgs) => {
  await redirectToDashboard(request);

  return null;
};

export const action = async ({ request }: Route.ActionArgs) => {
  const formData = await request.formData();
  const submission = parseWithZod(formData, { schema: ForgotPasswordSchema });

  if (submission.status !== 'success') {
    return dataWithError({ result: submission.reply() }, 'Please check your input data');
  }

  const { email } = submission.value;

  try {
    // TODO: Implement email sending logic here
    console.log('Sending reset email to:', email);

    return redirect(`/auth/reset-password?email=${email}`);
  } catch (error) {
    console.error('Forgot password error:', error);

    let errorMessage = 'Failed to send reset email';
    if (error instanceof Error) {
      errorMessage = error.message;
    }

    return dataWithError({ result: submission.reply() }, errorMessage);
  }
};

const ForgotPasswordPage: React.FC<Route.ComponentProps> = ({ actionData }) => {
  const navigation = useNavigation();
  const isSubmitting = navigation.state === 'submitting';

  const [form, fields] = useForm({
    constraint: getZodConstraint(ForgotPasswordSchema),
    onValidate: ({ formData }) => parseWithZod(formData, { schema: ForgotPasswordSchema }),
    shouldRevalidate: 'onInput',
  });

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-dashboard">
      <BackgroundPattern />

      <div className="relative z-10 mx-auto w-full max-w-[620px] px-4 md:px-0">
        <div className="mb-10.5 text-center">
          <h1 className="mb-10.5 font-bold text-[64px] text-general">Forgot Password?</h1>
          <p className="text-general text-xl">
            Don't worry, we'll send you the instructions to your email.
          </p>
        </div>

        <Form method="post" className="space-y-7.5" {...getFormProps(form)}>
          <Field
            labelProps={{
              children: 'Type your email',
              className: 'text-general text-sm font-medium',
            }}
            inputProps={{
              ...getInputProps(fields.email, { type: 'email' }),
              placeholder: 'Type your email',
              disabled: isSubmitting,
              className:
                'mt-2 bg-surface-dark border-transparent text-general placeholder-gray-600!',
              autoFocus: true,
            }}
            errors={fields.email.errors}
          />

          {actionData && typeof actionData === 'object' && 'error' in actionData && (
            <div className="rounded-md border border-red-800 bg-red-900/20 p-3 text-red-400 text-sm">
              <p className="font-medium">Error</p>
              <p>{String(actionData.error)}</p>
            </div>
          )}

          <Button
            type="submit"
            className="w-full rounded-lg py-3 font-bold"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Sending...' : 'Reset password'}
          </Button>
        </Form>

        <div className="mt-6 text-center">
          <Link
            to="/auth/login"
            className="flex items-center justify-center gap-2 font-bold text-primary text-sm hover:text-primary-hover"
          >
            <span>←</span> Return to login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
