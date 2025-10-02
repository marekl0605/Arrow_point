import type { AxiosInstance } from 'axios';
import { API_ENDPOINTS } from '~/constants/endpoints';
import type { SupportedSymbol } from '~/types/symbol';

export const createSymbol = async (
  data: Omit<SupportedSymbol, 'id' | 'relatedMicroSymbol' | 'notes'> &
    Partial<Pick<SupportedSymbol, 'relatedMicroSymbol' | 'notes'>>,
  apiClient: AxiosInstance
) => {
  const response = await apiClient.post<SupportedSymbol>(
    API_ENDPOINTS.supportedSymbols.create,
    data
  );
  return response.data;
};

export const getAllSymbols = async (apiClient: AxiosInstance) => {
  const response = await apiClient.get<SupportedSymbol[]>(API_ENDPOINTS.supportedSymbols.getAll);
  return response.data;
};

export const getSymbolById = async (
  data: Pick<SupportedSymbol, 'id'>,
  apiClient: AxiosInstance
) => {
  const response = await apiClient.get<SupportedSymbol>(
    API_ENDPOINTS.supportedSymbols.getById(data.id)
  );
  return response.data;
};

export const updateSymbolById = async (
  id: SupportedSymbol['id'],
  data: Omit<SupportedSymbol, 'id' | 'relatedMicroSymbol' | 'notes'> &
    Partial<Pick<SupportedSymbol, 'relatedMicroSymbol' | 'notes'>>,
  apiClient: AxiosInstance
) => {
  const response = await apiClient.put<SupportedSymbol>(
    API_ENDPOINTS.supportedSymbols.update(id),
    data
  );
  return response.data;
};

export const deleteSymbolById = async (
  data: Pick<SupportedSymbol, 'id'>,
  apiClient: AxiosInstance
) => {
  const response = await apiClient.delete(API_ENDPOINTS.supportedSymbols.delete(data.id));
  return response.data;
};
