import type { AxiosInstance } from 'axios';
import { API_ENDPOINTS } from '~/constants/endpoints';
import type { ProviderAdminAccount } from '~/types/providers';

export const createAdminAccount = async (
  data: Omit<ProviderAdminAccount, 'id' | 'status' | 'connectionStatus'>,
  apiClient: AxiosInstance
) => {
  const response = await apiClient.post(API_ENDPOINTS.rithmic.adminAccounts.create, data);
  return response.data;
};

export const getAdminAccountById = async (
  id: ProviderAdminAccount['id'],
  apiClient: AxiosInstance
) => {
  const response = await apiClient.get<ProviderAdminAccount>(
    API_ENDPOINTS.rithmic.adminAccounts.getById(id)
  );
  return response.data;
};

export const getAllAdminAccounts = async (apiClient: AxiosInstance) => {
  const response = await apiClient.get<ProviderAdminAccount[]>(
    API_ENDPOINTS.rithmic.adminAccounts.getAll
  );
  return response.data;
};

export const updateAdminAccount = async (
  id: ProviderAdminAccount['id'],
  data: Omit<ProviderAdminAccount, 'id' | 'connectionStatus' | 'status'>,
  apiClient: AxiosInstance
) => {
  const response = await apiClient.put(API_ENDPOINTS.rithmic.adminAccounts.update(id), data);
  return response.data;
};

export const deleteAdminAccount = async (
  data: Pick<ProviderAdminAccount, 'id'>,
  apiClient: AxiosInstance
) => {
  const response = await apiClient.delete(API_ENDPOINTS.rithmic.adminAccounts.delete(data.id));
  return response.data;
};
