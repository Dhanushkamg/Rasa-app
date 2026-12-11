import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { AuthUser } from '@/features/auth/types';

const AUTH_TOKEN_KEY = 'rasa_auth_token';
const AUTH_USER_KEY = 'rasa_auth_user';

const isWeb = Platform.OS === 'web';

/**
 * Stores the auth token securely in iOS Keychain / Android Keystore via expo-secure-store.
 * AsyncStorage/MMKV are never used for auth tokens.
 */
export async function saveAuthToken(token: string): Promise<void> {
  if (isWeb) {
    sessionStorage.setItem(AUTH_TOKEN_KEY, token);
    return;
  }
  await SecureStore.setItemAsync(AUTH_TOKEN_KEY, token, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function getAuthToken(): Promise<string | null> {
  if (isWeb) {
    return sessionStorage.getItem(AUTH_TOKEN_KEY);
  }
  return SecureStore.getItemAsync(AUTH_TOKEN_KEY);
}

export async function deleteAuthToken(): Promise<void> {
  if (isWeb) {
    sessionStorage.removeItem(AUTH_TOKEN_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
}

export async function saveAuthUser(user: AuthUser): Promise<void> {
  const serialized = JSON.stringify(user);
  if (isWeb) {
    sessionStorage.setItem(AUTH_USER_KEY, serialized);
    return;
  }
  await SecureStore.setItemAsync(AUTH_USER_KEY, serialized, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function getAuthUser(): Promise<AuthUser | null> {
  const raw = isWeb
    ? sessionStorage.getItem(AUTH_USER_KEY)
    : await SecureStore.getItemAsync(AUTH_USER_KEY);

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export async function clearAuthSession(): Promise<void> {
  await Promise.all([
    deleteAuthToken(),
    isWeb
      ? Promise.resolve(sessionStorage.removeItem(AUTH_USER_KEY))
      : SecureStore.deleteItemAsync(AUTH_USER_KEY),
  ]);
}
