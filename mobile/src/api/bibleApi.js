/**
 * Bible API client with device cache: first read from cache, then from backend.
 * All Bible responses are stored locally so the next request is instant.
 */
import { API_BASE_URL } from './config';
import { cacheKeys, getCached, setCached } from './bibleCache';

async function fetchBible(path) {
  const url = `${API_BASE_URL}${path}`;
  const res = await fetch(url, { headers: { 'Content-Type': 'application/json' } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

/**
 * Get list of books. Returns cached data if available, otherwise fetches and caches.
 */
export async function getBooks() {
  const key = cacheKeys.books();
  const cached = await getCached(key);
  if (cached != null) return cached;
  const data = await fetchBible('/api/bible/books');
  await setCached(key, data);
  return data;
}

/**
 * Get one book by id. Returns cached data if available.
 */
export async function getBook(bookId) {
  const key = cacheKeys.book(bookId);
  const cached = await getCached(key);
  if (cached != null) return cached;
  const data = await fetchBible(`/api/bible/books/${encodeURIComponent(bookId)}`);
  await setCached(key, data);
  return data;
}

/**
 * Get one chapter. Returns cached data if available.
 */
export async function getChapter(bookId, chapterNumber) {
  const key = cacheKeys.chapter(bookId, chapterNumber);
  const cached = await getCached(key);
  if (cached != null) return cached;
  const data = await fetchBible(
    `/api/bible/books/${encodeURIComponent(bookId)}/chapters/${encodeURIComponent(chapterNumber)}`
  );
  await setCached(key, data);
  return data;
}

export const bibleApi = {
  getBooks,
  getBook,
  getChapter,
};
