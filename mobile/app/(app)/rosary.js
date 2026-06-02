/**
 * Interactive Daily Rosary — bead-by-bead. Mystery text from src/data/rosaryData.js;
 * which mystery set is “today” can be refined via GET /api/liturgy/rosary-today (USCCB-backed).
 * Layout from template/interactive_daily_rosary_2/code.html.
 */
import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Modal,
  useWindowDimensions,
  ImageBackground,
  AppState,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useTheme } from '../../src/context/ThemeContext';
import {
  stopRosarySpeech,
  speakRosaryPrayer,
  isRosarySpeaking,
} from '../../src/services/rosarySpeech';
import {
  loadRosaryProgress,
  saveRosaryProgress,
  clearRosaryProgress,
} from '../../src/services/rosaryProgressStorage';
import {
  getRosaryForToday,
  buildRosarySteps,
  getDecadeLabel,
  isValidSetId,
} from '../../src/data/rosaryData';
import { BottomNav } from '../../src/components/BottomNav';
import { ChevronIcon } from '../../src/components/ChevronIcon';
import { cn } from '../../src/lib/cn';
import { API_BASE_URL } from '../../src/api/config';
import { getLocalDateString } from '../../src/api/client';

const DEFAULT_SET_ID = getRosaryForToday().setId;
const ROSARY_MEDITATION_IMAGE = require('../../assets/annunciation.png');

