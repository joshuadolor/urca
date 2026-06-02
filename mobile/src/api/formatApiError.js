/** Turn API JSON error payloads into a user-visible string. */
export function formatApiError(data, fallback = 'Request failed') {
  if (!data || typeof data !== 'object') return fallback;
  if (Array.isArray(data.errors) && data.errors.length) {
    return data.errors.map((e) => e.message).filter(Boolean).join(' ');
  }
  if (data.message) return data.message;
  return fallback;
}
