import { getFormProps, getInputProps, useForm } from '@conform-to/react';
import { getZodConstraint, parseWithZod } from '@conform-to/zod';
import type * as React from 'react';
import { Form, Link, useNavigation, redirect } from 'react-router';
import { dataWithError } from 'remix-toast';
import { Button } from '~/components/ui/button';
import { Field } from '~/components/ui/forms';
import BackgroundPattern from '~/components/auth/BackgroundPattern';
import { RegisterSchema } from '../../schemas/auth';
import { registerUser, redirectToDashboard, type RegisterUserData } from '~/services/auth.server';
import type { Route } from './+types/register';
import { GatedCheckbox } from '~/components/auth/GatedCheckbox';

export const loader = async ({ request }: Route.LoaderArgs) => {
  await redirectToDashboard(request);

  return null;
};

export const action = async ({ request }: Route.ActionArgs) => {
  const formData = await request.formData();
  const submission = parseWithZod(formData, { schema: RegisterSchema });

  if (submission.status !== 'success') {
    return dataWithError({ result: submission.reply() }, 'Please check your input data');
  }

  try {
    const userData: RegisterUserData = {
      ...submission.value,
      privacyPolicy: submission.value.privacyPolicy === 'on',
      cookiePolicy: submission.value.cookiePolicy === 'on',
      termsAndConditions: submission.value.termsAndConditions === 'on',
    };

    await registerUser(userData);

    // Registration successful, redirect to email verification page with the email
    return redirect(`/auth/verify-email?email=${encodeURIComponent(submission.value.email)}`);
  } catch (error) {
    console.error('Registration error:', error);

    let errorMessage = 'Registration failed';
    if (error instanceof Error) {
      errorMessage = error.message;
    }

    console.log(errorMessage);

    return dataWithError({ result: submission.reply() }, errorMessage);
  }
};

