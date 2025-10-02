import axios from 'axios';
import { redirect } from 'react-router';
import { authSessionStorage } from '~/services/session.server';
import { API_ENDPOINTS } from '~/constants/endpoints';
// User registration data type for API requests
export interface RegisterUserData {
  email: string;
  firstName: string;
  lastName: string;
  username: string;
  password: string;
  privacyPolicy: boolean;
  cookiePolicy: boolean;
  termsAndConditions: boolean;
  passwordConfirmed: string;
}

/**
 * JWT payload interface
 */
interface JWTPayload {
  sub?: string;
  iat?: number;
  exp?: number;
  [key: string]: unknown;
}

/**
 * Decodes a JWT token without verification (for client-side use)
 * @param token The JWT token to decode
 * @returns The decoded payload or null if invalid
 */
export function decodeJWT(token: string): JWTPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }

    const payload = parts[1];
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decoded);
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
}

/**
 * Retrieves the access token from the user's session.
 * @param request The incoming Remix request.
 * @returns The access token or null if it doesn't exist.
 */
export async function getUserAuthToken(request: Request): Promise<string | null> {
  const session = await authSessionStorage.getSession(request.headers.get('Cookie'));
  const token = session.get('accessToken');
  return typeof token === 'string' ? token : null;
}

/**
 * Requires the user to be authenticated.
 * If not authenticated, redirects to /login.
 * If authenticated, returns the authentication token.
 * @param request The incoming Remix request.
 * @param redirectTo The URL to redirect to if not authenticated (optional).
 * @returns The authentication token.
 * @throws {Response} A redirect if the user is not authenticated.
 */
export async function requireUserAuthToken(
  request: Request,
  redirectTo = '/auth/login'
): Promise<string> {
  const token = await getUserAuthToken(request);

  if (!token) {
    throw redirect(redirectTo);
  }

  return token;
}

/**
 * Checks if user is authenticated without redirecting
 * @param request The incoming Remix request.
 * @returns true if authenticated, false otherwise
 */
export async function isUserAuthenticated(request: Request): Promise<boolean> {
  const token = await getUserAuthToken(request);
  return !!token;
}

export async function redirectToDashboard(request: Request): Promise<void> {
  const token = await getUserAuthToken(request);
  if (token) {
    throw redirect('/dashboard');
  }
}

/**
 * Authenticates a user with username and password.
 * @param username The user's username.
 * @param password The user's password.
 * @returns The JWT token if authentication is successful.
 * @throws Error if authentication fails.
 */
export async function authenticateUser(username: string, password: string): Promise<string> {
  const apiClient = axios.create({
    baseURL: process.env.API_URL,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  try {
    const response = await apiClient.post(API_ENDPOINTS.users.login, {
      username,
      password,
    });

    return response.data?.jwt;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      throw new Error('Please verify your credentials and try again');
    }
    throw new Error('Authentication failed. Please try again.');
  }
}

/**
 * Registers a new user with the provided information.
 * @param userData The user registration data.
 * @returns Promise<void> if registration is successful.
 * @throws Error if registration fails.
 */
export async function registerUser(userData: RegisterUserData): Promise<void> {
  const apiClient = axios.create({
    baseURL: process.env.API_URL,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  try {
    const response = await apiClient.post(API_ENDPOINTS.users.create, userData);

    // Check if the response indicates success
    if (response.status !== 200 && response.status !== 201) {
      throw new Error('Registration failed');
    }

    return;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 409) {
        throw new Error('Username or email already exists');
      }
      if (error.response?.status === 400) {
        throw new Error('Invalid registration data');
      }
      if (error.response?.status === 422) {
        throw new Error('Validation error: Please check your input data');
      }
    }
    throw new Error('Registration failed. Please try again.');
  }
}

/**
 * Creates a user session with the provided JWT token.
 * @param request The incoming request.
 * @param token The JWT token to store in the session.
 * @returns A redirect response with the session cookie.
 */
export async function createUserSession(request: Request, token: string): Promise<Response> {
  const session = await authSessionStorage.getSession(request.headers.get('Cookie'));
  session.set('accessToken', token);

  return redirect('/dashboard', {
    headers: {
      'Set-Cookie': await authSessionStorage.commitSession(session),
    },
  });
}
