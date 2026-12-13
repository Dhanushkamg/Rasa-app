import { AxiosError, AxiosInstance, create, isAxiosError } from 'axios';

/**
 * Creates a configured Axios instance with a base URL and sensible timeout.
 */
export function createApiClient(baseURL: string, timeoutMs = 12000): AxiosInstance {
  return create({
    baseURL,
    timeout: timeoutMs,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  });
}

/**
 * Returns true when an error was caused by connectivity loss rather than an HTTP response.
 */
export function isNetworkError(error: unknown): boolean {
  return isAxiosError(error) && !error.response;
}

/**
 * Extracts a user-friendly error message from an unknown API or network error.
 */
export function getApiErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (isAxiosError(error)) {
    const axiosError = error as AxiosError<{ message?: string; error?: string }>;
    if (axiosError.code === 'ECONNABORTED') {
      return 'Request timed out. Please check your connection and try again.';
    }
    if (!axiosError.response) {
      return 'Network error. Please check your internet connection.';
    }
    const serverMessage = axiosError.response.data?.message ?? axiosError.response.data?.error;
    if (serverMessage && typeof serverMessage === 'string') {
      return serverMessage;
    }
    return `Request failed with status ${axiosError.response.status}.`;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}
