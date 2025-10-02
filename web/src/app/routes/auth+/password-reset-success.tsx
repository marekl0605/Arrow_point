import type * as React from 'react';
import { Link } from 'react-router';
import { redirectToDashboard } from '~/services/auth.server';
import { Button } from '~/components/ui/button';
import BackgroundPattern from '~/components/auth/BackgroundPattern';
import type { Route } from './+types/password-reset-success';

export const loader = async ({ request }: Route.LoaderArgs) => {
  await redirectToDashboard(request);

  return null;
};

const PasswordResetSuccessPage: React.FC<Route.ComponentProps> = () => {
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-dashboard">
      <BackgroundPattern />

      <div className="relative z-10 mx-auto w-full max-w-[620px] px-4 text-center md:px-0">
        <div className="mb-10.5">
          <h1 className="mb-10.5 font-bold text-[64px] text-general">All set!</h1>
          <p className="text-general text-xl">
            Your password has been successfully reset.
            <br />
            You're now ready to access your dashboard and start using ArrowPoint.
          </p>
        </div>

        <Link to="/dashboard">
          <Button className="w-full rounded-lg py-3 font-bold">Continue to Dashboard</Button>
        </Link>
      </div>
    </div>
  );
};

export default PasswordResetSuccessPage;
