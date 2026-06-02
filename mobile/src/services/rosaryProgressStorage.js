import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocalDateString } from '../api/client';

const KEY = '@urca/rosary-progress';

export async function loadRosaryProgress() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function saveRosaryProgress({ stepIndex, setId }) {
  try {
    await AsyncStorage.setItem(
      KEY,
      JSON.stringify({
        date: getLocalDateString(),
        stepIndex,
        setId,
      })
    );
  } catch (_) {}
}

export async function clearRosaryProgress() {
  try {
    await AsyncStorage.removeItem(KEY);
  } catch (_) {}
}
