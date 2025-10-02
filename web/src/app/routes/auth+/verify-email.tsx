import type * as React from 'react';
import { redirectToDashboard } from '~/services/auth.server';
import BackgroundPattern from '~/components/auth/BackgroundPattern';
import type { Route } from './+types/verify-email';
import { Icon } from '~/components/ui/icon';

export const loader = async ({ request }: Route.LoaderArgs) => {
  await redirectToDashboard(request);

  const url = new URL(request.url);
  const email = url.searchParams.get('email') || 'your email';

  return { email };
};

const VerifyEmailPage: React.FC<Route.ComponentProps> = ({ loaderData }) => {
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

      <div className="relative z-10 mx-auto w-full max-w-[744px] px-4 text-center md:px-0">
        <div className="mb-10.5">
          <h1 className="mb-10.5 text-6xl text-general">We've sent you an email!</h1>
          <p className="mb-10.5 text-general text-xl">
            We've sent an email to <span className="font-bold">{loaderData?.email}</span>. Click the
            link in the email to validate your account.
          </p>
          <div className="flex justify-center">
            <button
              type="button"
              className="flex cursor-pointer items-center gap-2 bg-none font-bold text-base text-primary"
            >
              <Icon name="replay" size={16} /> Resend Email
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmailPage;
