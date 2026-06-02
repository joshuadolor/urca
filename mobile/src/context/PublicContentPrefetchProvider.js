import React, { useEffect } from 'react';
import { AppState } from 'react-native';
import { faqApi } from '../api/client';
import { bibleApi } from '../api/bibleApi';
import { writeFaqCache } from '../services/faqCacheStorage';

/**
 * Warms public caches without login: FAQ, Bible book list (bibleApi already persists).
 * Calendar sync lives in LiturgicalCalendarProvider. Runs on launch and when app returns active.
 */
export function PublicContentPrefetchProvider({ children }) {
  useEffect(() => {
    let cancelled = false;

    const prefetch = () => {
      (async () => {
        try {
          const [topRes, qRes] = await Promise.all([
            faqApi.getTopics(),
            faqApi.getQuestions(),
          ]);
          if (cancelled) return;
          const topics = topRes?.data?.topics;
          const questions = qRes?.data?.questions;
          if (Array.isArray(topics) && Array.isArray(questions)) {
            await writeFaqCache(topics, questions);
          }
        } catch (_) {
          /* offline — keep existing disk cache */
        }
        try {
          if (!cancelled) await bibleApi.getBooks();
        } catch (_) {}
      })();
    };

    prefetch();

    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') prefetch();
    });
    return () => {
      cancelled = true;
      sub.remove();
    };
  }, []);

  return children;
}
