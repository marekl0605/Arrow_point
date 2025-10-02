import { redirect } from 'react-router';
import { redirectWithError } from 'remix-toast';
import { authSessionStorage } from '~/services/session.server';
import type { Route } from './+types/logout';

export const action = async ({ request }: Route.ActionArgs) => {
  try {
    const session = await authSessionStorage.getSession(request.headers.get('Cookie'));

    // Clear the session
    session.unset('accessToken');

    // Redirect directly to login
    return redirect('/auth/login', {
      headers: {
        'Set-Cookie': await authSessionStorage.commitSession(session),
      },
    });
  } catch (error) {
    console.error('Logout error:', error);
    return redirectWithError('/auth/login', 'Failed to logout. Please try again.');
  }
};

// If someone accesses via GET, also logout
export const loader = async ({ request }: Route.LoaderArgs) => {
  try {
    const session = await authSessionStorage.getSession(request.headers.get('Cookie'));

    session.unset('accessToken');

    // Redirect directly to login
    return redirect('/auth/login', {
      headers: {
        'Set-Cookie': await authSessionStorage.commitSession(session),
      },
    });
  } catch (error) {
    console.error('Logout error:', error);
    return redirectWithError('/auth/login', 'Failed to logout. Please try again.');
  }
};
