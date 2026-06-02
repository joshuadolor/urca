/**
 * Rosary text-to-speech — works on iOS, Android, and web via expo-speech.
 */
import { Platform } from 'react-native';
import * as Speech from 'expo-speech';

/** iOS AVSpeech rate is slower at the same numeric value than Android TTS. */
const SPEECH_RATE = Platform.select({
  ios: 0.48,
  android: 0.9,
  default: 1,
});

const SPEECH_LANGUAGE = 'en-US';

export function formatPrayerForSpeech(prayerName, text) {
  const body = String(text || '')
    .replace(/\s*\n+\s*/g, '. ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  if (!body) return '';
  return prayerName ? `${prayerName}. ${body}` : body;
}

export async function stopRosarySpeech() {
  try {
    await Speech.stop();
  } catch (_) {
    /* no-op if engine unavailable */
  }
}

/**
 * Stop any queued speech, then read the prayer aloud.
 * Always call stop first — required on Android to avoid queueing over itself.
 */
export async function speakRosaryPrayer(prayerName, text, callbacks = {}) {
  const utterance = formatPrayerForSpeech(prayerName, text);
  if (!utterance) return;

  await stopRosarySpeech();

  Speech.speak(utterance, {
    language: SPEECH_LANGUAGE,
    pitch: 1,
    rate: SPEECH_RATE,
    onStart: () => callbacks.onStart?.(),
    onDone: () => callbacks.onDone?.(),
    onStopped: () => callbacks.onStopped?.(),
    onError: () => callbacks.onError?.(),
  });
}

export async function isRosarySpeaking() {
  try {
    return Speech.isSpeakingAsync();
  } catch (_) {
    return false;
  }
}
