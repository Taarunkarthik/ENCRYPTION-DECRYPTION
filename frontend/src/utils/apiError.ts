import axios from 'axios';

interface ApiErrorPayload {
  error?: string;
  message?: string;
}

/**
 * Extracts a human-readable message from an unknown error thrown by an API call.
 */
export const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorPayload | string | undefined;
    if (typeof data === 'string' && data.trim()) return data;
    if (data && typeof data === 'object') {
      const message = data.error || data.message;
      if (message) return message;
    }
    return error.message || fallback;
  }

  if (error instanceof Error && error.message) return error.message;
  return fallback;
};