export default function RosaryScreen() {
  const { theme } = useTheme();
  const { width, height } = useWindowDimensions();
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
    : stepIndex < 7
      ? 'Opening Prayers'
      : 'Closing Prayers';

  const openingHailMaryStepIndices = [3, 4, 5];
  const showOpeningBeads = openingHailMaryStepIndices.includes(stepIndex);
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

  const handlePrev = () => {
    if (!isFirst) setStepIndex((i) => i - 1);
  };
  const handleNext = () => {
    if (isLast) return;
    setStepIndex((i) => i + 1);
  };
  const handleStartOver = () => {
    stopSpeaking();
    setStepIndex(0);
    setMeditationVisible(false);
    setMysteryInfoVisible(false);
    clearRosaryProgress();
  };

  const handleSpeakPrayer = async () => {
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
  };

  const isCompact = width < 380 || height < 700;

  const beadSize = 14;
  const beadGap = 14;
  const beadRingPadding = 2 * (beadSize + beadGap);
  const headerHeight = 56;
  const bottomNavHeight = 72;
  const progressHeight = 52;
  const mainVerticalPadding = isCompact ? 16 : 32;
  const panelMaxHeight = Math.min(height * (isCompact ? 0.42 : 0.38), isCompact ? 260 : 300);
  const effectiveProgressHeight = showProgressRow ? progressHeight : 0;
  const availableRingHeight =
    height -
    headerHeight -
    bottomNavHeight -
    panelMaxHeight -
    effectiveProgressHeight -
    mainVerticalPadding;
  const cardMaxSize = Math.max(
    120,
    Math.min(Math.min(width * 0.72, 280), availableRingHeight - beadRingPadding)
  );
  const ringWrapperSize = cardMaxSize + beadRingPadding;
  const showDecadeBeads = currentDecade != null && hailMaryInDecade != null;
  const activeBeadCount = showDecadeBeads ? hailMaryInDecade : 0;

  const innerRadius = (cardMaxSize * 0.75) / 2;
  const beadRingRadius = innerRadius + beadGap + beadSize / 2;
  const openingActiveCount = openingHailMaryCount;

  const beadPositions = Array.from({ length: 10 }, (_, i) => {
    const angleDeg = -90 + i * 36;
    const angleRad = (angleDeg * Math.PI) / 180;
    return {
      x: ringWrapperSize / 2 + beadRingRadius * Math.cos(angleRad) - beadSize / 2,
      y: ringWrapperSize / 2 + beadRingRadius * Math.sin(angleRad) - beadSize / 2,
    };
  });

  const openingBeadPositions = Array.from({ length: 3 }, (_, i) => {
    const angleDeg = -90 + i * 120;
    const angleRad = (angleDeg * Math.PI) / 180;
    return {
      x: ringWrapperSize / 2 + beadRingRadius * Math.cos(angleRad) - beadSize / 2,
      y: ringWrapperSize / 2 + beadRingRadius * Math.sin(angleRad) - beadSize / 2,
    };
  });

  const openingCount = 7;
  const stepsPerDecade = 13;
  const decadeCount = 5 * stepsPerDecade;
  const isOpening = stepIndex < openingCount;
  const isDecades = stepIndex >= openingCount && stepIndex < openingCount + decadeCount;
  const isClosing = stepIndex >= openingCount + decadeCount;

  return (
    <SafeAreaView
      testID="rosary-screen"
      className="min-h-0 flex-1 bg-background-light dark:bg-background-dark"
      edges={['top']}
    >
      <View className="min-h-[56px] flex-row items-center justify-between border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
        <Pressable
          testID="rosary-start-over"
          onPress={handleStartOver}
          className="min-h-[44px] min-w-[72px] items-start justify-center px-3 py-2 active:opacity-70"
          accessibilityLabel="Start over"
        >
          <Text className="text-[13px] font-semibold text-rosary dark:text-rosary-light">Start over</Text>
        </Pressable>
        <View className="flex-1 items-center px-2">
          <Text
            className="text-[10px] font-bold uppercase tracking-[2px] text-slate-500 dark:text-slate-400"
            numberOfLines={1}
          >
            {mysterySet.name}
          </Text>
          <Text className="mt-0.5 text-sm font-semibold text-rosary dark:text-rosary-light" numberOfLines={1}>
            {decadeLabel}
          </Text>
        </View>
        <Pressable
          testID="rosary-speak-prayer"
          onPress={handleSpeakPrayer}
          className={cn(
            'min-h-[44px] min-w-[44px] items-center justify-center rounded-full p-2 active:opacity-70',
            isSpeaking && 'bg-rosary-fill/15 dark:bg-rosary-fill-dark/20'
          )}
          accessibilityRole="button"
          accessibilityLabel={isSpeaking ? 'Stop reading prayer' : 'Read prayer aloud'}
          accessibilityState={{ selected: isSpeaking }}
        >
          <MaterialIcons
            name={isSpeaking ? 'volume-off' : 'volume-up'}
            size={24}
            color={isSpeaking ? theme.rosaryFill : theme.textSecondary}
          />
        </Pressable>
      </View>

      <View className="min-h-0 flex-1">
        <View
          className={cn(
            'min-h-0 flex-1 items-center justify-between px-4',
            isCompact ? 'py-2' : 'py-4'
          )}
        >
          <View className="absolute inset-0 bg-white opacity-50 dark:bg-slate-900" />
          <View
            className="min-h-0 w-full flex-1 items-center justify-center overflow-hidden"
            style={{ maxHeight: Math.max(availableRingHeight, 120) }}
          >
            <View
              className="relative items-center justify-center"
              style={{ width: ringWrapperSize, height: ringWrapperSize }}
            >
              {showDecadeBeads &&
                beadPositions.map((pos, i) => (
                  <View
                    key={`decade-${i}`}
                    className="absolute"
                    style={{
                      left: pos.x,
                      top: pos.y,
                      width: beadSize,
                      height: beadSize,
                      borderRadius: beadSize / 2,
                      backgroundColor: i < activeBeadCount ? theme.rosaryFill : theme.border,
                    }}
                  />
                ))}
              {showOpeningBeads &&
                openingBeadPositions.map((pos, i) => (
                  <View
                    key={`opening-${i}`}
                    className="absolute"
                    style={{
                      left: pos.x,
                      top: pos.y,
                      width: beadSize,
                      height: beadSize,
                      borderRadius: beadSize / 2,
                      backgroundColor: i < openingActiveCount ? theme.rosaryFill : theme.border,
                    }}
                  />
                ))}
              <Pressable
                disabled={!mystery}
                onPress={() => mystery && setMysteryInfoVisible(true)}
                accessibilityRole={mystery ? 'button' : undefined}
                accessibilityLabel={mystery ? `About ${mystery.name}` : undefined}
                className="absolute items-center justify-center active:opacity-80"
                style={{
                  width: cardMaxSize,
                  height: cardMaxSize,
                  left: (ringWrapperSize - cardMaxSize) / 2,
                  top: (ringWrapperSize - cardMaxSize) / 2,
                }}
              >
                <View className="h-[75%] w-[75%] overflow-hidden rounded-full border-[6px] border-slate-200 dark:border-slate-700">
                  <View className="flex-1 overflow-hidden">
                    <ImageBackground
                      source={ROSARY_MEDITATION_IMAGE}
                      className="absolute inset-0"
                      resizeMode="cover"
                      accessibilityLabel="Meditation"
                    />
                    <View className="absolute inset-0 justify-center bg-black/50 p-5">
                      {mystery ? (
                        <>
                          <Text
                            className={cn(
                              'text-center font-bold text-white',
                              cardMaxSize < 150 ? 'text-[11px] leading-[14px]' : 'text-base'
                            )}
                          >
                            {mystery.name}
                          </Text>
                          {cardMaxSize >= 140 && (
                            <Text className="mt-1.5 text-center text-[9px] font-medium text-white/75">
                              Tap for more info
                            </Text>
                          )}
                        </>
                      ) : (
                        <Text
                          className={cn(
                            'text-center font-bold text-white',
                            cardMaxSize < 150 ? 'text-[11px] leading-[14px]' : 'text-base'
                          )}
                          numberOfLines={2}
                        >
                          {step?.prayerName || '—'}
                        </Text>
                      )}
                    </View>
                  </View>
                </View>
              </Pressable>
            </View>
          </View>

          {showProgressRow ? (
            <View className="mt-2 w-full max-w-[280px] shrink-0 flex-row items-center justify-center gap-6 py-1">
              <View className="min-w-[72px] items-center">
                <Text className="min-h-[24px] text-xl font-bold leading-6 text-rosary dark:text-rosary-light">
                  {progressHailMary}
                </Text>
                <Text className="mt-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Hail Marys
                </Text>
              </View>
              {progressDecade != null ? (
                <>
                  <View className="h-8 w-px bg-slate-200 dark:bg-slate-700" />
                  <View className="min-w-[72px] items-center">
                    <Text className="min-h-[24px] text-xl font-bold leading-6 text-slate-900 dark:text-slate-100">
                      {progressDecade}
                    </Text>
                    <Text className="mt-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Decades
                    </Text>
                  </View>
                </>
              ) : null}
            </View>
          ) : null}
        </View>

        <View
          className={cn(
            'shrink-0 rounded-t-[40px] border-t border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900',
            isCompact ? 'px-4 pb-4 pt-4' : 'px-6 pb-6 pt-6'
          )}
          style={{ maxHeight: panelMaxHeight }}
        >
          <View className="min-h-0 w-full max-w-[400] flex-1 self-center">
            <View className="mb-3 flex-row gap-2">
              {[1, 2, 3].map((i) => {
                const active =
                  (i === 1 && isOpening) || (i === 2 && isDecades) || (i === 3 && isClosing);
                return (
                  <View
                    key={i}
                    className={cn(
                      'h-1 flex-1 rounded-sm',
                      active ? 'bg-rosary-fill dark:bg-rosary-fill-dark' : 'bg-slate-200 dark:bg-slate-700'
                    )}
                  />
                );
              })}
            </View>
            <Text className="mb-2 text-center text-[10px] font-bold uppercase tracking-[2px] text-rosary dark:text-rosary-light">
              {step?.prayerName || '—'}
            </Text>
            <ScrollView className="min-h-[56px] flex-1" contentContainerClassName="flex-grow px-1 py-1">
              <Text
                className={cn(
                  'text-center text-slate-900 dark:text-slate-100',
                  isCompact ? 'text-base leading-6' : 'text-lg leading-7'
                )}
              >
                {step?.text || ''}
              </Text>
            </ScrollView>
            <View className="mt-3 w-full flex-row items-center gap-2.5">
              <Pressable
                onPress={handlePrev}
                disabled={isFirst}
                className={cn(
                  'shrink-0 items-center justify-center rounded-2xl bg-slate-200 active:opacity-70 dark:bg-slate-700',
                  isCompact ? 'h-12 w-12 rounded-[14px]' : 'h-14 w-14',
                  isFirst && 'opacity-40'
                )}
                accessibilityLabel="Previous bead"
              >
                <ChevronIcon direction="left" size={28} color={theme.textSecondary} />
              </Pressable>
              <Pressable
                testID="rosary-next-bead"
                onPress={handleNext}
                disabled={isLast}
                className={cn(
                  'min-w-0 flex-1 flex-row items-center justify-center gap-0.5 rounded-2xl bg-rosary-fill dark:bg-rosary-fill-dark active:opacity-80',
                  isCompact ? 'h-12 rounded-[14px] px-3' : 'h-14 px-4',
                  isLast && 'opacity-60'
                )}
              >
                <Text
                  className={cn(
                    'text-center font-bold text-white',
                    isCompact ? 'text-sm' : 'text-base'
                  )}
                  numberOfLines={1}
                >
                  {isLast ? 'Done' : 'Next Bead'}
                </Text>
                {!isLast ? <ChevronIcon direction="right" size={isCompact ? 20 : 22} color="#ffffff" /> : null}
              </Pressable>
            </View>
            <Pressable
              testID="rosary-view-meditation"
              onPress={() => setMeditationVisible(true)}
              className="mt-1 max-w-full self-center py-1.5 active:opacity-70"
            >
              <Text
                className="text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                numberOfLines={1}
              >
                View Meditation Text
              </Text>
            </Pressable>
          </View>
        </View>
      </View>

      <Modal
        visible={mysteryInfoVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMysteryInfoVisible(false)}
      >
        <Pressable
          className="flex-1 justify-center bg-black/50 p-6"
          onPress={() => setMysteryInfoVisible(false)}
        >
          <View
            onStartShouldSetResponder={() => true}
            className="max-h-[80%] rounded-xl bg-white p-6 dark:bg-slate-900"
          >
            <ScrollView showsVerticalScrollIndicator className="max-h-[360px]">
              <Text className="mb-3 text-lg font-bold text-slate-900 dark:text-slate-100">
                {mystery?.name}
              </Text>
              {mystery?.feast ? (
                <View className="mb-4 rounded-lg border border-slate-200 bg-background-light p-3.5 dark:border-slate-700 dark:bg-background-dark">
                  <Text className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Feast day
                  </Text>
                  <Text className="text-[15px] font-semibold leading-[22px] text-rosary dark:text-rosary-light">
                    {mystery.feast.feastName}
                  </Text>
                  {mystery.feastDate ? (
                    <Text className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100">
                      {mystery.feastDate}
                    </Text>
                  ) : mystery.feast.moveableNote ? (
                    <Text className="mt-1.5 text-sm leading-5 text-slate-600 dark:text-slate-300">
                      {mystery.feast.moveableNote}
                    </Text>
                  ) : null}
                </View>
              ) : null}
              {mystery?.description ? (
                <>
                  <Text className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    About this mystery
                  </Text>
                  <Text className="mb-3 text-[15px] leading-[22px] text-slate-900 dark:text-slate-100">
                    {mystery.description}
                  </Text>
                </>
              ) : null}
              {mystery?.fruitOfMystery ? (
                <Text className="text-sm text-slate-500 dark:text-slate-400">
                  <Text className="font-semibold text-slate-700 dark:text-slate-300">Fruit of the mystery: </Text>
                  {mystery.fruitOfMystery}
                </Text>
              ) : null}
            </ScrollView>
            <Pressable
              onPress={() => setMysteryInfoVisible(false)}
              className="mt-5 items-center rounded-lg bg-slate-200 py-3 active:opacity-70 dark:bg-slate-700"
            >
              <Text className="text-base font-semibold text-slate-900 dark:text-slate-100">Close</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>

      <Modal visible={meditationVisible} transparent animationType="fade">
        <Pressable
          className="flex-1 justify-center bg-black/50 p-6"
          onPress={() => setMeditationVisible(false)}
        >
          <View
            onStartShouldSetResponder={() => true}
            className="rounded-xl bg-white p-6 dark:bg-slate-900"
          >
            <Text className="mb-2 text-lg font-bold text-slate-900 dark:text-slate-100">
              {mystery ? `Meditation: ${mystery.name}` : 'Meditation'}
            </Text>
            {mystery?.fruitOfMystery ? (
              <Text className="mb-2 text-sm text-slate-500 dark:text-slate-400">
                Fruit of the mystery: {mystery.fruitOfMystery}
              </Text>
            ) : null}
            {mystery?.description ? (
              <Text className="mb-2.5 text-[15px] leading-[22px] text-slate-500 dark:text-slate-400">
                {mystery.description}
              </Text>
            ) : null}
            {mystery?.scriptureRef ? (
              <Text className="mb-1.5 text-[13px] font-medium text-slate-500 dark:text-slate-400">
                {mystery.scriptureRef}
              </Text>
            ) : null}
            {mystery?.scriptureQuote ? (
              <Text className="text-base italic text-slate-900 dark:text-slate-100">
                "{mystery.scriptureQuote}"
              </Text>
            ) : null}
            <Pressable
              onPress={() => setMeditationVisible(false)}
              className="mt-5 items-center rounded-lg bg-slate-200 py-3 active:opacity-70 dark:bg-slate-700"
            >
              <Text className="text-base font-semibold text-slate-900 dark:text-slate-100">Close</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>

      <BottomNav activeTab="rosary" />
    </SafeAreaView>
  );
}
