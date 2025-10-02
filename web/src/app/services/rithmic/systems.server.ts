import type { AxiosInstance } from 'axios';
import { API_ENDPOINTS } from '~/constants/endpoints';
import type { System } from '~/types/providers';

export const createSystem = async (data: Omit<System, 'id'>, apiClient: AxiosInstance) => {
  const response = await apiClient.post(API_ENDPOINTS.rithmic.systems.create, data);
  return response.data;
};

export const getSystemById = async (id: System['id'], apiClient: AxiosInstance) => {
  console.log(API_ENDPOINTS.rithmic.systems.getById(id));
  const response = await apiClient.get<System>(API_ENDPOINTS.rithmic.systems.getById(id));
  return response.data;
};

export const getAllSystems = async (apiClient: AxiosInstance) => {
  const response = await apiClient.get<System[]>(API_ENDPOINTS.rithmic.systems.getAll);
  return response.data;
};

export const updateSystem = async (
  id: System['id'],
  data: Omit<System, 'id'>,
  apiClient: AxiosInstance
) => {
  const response = await apiClient.put(API_ENDPOINTS.rithmic.systems.update(id), data);
  return response.data;
};

export const deleteSystem = async (data: Pick<System, 'id'>, apiClient: AxiosInstance) => {
  const response = await apiClient.delete(API_ENDPOINTS.rithmic.systems.delete(data.id));
  return response.data;
};
