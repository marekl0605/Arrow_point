import type * as React from 'react';
import { Link } from 'react-router';
import { redirectToDashboard } from '~/services/auth.server';
import BackgroundPattern from '~/components/auth/BackgroundPattern';
import type { Route } from './+types/email-confirmed';

export const loader = async ({ request }: Route.LoaderArgs) => {
  await redirectToDashboard(request);

  const url = new URL(request.url);
  const token = url.searchParams.get('token');
  const email = url.searchParams.get('email');

  // verify the token with the backend
  // For now, we'll assume it's valid
  const isValid = true;

  if (!isValid) {
    // Redirect to an error page or back to verify-email if invalid
    throw new Response('Invalid verification link', { status: 400 });
  }

  return { email, token, isValid };
};

const EmailConfirmedPage: React.FC<Route.ComponentProps> = () => {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-dashboard">
      <BackgroundPattern />

      <div>
        <img
          src="/images/logo-white-horizontal.svg"
          alt="ArrowPoint Logo"
          className="max-w-[450px]"
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[900px] px-4 text-center md:px-0">
        <div className="mb-10.5">
          <h1 className="mb-10.5 text-6xl text-general">
            Congratulations your account has been confirmed !
          </h1>
          <p className="mb-10.5 text-2xl text-general">you can now access our platform</p>
          <div className="flex justify-center">
            <Link
              to="/auth/login"
              className="cursor-pointer bg-none text-2xl text-primary underline"
            >
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailConfirmedPage;
