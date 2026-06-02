import AsyncStorage from '@react-native-async-storage/async-storage';

const TOPICS_KEY = 'urca_faq_topics_v1';
const QUESTIONS_KEY = 'urca_faq_questions_v1';

export async function readFaqCache() {
  try {
    const [t, q] = await Promise.all([
      AsyncStorage.getItem(TOPICS_KEY),
      AsyncStorage.getItem(QUESTIONS_KEY),
    ]);
    if (!t || !q) return null;
    return { topics: JSON.parse(t), questions: JSON.parse(q) };
  } catch {
    return null;
  }
}

export async function writeFaqCache(topics, questions) {
  try {
    await AsyncStorage.multiSet([
      [TOPICS_KEY, JSON.stringify(topics)],
      [QUESTIONS_KEY, JSON.stringify(questions)],
    ]);
  } catch (_) {}
}
