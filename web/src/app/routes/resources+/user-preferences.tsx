import { parseWithZod } from '@conform-to/zod';
import { unstable_coerceFormValue as coerceFormValue } from '@conform-to/zod';
import { isAxiosError } from 'axios';
import { data, useFetchers, useRouteLoaderData, useSubmit } from 'react-router';
import { dataWithError } from 'remix-toast';
import { assert } from '~/lib/assertions/utils';
import type { loader } from '~/routes/dashboard+/_layout';
import { UpdateUserPreferencesSchema } from '~/schemas/user-preferences';
import { createApiClient } from '~/services/api.server';
import { updateUserPreferencesByUserId } from '~/services/user-preferences.server';
import type { UserPreferences } from '~/types/user-preferences';
import { setTimeout } from '~/utils/utils';
import type { Route } from './+types/user-preferences';

export const action = async ({ request }: Route.ActionArgs) => {
  if (request.method !== 'PUT') {
    return null;
  }

  const apiClient = await createApiClient(request);

  const formData = await request.formData();
  const submission = parseWithZod(formData, {
    schema: coerceFormValue(UpdateUserPreferencesSchema, {
      defaultCoercion: {
        boolean: (value) => {
          if (typeof value !== 'string') {
            return value;
          }

          return value === 'true';
        },
      },
    }),
  });

  assert(submission.status === 'success', 'Invalid user preferences received');

  try {
    const result = await updateUserPreferencesByUserId(submission.value, apiClient);
    return data({ result });
  } catch (error) {
    if (isAxiosError(error)) {
      return dataWithError(
        { result: submission.reply(), error: error.response?.data.response.error },
        error.response?.data.response.error
      );
    }
    return dataWithError(
      { result: submission.reply(), error: 'An unexpected error occurred' },
      'An unexpected error occurred during user preferences update'
    );
  }
};

// Delays execution by 500ms to limit request frequency
export const clientAction = async ({ request, serverAction }: Route.ClientActionArgs) => {
  return await setTimeout(50, serverAction, { signal: request.signal });
};

export const useOptimisticUserPreferences = (): { userPrefs: UserPreferences } | undefined => {
  const fetchers = useFetchers();
  const userPrefsFetcher = fetchers.find((f) => f.formAction === '/resources/user-preferences');

  if (!userPrefsFetcher?.formData) {
    return undefined;
  }

  const { formMethod } = userPrefsFetcher;

  if (formMethod !== 'PUT') {
    return undefined;
  }

  const submission = parseWithZod(userPrefsFetcher.formData, {
    schema: coerceFormValue(UpdateUserPreferencesSchema, {
      defaultCoercion: {
        boolean: (value) => {
          if (typeof value !== 'string') {
            return value;
          }

          return value === 'true';
        },
      },
    }),
  });
  if (submission.status !== 'success') {
    return undefined;
  }

  return { userPrefs: submission.value };
};

export const useUserPreferences = (): { userPrefs: UserPreferences | undefined } => {
  const dashboardLoaderData = useRouteLoaderData<typeof loader>('routes/dashboard+/_layout');

  const optimisticMode = useOptimisticUserPreferences();

  return (
    optimisticMode || {
      userPrefs:
        dashboardLoaderData && 'userPrefs' in dashboardLoaderData
          ? dashboardLoaderData.userPrefs
          : undefined,
    }
  );
};

export const useUpdateUserPreferences = () => {
  const { userPrefs } = useUserPreferences();
  const submit = useSubmit();

  const updateUserPreferences = (data: Partial<UserPreferences>) => {
    submit(
      { ...userPrefs, ...data },
      { action: '/resources/user-preferences', method: 'PUT', navigate: false }
    );
  };

  return { updateUserPreferences };
};
