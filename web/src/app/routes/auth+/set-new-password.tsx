import { getFormProps, getInputProps, useForm } from '@conform-to/react';
import { getZodConstraint, parseWithZod } from '@conform-to/zod';
import type * as React from 'react';
import { Form, Link, redirect, useNavigation } from 'react-router';
import { dataWithError } from 'remix-toast';
import { Button } from '~/components/ui/button';
import { Field } from '~/components/ui/forms';
import BackgroundPattern from '~/components/auth/BackgroundPattern';
import { SetNewPasswordSchema } from '~/schemas/auth';
import { redirectToDashboard } from '~/services/auth.server';
import type { Route } from './+types/set-new-password';

export const loader = async ({ request }: Route.LoaderArgs) => {
  await redirectToDashboard(request);

  return null;
};

export const action = async ({ request }: Route.ActionArgs) => {
  const formData = await request.formData();
  const submission = parseWithZod(formData, { schema: SetNewPasswordSchema });

  if (submission.status !== 'success') {
    return dataWithError({ result: submission.reply() }, 'Please check your input data');
  }

  const { password } = submission.value;

  try {
    // TODO: Implement password update logic here including login the user with the new password
    console.log('Setting new password:', password);

    // For now, just redirect to success page
    // TODO: Implement login the user with the new password
    return redirect('/auth/password-reset-success');
  } catch (error) {
    console.error('Set new password error:', error);

    let errorMessage = 'Failed to update password';
    if (error instanceof Error) {
      errorMessage = error.message;
    }

    return dataWithError({ result: submission.reply() }, errorMessage);
  }
};

const SetNewPasswordPage: React.FC<Route.ComponentProps> = ({ actionData }) => {
  const navigation = useNavigation();
  const isSubmitting = navigation.state === 'submitting';

  const [form, fields] = useForm({
    constraint: getZodConstraint(SetNewPasswordSchema),
    onValidate: ({ formData }) => parseWithZod(formData, { schema: SetNewPasswordSchema }),
    shouldRevalidate: 'onInput',
  });
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-dashboard">
      <BackgroundPattern />

      <div className="relative z-10 mx-auto w-full max-w-[620px]">
        <div className="mb-10.5 text-center">
          <h1 className="mb-10.5 font-bold text-[64px] text-general">Set new password</h1>
          <p className="text-general text-xl">
            Must be at least 8 characters and contain an upper-case
          </p>
        </div>

        <Form method="post" className="space-y-7.5" {...getFormProps(form)}>
          <Field
            labelProps={{
              children: 'Password',
              className: 'text-general text-sm font-medium',
            }}
            inputProps={{
              ...getInputProps(fields.password, { type: 'password' }),
              placeholder: '********',
              disabled: isSubmitting,
              className:
                'mt-2 bg-surface-dark border-transparent text-general placeholder-gray-600!',
              autoFocus: true,
            }}
            errors={fields.password.errors?.[0] ? [fields.password.errors[0]] : []}
          />

          <Field
            labelProps={{
              children: 'Confirm password',
              className: 'text-general text-sm font-medium',
            }}
            inputProps={{
              ...getInputProps(fields.confirmPassword, { type: 'password' }),
              placeholder: '********',
              disabled: isSubmitting,
              className:
                'mt-2 bg-surface-dark  border-transparent text-general placeholder-gray-600!',
            }}
            errors={fields.confirmPassword.errors?.[0] ? [fields.confirmPassword.errors[0]] : []}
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
            {isSubmitting ? 'Updating...' : 'Reset password'}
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

export default SetNewPasswordPage;
