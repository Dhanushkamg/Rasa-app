import {
  AuthUser,
  LoginRequest,
  LoginResult,
  RegisterRequest,
  RegisterResult,
} from '@/features/auth/types';
import { createApiClient, getApiErrorMessage } from './apiClient';

const DUMMY_JSON_BASE_URL = 'https://dummyjson.com';

const authClient = createApiClient(DUMMY_JSON_BASE_URL);

interface DummyJsonLoginResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
  accessToken: string;
  refreshToken: string;
}

interface DummyJsonMeResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
}

interface DummyJsonRegisterResponse {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
}

/**
 * Authenticates a user against DummyJSON and returns the user profile and tokens.
 */
export async function loginWithDummyJson(credentials: LoginRequest): Promise<LoginResult> {
  try {
    const { data } = await authClient.post<DummyJsonLoginResponse>('/auth/login', {
      username: credentials.username.trim(),
      password: credentials.password,
      expiresInMins: 60,
    });

    return {
      user: {
        id: data.id,
        username: data.username,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        image: data.image,
      },
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    };
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Invalid username or password.'));
  }
}

/**
 * Fetches the authenticated user's profile using a stored access token.
 */
export async function fetchCurrentUser(accessToken: string): Promise<AuthUser> {
  try {
    const { data } = await authClient.get<DummyJsonMeResponse>('/auth/me', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    return {
      id: data.id,
      username: data.username,
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      image: data.image,
    };
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Session expired. Please sign in again.'));
  }
}

/**
 * Simulates user registration via DummyJSON's /users/add endpoint.
 */
export async function registerWithDummyJson(payload: RegisterRequest): Promise<RegisterResult> {
  try {
    const { data } = await authClient.post<DummyJsonRegisterResponse>('/users/add', {
      firstName: payload.firstName.trim(),
      lastName: payload.lastName.trim(),
      username: payload.username.trim(),
      email: payload.email.trim(),
      password: payload.password,
    });

    return {
      id: data.id,
      username: data.username,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
    };
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Registration failed. Please try again.'));
  }
}
