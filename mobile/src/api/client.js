import { API_BASE_URL } from './config';

async function request(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  const res = await fetch(url, { ...options, headers });
  let data = {};
  if (res.status !== 204) {
    const text = await res.text();
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = {};
      }
    }
  }
  if (!res.ok) {
    const err = new Error(data.message || 'Request failed');
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

/** Local date YYYY-MM-DD so dashboard uses the user's day (rosary subtitle, etc.). */
export function getLocalDateString() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const dashboardApi = {
  get: () => {
    const date = getLocalDateString();
    return request(`/api/dashboard?date=${encodeURIComponent(date)}`);
  },
};

export const faqApi = {
  getTopics: () => request('/api/faq/topics'),
  getQuestions: (topicId) =>
    request(`/api/faq/questions${topicId ? `?topicId=${encodeURIComponent(topicId)}` : ''}`),
  getQuestion: (idOrSlug) => request(`/api/faq/questions/${encodeURIComponent(idOrSlug)}`),
};

export const feedbackApi = {
  submit: (body) => request('/api/feedback', { method: 'POST', body: JSON.stringify(body) }),
};

export { bibleApi } from './bibleApi';
