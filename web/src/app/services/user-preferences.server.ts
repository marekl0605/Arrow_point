import type { AxiosInstance } from 'axios';
import { API_ENDPOINTS } from '~/constants/endpoints';
import type { UserPreferences } from '~/types/user-preferences';

export const createUserPreferences = async (
  data: Omit<UserPreferences, 'id'>,
  apiClient: AxiosInstance
) => {
  const response = await apiClient.post<UserPreferences>(
    API_ENDPOINTS.userPreferences.create,
    data
  );
  return response.data;
};

export const getUserPreferencesByUserId = async (
  userId: UserPreferences['userId'],
  apiClient: AxiosInstance
) => {
  const response = await apiClient.get<UserPreferences>(
    API_ENDPOINTS.userPreferences.getByUserId(userId)
  );
  return response.data;
};

export const updateUserPreferencesByUserId = async (
  data: UserPreferences,
  apiClient: AxiosInstance
) => {
  const response = await apiClient.put<UserPreferences>(
    API_ENDPOINTS.userPreferences.updateByUserId(data.userId),
    data
  );
  return response.data;
};