const RegisterPage: React.FC<Route.ComponentProps> = ({ actionData }) => {
  const navigation = useNavigation();
  const isSubmitting = navigation.state === 'submitting';

  const [form, fields] = useForm({
    constraint: getZodConstraint(RegisterSchema),
    onValidate: ({ formData }) => parseWithZod(formData, { schema: RegisterSchema }),
    shouldRevalidate: 'onInput',
    lastResult: actionData?.result,
  });

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-dashboard px-5">
      <BackgroundPattern />
      <div className="relative z-10 mx-auto w-full max-w-[620px]">
        <div className="mb-7.5 text-center">
          <h1 className="text-2xl text-general md:text-[52px]">Setup Arrow Point User</h1>
        </div>

        {/* Social Login Buttons */}
        <div className="space-y-2.5">
          <Button
            type="button"
            className="w-full rounded-lg bg-surface py-3 font-bold text-tooltip"
            variant="outline"
          >
            <img src="/images/googleLogo.svg" alt="Google" className="mr-1 h-5 w-5" />
            Continue with Google
          </Button>
          <Button
            type="button"
            className="w-full rounded-lg bg-surface py-3 font-bold text-tooltip"
            variant="outline"
          >
            <img src="/images/appleLogo.svg" alt="Apple" className="mr-1 h-5 w-5 brightness-0" />
            Continue with Apple
          </Button>
          <Button
            type="button"
            className="w-full rounded-lg bg-surface py-3 font-bold text-tooltip"
            variant="outline"
          >
            <img src="/images/microsoftLogo.svg" alt="Microsoft" className="mr-1 h-5 w-5" />
            Continue with Microsoft
          </Button>
        </div>

        <div className="relative my-5">
          <div className="flex w-full items-center">
            {/* Left side with diamond and line */}
            <div className="flex flex-1 items-center">
              <div className="h-1 w-1 rotate-45 transform bg-general" />
              <div className="h-px flex-1 bg-general" />
            </div>

            {/* Center text */}
            <div className="px-20">
              <span className="text-base text-general">Or</span>
            </div>

            {/* Right side with line and diamond */}
            <div className="flex flex-1 items-center">
              <div className="h-px flex-1 bg-general" />
              <div className="h-1 w-1 rotate-45 transform bg-general" />
            </div>
          </div>
        </div>

        {/* Registration Form */}
        <Form method="post" className="space-y-6" {...getFormProps(form)}>
          {/* Email Field */}
          <Field
            labelProps={{
              children: 'Email *',
              className: 'text-general text-sm font-medium',
            }}
            inputProps={{
              ...getInputProps(fields.email, { type: 'email' }),
              placeholder: 'Type email',
              disabled: isSubmitting,
              className: 'bg-surface-dark border-transparent text-general placeholder-gray-600!',
            }}
            errors={fields.email.errors?.[0] ? [fields.email.errors[0]] : []}
          />

          {/* Name Fields Row */}
          <div className="grid grid-cols-2 gap-4">
            <Field
              labelProps={{
                children: 'Name *',
                className: 'text-general text-sm font-medium',
              }}
              inputProps={{
                ...getInputProps(fields.firstName, { type: 'text' }),
                placeholder: 'Type name',
                disabled: isSubmitting,
                className: 'bg-surface-dark border-transparent text-general placeholder-gray-600!',
              }}
              errors={fields.firstName.errors?.[0] ? [fields.firstName.errors[0]] : []}
            />

            <Field
              labelProps={{
                children: 'Last Name *',
                className: 'text-general text-sm font-medium',
              }}
              inputProps={{
                ...getInputProps(fields.lastName, { type: 'text' }),
                placeholder: 'Type last name',
                disabled: isSubmitting,
                className: 'bg-surface-dark border-transparent text-general placeholder-gray-600!',
              }}
              errors={fields.lastName.errors?.[0] ? [fields.lastName.errors[0]] : []}
            />
          </div>

          {/* Username Field */}
          <Field
            labelProps={{
              children: 'Username *',
              className: 'text-general text-sm font-medium',
            }}
            inputProps={{
              ...getInputProps(fields.username, { type: 'text' }),
              placeholder: 'Type username',
              disabled: isSubmitting,
              className: 'bg-surface-dark border-transparent text-general placeholder-gray-600!',
            }}
            errors={fields.username.errors?.[0] ? [fields.username.errors[0]] : []}
          />

          {/* Password Fields Row */}
          <div className="grid grid-cols-2 gap-4">
            <Field
              labelProps={{
                children: 'Password *',
                className: 'text-general text-sm font-medium',
              }}
              inputProps={{
                ...getInputProps(fields.password, { type: 'password' }),
                placeholder: '••••••••••••',
                disabled: isSubmitting,
                className: 'bg-surface-dark border-transparent text-general placeholder-gray-600!',
              }}
              errors={fields.password.errors?.[0] ? [fields.password.errors[0]] : []}
            />

            <Field
              labelProps={{
                children: 'Confirm Password *',
                className: 'text-general text-sm font-medium',
              }}
              inputProps={{
                ...getInputProps(fields.passwordConfirmed, { type: 'password' }),
                placeholder: '••••••••••••',
                disabled: isSubmitting,
                className: 'bg-surface-dark border-transparent text-general placeholder-gray-600!',
              }}
              errors={
                fields.passwordConfirmed.errors?.[0] ? [fields.passwordConfirmed.errors[0]] : []
              }
            />
          </div>

          {/* Checkboxes */}
          <GatedCheckbox
            field={fields.privacyPolicy}
            type="privacy"
            isSubmitting={isSubmitting}
            label={<>I acknowledge that my information will be used in accordance with the</>}
            linkText=" Privacy Policy"
          />

          <GatedCheckbox
            field={fields.cookiePolicy}
            type="cookies"
            isSubmitting={isSubmitting}
            label={<>I acknowledge that my information will be used in accordance with the</>}
            linkText=" Cookie Policy"
          />

          <GatedCheckbox
            field={fields.termsAndConditions}
            type="terms"
            isSubmitting={isSubmitting}
            label={<>I acknowledge the</>}
            linkText=" Terms and Conditions"
          />

          {actionData && typeof actionData === 'object' && 'error' in actionData && (
            <div className="rounded-md border border-red-800 bg-red-900/20 p-3 text-red-400 text-sm">
              <p className="font-medium">Registration Error</p>
              <p>{String(actionData.error)}</p>
            </div>
          )}

          <Button
            type="submit"
            className="w-full rounded-lg py-3 font-bold transition-colors"
            disabled={isSubmitting || !form.valid}
          >
            {isSubmitting ? 'Creating Account...' : 'Register'}
          </Button>
        </Form>

        {/* Login Link */}
        <div className="mt-7.5 text-left">
          <p className="text-base text-general">
            Already have an account?{' '}
            <Link to="/auth/login" className="underline hover:text-white-hover">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
