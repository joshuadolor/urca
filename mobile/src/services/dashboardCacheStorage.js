import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'urca_dashboard_cache_v1';

export async function readDashboardCache() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function writeDashboardCache(dashboardData) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(dashboardData));
  } catch (_) {}
}
