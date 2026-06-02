/**
 * API base URL from env; no secrets in code.
 * Resolved via app.config extra (reliable in Expo) with EXPO_PUBLIC_API_URL fallback.
 */
import { Platform } from 'react-native';
import Constants from 'expo-constants';

function normalizeBaseUrl(url) {
  return String(url || '').trim().replace(/\/$/, '');
}

function defaultLocalApiUrl() {
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:8020';
  }
  return 'http://localhost:8020';
}

function resolveApiBaseUrl() {
  const fromExtra = Constants.expoConfig?.extra?.apiUrl;
  if (fromExtra) return normalizeBaseUrl(fromExtra);

  const fromEnv =
    typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_API_URL
      ? process.env.EXPO_PUBLIC_API_URL
      : '';
  if (fromEnv) {
    let url = normalizeBaseUrl(fromEnv);
    if (Platform.OS === 'android' && /localhost|127\.0\.0\.1/.test(url)) {
      url = url.replace('localhost', '10.0.2.2').replace('127.0.0.1', '10.0.2.2');
    }
    return url;
  }

  return defaultLocalApiUrl();
}

export const API_BASE_URL = resolveApiBaseUrl();
