import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { AppState } from 'react-native';
import {
  stopRosarySpeech,
  speakRosaryPrayer,
  isRosarySpeaking,
} from '../../services/rosarySpeech';
import {
  loadRosaryProgress,
  saveRosaryProgress,
  clearRosaryProgress,
} from '../../services/rosaryProgressStorage';
import {
  getRosaryForToday,
  buildRosarySteps,
  getDecadeLabel,
  isValidSetId,
} from '../../data/rosaryData';
import { API_BASE_URL } from '../../api/config';
import { getLocalDateString } from '../../api/client';

const DEFAULT_SET_ID = getRosaryForToday().setId;
const OPENING_HAIL_MARY_STEP_INDICES = [3, 4, 5];
const OPENING_STEP_COUNT = 7;
const STEPS_PER_DECADE = 13;

export function useRosarySession() {
  const [setId, setSetId] = useState(DEFAULT_SET_ID);
  const [stepIndex, setStepIndex] = useState(0);
  const [progressHydrated, setProgressHydrated] = useState(false);
  const [meditationVisible, setMeditationVisible] = useState(false);
  const [mysteryInfoVisible, setMysteryInfoVisible] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const speakRequestRef = useRef(0);

  const stopSpeaking = useCallback(async () => {
    speakRequestRef.current += 1;
    await stopRosarySpeech();
    setIsSpeaking(false);
  }, []);

  useEffect(() => () => {
    stopRosarySpeech();
  }, []);

  useEffect(() => {
    stopSpeaking();
  }, [stepIndex, stopSpeaking]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState !== 'active') stopSpeaking();
    });
    return () => sub.remove();
  }, [stopSpeaking]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const saved = await loadRosaryProgress();
      const today = getLocalDateString();
      if (
        !cancelled &&
        saved?.date === today &&
        Number.isInteger(saved.stepIndex) &&
        saved.stepIndex >= 0
      ) {
        setStepIndex(saved.stepIndex);
      }
      if (!cancelled) setProgressHydrated(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const date = getLocalDateString();
        const res = await fetch(
          `${API_BASE_URL}/api/liturgy/rosary-today?date=${encodeURIComponent(date)}`
        );
        const json = await res.json();
        const id = json?.data?.setId;
        if (!cancelled && id && isValidSetId(id)) setSetId(id);
      } catch (_) {
        /* keep local weekday default */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const { steps, mysterySet } = useMemo(() => buildRosarySteps(setId), [setId]);

  useEffect(() => {
    if (!progressHydrated || steps.length === 0) return;
    setStepIndex((i) => Math.min(i, steps.length - 1));
  }, [steps.length, progressHydrated]);

  useEffect(() => {
    if (!progressHydrated) return;
    saveRosaryProgress({ stepIndex, setId });
  }, [stepIndex, setId, progressHydrated]);

  const step = steps[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === steps.length - 1;
  const currentDecade = step?.decadeOrder;
  const hailMaryInDecade = step?.hailMaryInDecade;
  const mystery = step?.mystery;

  const decadeLabel = currentDecade
    ? getDecadeLabel(currentDecade)
    : stepIndex < OPENING_STEP_COUNT
      ? 'Opening Prayers'
      : 'Closing Prayers';

  const showOpeningBeads = OPENING_HAIL_MARY_STEP_INDICES.includes(stepIndex);
  const openingHailMaryCount = showOpeningBeads ? stepIndex - 3 + 1 : 0;
  const isDecadeHailMary = hailMaryInDecade != null;
  const isDecadeTail =
    currentDecade != null &&
    (step?.prayerName === 'Glory Be' || step?.prayerName === 'Fatima Prayer');
  const showProgressRow = showOpeningBeads || isDecadeHailMary || isDecadeTail;
  const progressHailMary = showOpeningBeads
    ? `${openingHailMaryCount}/3`
    : isDecadeHailMary
      ? `${hailMaryInDecade}/10`
      : isDecadeTail
        ? '10/10'
        : null;
  const progressDecade =
    currentDecade != null && (isDecadeHailMary || isDecadeTail) ? `${currentDecade}/5` : null;

  const hasMeditationContent = Boolean(
    mystery &&
      (mystery.description ||
        mystery.fruitOfMystery ||
        mystery.scriptureRef ||
        mystery.scriptureQuote)
  );

  useEffect(() => {
    if (!hasMeditationContent) setMeditationVisible(false);
  }, [hasMeditationContent]);

  const decadeCount = 5 * STEPS_PER_DECADE;
  const isOpening = stepIndex < OPENING_STEP_COUNT;
  const isDecades = stepIndex >= OPENING_STEP_COUNT && stepIndex < OPENING_STEP_COUNT + decadeCount;
  const isClosing = stepIndex >= OPENING_STEP_COUNT + decadeCount;

  const handlePrev = useCallback(() => {
    if (!isFirst) setStepIndex((i) => i - 1);
  }, [isFirst]);

  const handleNext = useCallback(() => {
    if (isLast) return;
    setStepIndex((i) => i + 1);
  }, [isLast]);

  const handleStartOver = useCallback(() => {
    stopSpeaking();
    setStepIndex(0);
    setMeditationVisible(false);
    setMysteryInfoVisible(false);
    clearRosaryProgress();
  }, [stopSpeaking]);

  const handleSpeakPrayer = useCallback(async () => {
    const text = step?.text?.trim();
    if (!text) return;

    if (isSpeaking || (await isRosarySpeaking())) {
      await stopSpeaking();
      return;
    }

    const requestId = ++speakRequestRef.current;
    setIsSpeaking(true);

    await speakRosaryPrayer(step.prayerName, text, {
      onStart: () => {
        if (requestId === speakRequestRef.current) setIsSpeaking(true);
      },
      onDone: () => {
        if (requestId === speakRequestRef.current) setIsSpeaking(false);
      },
      onStopped: () => {
        if (requestId === speakRequestRef.current) setIsSpeaking(false);
      },
      onError: () => {
        if (requestId === speakRequestRef.current) setIsSpeaking(false);
      },
    });
  }, [step, isSpeaking, stopSpeaking]);

  return {
    mysterySet,
    step,
    mystery,
    decadeLabel,
    isFirst,
    isLast,
    isSpeaking,
    meditationVisible,
    setMeditationVisible,
    mysteryInfoVisible,
    setMysteryInfoVisible,
    hasMeditationContent,
    showOpeningBeads,
    showDecadeBeads: currentDecade != null && hailMaryInDecade != null,
    activeBeadCount: hailMaryInDecade ?? 0,
    openingActiveCount: openingHailMaryCount,
    showProgressRow,
    progressHailMary,
    progressDecade,
    isOpening,
    isDecades,
    isClosing,
    handlePrev,
    handleNext,
    handleStartOver,
    handleSpeakPrayer,
  };
}
