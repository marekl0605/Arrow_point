import axios, { type AxiosInstance } from 'axios';
import { getUserAuthToken } from '~/services/auth.server';

const API_URL = process.env.API_URL;

/**
 * Creates an Axios API client instance with the user's authentication token.
 * The token is retrieved from the user's session and attached to the Authorization header.
 *
 * @param request The incoming Remix request.
 * @returns A configured AxiosInstance with the base URL and authentication headers.
 */
export async function createApiClient(request: Request): Promise<AxiosInstance> {
  const token = await getUserAuthToken(request);

  const apiClient = axios.create({
    baseURL: API_URL,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  apiClient.interceptors.request.use(
    (config) => {
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  return apiClient;
}
