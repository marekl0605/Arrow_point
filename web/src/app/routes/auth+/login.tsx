import { getFormProps, getInputProps, useForm } from '@conform-to/react';
import { getZodConstraint, parseWithZod } from '@conform-to/zod';
import type * as React from 'react';
import { Form, Link, useNavigation } from 'react-router';
import { dataWithError } from 'remix-toast';
import { Button } from '~/components/ui/button';
import { Field } from '~/components/ui/forms';
import BackgroundPattern from '~/components/auth/BackgroundPattern';
import { LoginSchema } from '../../schemas/auth';
import { authenticateUser, createUserSession, redirectToDashboard } from '~/services/auth.server';
import type { Route } from './+types/login';

export const loader = async ({ request }: Route.LoaderArgs) => {
  await redirectToDashboard(request);

  return null;
};

export const action = async ({ request }: Route.ActionArgs) => {
  const formData = await request.formData();
  const submission = parseWithZod(formData, { schema: LoginSchema });

  if (submission.status !== 'success') {
    return dataWithError({ result: submission.reply() }, 'Please check your input data');
  }

  const { username, password } = submission.value;

  try {
    const token = await authenticateUser(username, password);
    return createUserSession(request, token);
  } catch (error) {
    console.error('Login error:', error);

    let errorMessage = 'Authentication failed';
    if (error instanceof Error) {
      errorMessage = error.message;
    }

    return dataWithError({ result: submission.reply() }, errorMessage);
  }
};

const LoginPage: React.FC<Route.ComponentProps> = ({ actionData }) => {
  const navigation = useNavigation();
  const isSubmitting = navigation.state === 'submitting';

  const [form, fields] = useForm({
    constraint: getZodConstraint(LoginSchema),
    onValidate: ({ formData }) => parseWithZod(formData, { schema: LoginSchema }),
    shouldRevalidate: 'onInput',
    lastResult: actionData?.result,
  });

  return (
    <div className="flex min-h-screen bg-dashboard p-[22px]">
      <div className="relative hidden overflow-hidden rounded-3xl xl:flex xl:w-1/2">
        <div className="absolute inset-0">
          <img
            src="/images/Pexels Photo by Suket Dedhia.svg"
            alt="Mountain landscape"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="absolute inset-0 opacity-40">
          <img
            src="/images/Pexels Photo by energepic.com.svg"
            alt="Financial data overlay"
            className="h-full w-full object-cover mix-blend-overlay"
          />
        </div>

        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/60 via-purple-900/40 to-orange-500/30" />

        <div className="absolute right-8 bottom-8">
          <img
            src="/images/logo-white-horizontal.svg"
            alt="ArrowPoint Logo"
            className="max-w-[600px]"
          />
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex w-full items-center justify-center bg-dashboard xl:w-1/2">
        <div className="w-full max-w-[620px]">
          <BackgroundPattern backgroundPosition="0 0" />

          <div className="relative z-10">
            <div className="mb-[100px] text-left">
              <h1 className="mb-4 font-bold text-5xl text-general md:text-[66px]">
                Experience Trading like never before!
              </h1>
            </div>

            {/* Login Form */}
            <Form method="post" className="space-y-8" {...getFormProps(form)}>
              <div className="space-y-8">
                <Field
                  labelProps={{
                    children: 'Email or Username',
                    className: 'text-general text-sm font-medium',
                  }}
                  inputProps={{
                    ...getInputProps(fields.username, { type: 'text' }),
                    placeholder: 'Type email or username',
                    disabled: isSubmitting,
                    className:
                      'mt-2 bg-surface-dark border-transparent text-general placeholder-gray-600!',
                    autoFocus: true,
                  }}
                  errors={fields.username.errors}
                />

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label
                      htmlFor={fields.password.id}
                      className="font-medium text-general text-sm"
                    >
                      Password
                    </label>
                    <Link
                      to="/auth/forgot-password"
                      className="text-general text-sm hover:text-white-hover"
                    >
                      Forgot Password?
                    </Link>
                  </div>
                  <Field
                    labelProps={{ children: '' }}
                    inputProps={{
                      ...getInputProps(fields.password, { type: 'password' }),
                      placeholder: 'Enter your password',
                      disabled: isSubmitting,
                      className:
                        'bg-surface-dark border-transparent text-general placeholder-gray-600!',
                    }}
                    errors={fields.password.errors}
                  />
                </div>
              </div>

              {actionData && typeof actionData === 'object' && 'error' in actionData && (
                <div className="rounded-md border border-red-800 bg-red-900/20 p-3 text-red-400 text-sm">
                  <p className="font-medium">Authentication Error</p>
                  <p>Please verify your credentials and try again</p>
                </div>
              )}

              <Button
                type="submit"
                className="w-full rounded-lg py-3 font-bold transition-colors"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Logging in...' : 'Log in'}
              </Button>
            </Form>

            {/* Register Link */}
            <div className="mt-7.5 text-left">
              <p className="text-general text-sm">
                Don't have an account yet?{' '}
                <Link to="/auth/register" className="hover:text-purple-200">
                  Register here!
                </Link>
              </p>
            </div>

            {/* Social Login Divider */}
            <div className="relative mt-12.5 mb-12.5">
              <div className="flex w-full items-center">
                {/* Left side with diamond and line */}
                <div className="flex flex-1 items-center">
                  <div className="h-1 w-1 rotate-45 transform bg-general" />
                  <div className="h-px flex-1 bg-general" />
                </div>

                {/* Center text */}
                <div className="px-4">
                  <span className="text-general text-sm">Or register with</span>
                </div>

                {/* Right side with line and diamond */}
                <div className="flex flex-1 items-center">
                  <div className="h-px flex-1 bg-general" />
                  <div className="h-1 w-1 rotate-45 transform bg-general" />
                </div>
              </div>
            </div>

            {/* Social Login Icons */}
            <div className="mt-6 flex justify-center gap-[35px]">
              <button
                type="button"
                className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-lg"
              >
                <img src="/images/googleLogo.svg" alt="Google" className="h-12 w-12" />
              </button>
              <button
                type="button"
                className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-lg"
              >
                <img src="/images/appleLogo.svg" alt="Apple" className="h-12 w-12" />
              </button>
              <button
                type="button"
                className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-lg"
              >
                <img src="/images/microsoftLogo.svg" alt="Microsoft" className="h-12 w-12" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
