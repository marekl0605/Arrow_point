import { isAxiosError } from 'axios';
import * as React from 'react';
import { Outlet } from 'react-router';
import { dataWithWarning } from 'remix-toast';
import { Navbar } from '~/components/layout/Navbar';
import { useMarketData } from '~/hooks/useMarketData';
import { useOrderData } from '~/hooks/useOrderData';
import { AddUserPreferencesSchema } from '~/schemas/user-preferences';
import { createApiClient } from '~/services/api.server';
import { isUserAuthenticated } from '~/services/auth.server';
import { getAllSymbols } from '~/services/symbols.server';
import {
  createUserPreferences,
  getUserPreferencesByUserId,
} from '~/services/user-preferences.server';
import { getAllUsers } from '~/services/users.server';
import { useWebSocketStore } from '~/stores/connectionStore';
import {
  validateWebSocketCredentials,
  validateWebSocketEnvironment,
} from '~/utils/websocket-security';

import type { Route } from './+types/_layout';

export const loader = async ({ request }: Route.LoaderArgs) => {
  const isAuthenticated = await isUserAuthenticated(request);

  const apiClient = await createApiClient(request);

  const supportedSymbols = await getAllSymbols(apiClient);
  // TODO: This is temporal until we have an endpoint to get the user data with the token
  const users = await getAllUsers(apiClient);

  if (users.length === 0) {
    return dataWithWarning(
      { supportedSymbols, userPrefs: undefined, isAuthenticated },
      'You need to create a user in the database'
    );
  }

  const selectedUser = users[0];
  let userPrefs = undefined;

  try {
    userPrefs = await getUserPreferencesByUserId(selectedUser.id, apiClient);
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 400) {
      // Create default user preferences if they don't exist
      try {
        const defaultUserPrefs = AddUserPreferencesSchema.parse({ userId: selectedUser.id });
        userPrefs = await createUserPreferences(defaultUserPrefs, apiClient);
      } catch (createError) {
        console.error('Failed to create default user preferences:', createError);
      }
    } else {
      console.error('Failed to load user preferences:', error);
    }
  }

  return {
    userPrefs,
    supportedSymbols,
    isAuthenticated,
  };
};

const DashboardLayout: React.FC<Route.ComponentProps> = () => {
  React.useEffect(() => {
    const urlValidation = validateWebSocketEnvironment();
    const credentialsValidation = validateWebSocketCredentials();

    // Check for validation errors
    const hasUrlErrors = Array.from(urlValidation.values()).some((result) => !result.isValid);

    if (hasUrlErrors || !credentialsValidation.isValid) {
      console.error('WebSocket configuration validation failed:');

      if (hasUrlErrors) {
        urlValidation.forEach((result, service) => {
          if (!result.isValid) {
            console.error(`  ${service}:`, result.errors);
          }
        });
      }

      if (!credentialsValidation.isValid) {
        console.error('  Credentials:', credentialsValidation.errors);
      }

      return;
    }

    urlValidation.forEach((result, service) => {
      if (result.warnings.length > 0) {
        console.warn(`WebSocket warnings for ${service}:`, result.warnings);
      }
    });

    const username = import.meta.env.VITE_WS_USERNAME;
    const password = import.meta.env.VITE_WS_PASSWORD;

    useWebSocketStore
      .getState()
      .connectAll()
      .then(() => useWebSocketStore.getState().loginAll(username, password));

    return () => {
      useWebSocketStore.getState().disconnectAll();
    };
  }, []);

  useMarketData();
  useOrderData();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 flex-col px-6 pb-2 [&>div]:h-auto! [&>div]:flex-1">
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;
