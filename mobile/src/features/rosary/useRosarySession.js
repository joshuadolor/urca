import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { AppState } from 'react-native';
import { stopRosarySpeech, isRosarySpeaking } from '../../services/rosarySpeech';
import {
  loadRosaryProgress,
  saveRosaryProgress,
  clearRosaryProgress,
} from '../../services/rosaryProgressStorage';
import {
  getRosaryForToday,
  buildRosarySteps,
  getDecadeLabel,
  getSignOfTheCrossInfo,
  isValidSetId,
} from '../../data/rosaryData';
import { isSignOfTheCrossStep } from './rosaryCenterDisc';
import {
  speakRosaryStepAloud,
  getMysteryAnnouncementForStep,
} from './rosaryMysteryAnnouncement';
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
  const [prayerInfoVisible, setPrayerInfoVisible] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoMode, setAutoMode] = useState(false);
  const speakRequestRef = useRef(0);
  const autoModeRef = useRef(false);
  const ignoreNextPressRef = useRef(false);

  const stopSpeaking = useCallback(async () => {
    speakRequestRef.current += 1;
    await stopRosarySpeech();
    setIsSpeaking(false);
  }, []);

  const disableAutoMode = useCallback(() => {
    autoModeRef.current = false;
    setAutoMode(false);
  }, []);

  const enableAutoMode = useCallback(() => {
    if (autoModeRef.current) return;
    autoModeRef.current = true;
    setAutoMode(true);
  }, []);

  useEffect(() => () => {
    stopRosarySpeech();
  }, []);

  const { steps, mysterySet } = useMemo(() => buildRosarySteps(setId), [setId]);
  const step = steps[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex >= steps.length - 1;

  useEffect(() => {
    if (autoModeRef.current) return;
    stopSpeaking();
  }, [stepIndex, stopSpeaking]);

  useEffect(() => {
    if (!autoMode) return;

    const currentStep = steps[stepIndex];
    const requestId = ++speakRequestRef.current;
    let cancelled = false;

    const isActive = () =>
      !cancelled && requestId === speakRequestRef.current && autoModeRef.current;

    const endAuto = () => {
      disableAutoMode();
      setIsSpeaking(false);
    };

    const advance = () => {
      if (!autoModeRef.current) return;
      if (stepIndex >= steps.length - 1) {
        endAuto();
        return;
      }
      setStepIndex((i) => i + 1);
    };

    const hasSpeech =
      getMysteryAnnouncementForStep(currentStep, stepIndex, steps, mysterySet) ||
      String(currentStep?.text || '').trim();

    if (!hasSpeech) {
      advance();
      return;
    }

    setIsSpeaking(true);

    speakRosaryStepAloud(
      { step: currentStep, stepIndex, steps, mysterySet },
      {
        isActive,
        onStart: () => {
          if (isActive()) setIsSpeaking(true);
        },
        onDone: () => {
          if (!isActive()) return;
          setIsSpeaking(false);
          advance();
        },
        onStopped: () => {
          if (!cancelled && requestId === speakRequestRef.current) endAuto();
        },
        onError: () => {
          if (!cancelled && requestId === speakRequestRef.current) endAuto();
        },
      }
    );

    return () => {
      cancelled = true;
      speakRequestRef.current += 1;
      stopRosarySpeech();
    };
  }, [autoMode, stepIndex, steps, mysterySet, disableAutoMode]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState !== 'active') {
        disableAutoMode();
        stopSpeaking();
      }
    });
    return () => sub.remove();
  }, [stopSpeaking, disableAutoMode]);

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

  useEffect(() => {
    if (!progressHydrated || steps.length === 0) return;
    setStepIndex((i) => Math.min(i, steps.length - 1));
  }, [steps.length, progressHydrated]);

  useEffect(() => {
    if (!progressHydrated) return;
    saveRosaryProgress({ stepIndex, setId });
  }, [stepIndex, setId, progressHydrated]);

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

  const isSignOfCross = isSignOfTheCrossStep(step);
  const signOfCrossInfo = useMemo(
    () => (isSignOfCross ? getSignOfTheCrossInfo() : null),
    [isSignOfCross]
  );
  const centerDiscTappable = Boolean(mystery || signOfCrossInfo);

  useEffect(() => {
    setMysteryInfoVisible(false);
    setPrayerInfoVisible(false);
  }, [stepIndex]);

  const decadeCount = 5 * STEPS_PER_DECADE;
  const isOpening = stepIndex < OPENING_STEP_COUNT;
  const isDecades = stepIndex >= OPENING_STEP_COUNT && stepIndex < OPENING_STEP_COUNT + decadeCount;
  const isClosing = stepIndex >= OPENING_STEP_COUNT + decadeCount;

  const handlePrev = useCallback(() => {
    disableAutoMode();
    stopSpeaking();
    if (!isFirst) setStepIndex((i) => i - 1);
  }, [isFirst, disableAutoMode, stopSpeaking]);

  const handleNext = useCallback(() => {
    if (ignoreNextPressRef.current) return;
    if (autoModeRef.current) {
      disableAutoMode();
      stopSpeaking();
      return;
    }
    if (isLast) return;
    setStepIndex((i) => i + 1);
  }, [isLast, disableAutoMode, stopSpeaking]);

  const handleNextLongPress = useCallback(() => {
    if (isLast) return;
    ignoreNextPressRef.current = true;
    setTimeout(() => {
      ignoreNextPressRef.current = false;
    }, 500);
    enableAutoMode();
  }, [isLast, enableAutoMode]);

  const handleStartOver = useCallback(() => {
    disableAutoMode();
    stopSpeaking();
    setStepIndex(0);
    setMeditationVisible(false);
    setMysteryInfoVisible(false);
    setPrayerInfoVisible(false);
    clearRosaryProgress();
  }, [stopSpeaking, disableAutoMode]);

  const handleCenterDiscPress = useCallback(() => {
    if (mystery) setMysteryInfoVisible(true);
    else if (signOfCrossInfo) setPrayerInfoVisible(true);
  }, [mystery, signOfCrossInfo]);

  const handleSpeakPrayer = useCallback(async () => {
    const hasSpeech =
      getMysteryAnnouncementForStep(step, stepIndex, steps, mysterySet) ||
      String(step?.text || '').trim();
    if (!hasSpeech) return;

    if (autoModeRef.current) {
      disableAutoMode();
      await stopSpeaking();
      return;
    }

    if (isSpeaking || (await isRosarySpeaking())) {
      await stopSpeaking();
      return;
    }

    const requestId = ++speakRequestRef.current;
    let cancelled = false;
    setIsSpeaking(true);

    speakRosaryStepAloud(
      { step, stepIndex, steps, mysterySet },
      {
        isActive: () => !cancelled && requestId === speakRequestRef.current,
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
      }
    );
  }, [step, stepIndex, steps, mysterySet, isSpeaking, stopSpeaking, disableAutoMode]);

  return {
    mysterySet,
    step,
    stepIndex,
    mystery,
    decadeLabel,
    isFirst,
    isLast,
    isSpeaking,
    autoMode,
    meditationVisible,
    setMeditationVisible,
    mysteryInfoVisible,
    setMysteryInfoVisible,
    prayerInfoVisible,
    setPrayerInfoVisible,
    signOfCrossInfo,
    centerDiscTappable,
    handleCenterDiscPress,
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
    handleNextLongPress,
    handleStartOver,
    handleSpeakPrayer,
  };
}
