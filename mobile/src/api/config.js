/**
 * API base URL from env; no secrets in code.
 * For Expo: use EXPO_PUBLIC_API_URL or default to local backend.
 */
const getApiUrl = () => {
  if (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL.replace(/\/$/, '');
  }
  return 'http://localhost:8020';
};

export const API_BASE_URL = getApiUrl();
