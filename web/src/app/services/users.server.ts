import type { AxiosInstance } from 'axios';
import { API_ENDPOINTS } from '~/constants/endpoints';
import type { User } from '~/types/user';

export const createUser = async (
  data: Pick<
    User,
    'firstName' | 'lastName' | 'email' | 'username' | 'password' | 'passwordConfirmed'
  > &
    Partial<Pick<User, 'roleId'>>,
  apiClient: AxiosInstance
) => {
  const response = await apiClient.post(API_ENDPOINTS.users.create, data);
  return response.data;
};

export const getAllUsers = async (apiClient: AxiosInstance) => {
  const response = await apiClient.get<User[]>(API_ENDPOINTS.users.getAll);
  return response.data;
};

export const getUserById = async (data: Pick<User, 'id'>, apiClient: AxiosInstance) => {
  const response = await apiClient.get<User>(API_ENDPOINTS.users.getById(data.id));
  return response.data;
};
export const updateUserById = async (id: User['id'], data: User, apiClient: AxiosInstance) => {
  const response = await apiClient.put<User>(API_ENDPOINTS.users.update(id), data);
  return response.data;
};

export const deleteUser = async (data: Pick<User, 'id'>, apiClient: AxiosInstance) => {
  const response = await apiClient.delete(API_ENDPOINTS.users.delete(data.id));
  return response.data;
};
