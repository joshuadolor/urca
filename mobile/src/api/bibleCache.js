/**
 * Persistent cache for Bible API responses. Keys stored on device only (AsyncStorage).
 * Enables cache-first loading so repeat requests don't hit the network.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFIX = '@urca/bible/';

export const cacheKeys = {
  books: () => `${PREFIX}books`,
  book: (bookId) => `${PREFIX}book:${String(bookId).toLowerCase()}`,
  chapter: (bookId, chapterNumber) =>
    `${PREFIX}chapter:${String(bookId).toLowerCase()}:${chapterNumber}`,
};

export async function getCached(key) {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw != null ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function setCached(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}
