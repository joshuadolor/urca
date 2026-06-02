/**
 * Interactive Daily Rosary — bead-by-bead. Mystery text from src/data/rosaryData.js;
 * which mystery set is “today” can be refined via GET /api/liturgy/rosary-today (USCCB-backed).
 * Layout from template/interactive_daily_rosary_2/code.html.
 */
import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  SafeAreaView,
  useWindowDimensions,
  ImageBackground,
} from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../../src/context/ThemeContext';
import {
  getRosaryForToday,
  buildRosarySteps,
  getDecadeLabel,
  isValidSetId,
} from '../../src/data/rosaryData';
import { BottomNav } from '../../src/components/BottomNav';
import { colors, fontFamily, radius } from '../../src/theme/colors';
import { API_BASE_URL } from '../../src/api/config';
import { getLocalDateString } from '../../src/api/client';

// Default to today's set; API may override with liturgical calendar (e.g. Lent Sundays)
const DEFAULT_SET_ID = getRosaryForToday().setId;

/** Local asset: Annunciation / meditation art (template: interactive_daily_rosary_2). */
const ROSARY_MEDITATION_IMAGE = require('../../assets/annunciation.png');

export default function RosaryScreen() {
  const { theme } = useTheme();
  const { width, height } = useWindowDimensions();
  const [setId, setSetId] = useState(DEFAULT_SET_ID);
  const [stepIndex, setStepIndex] = useState(0);
  const [meditationVisible, setMeditationVisible] = useState(false);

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
  const step = steps[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === steps.length - 1;
  const currentDecade = step?.decadeOrder;
  const hailMaryInDecade = step?.hailMaryInDecade;
  const mystery = step?.mystery;

  const decadeLabel = currentDecade ? getDecadeLabel(currentDecade) : (stepIndex < 7 ? 'Opening Prayers' : 'Closing Prayers');
  const progressHailMary = hailMaryInDecade != null ? `${hailMaryInDecade}/10` : null;
  const progressDecade = currentDecade != null ? `${currentDecade}/5` : null;

  const handlePrev = () => {
    if (!isFirst) setStepIndex((i) => i - 1);
  };
  const handleNext = () => {
    if (isLast) return;
    setStepIndex((i) => i + 1);
  };

  const rosaryPrimary = '#8B5E3C'; // template primary for rosary
  const isCompact = width < 380 || height < 700;

  // Size the bead ring from both width and remaining vertical space so progress counters stay visible.
  const beadSize = 14;
  const beadGap = 14;
  const beadRingPadding = 2 * (beadSize + beadGap);
  const headerHeight = 56;
  const bottomNavHeight = 72;
  const progressHeight = 52;
  const mainVerticalPadding = isCompact ? 16 : 32;
  const panelMaxHeight = Math.min(height * (isCompact ? 0.42 : 0.38), isCompact ? 260 : 300);
  const availableRingHeight =
    height - headerHeight - bottomNavHeight - panelMaxHeight - progressHeight - mainVerticalPadding;
  const cardMaxSize = Math.max(
    120,
    Math.min(Math.min(width * 0.72, 280), availableRingHeight - beadRingPadding)
  );
  const ringWrapperSize = cardMaxSize + beadRingPadding;
  const showDecadeBeads = currentDecade != null && hailMaryInDecade != null;
  const activeBeadCount = showDecadeBeads ? hailMaryInDecade : 0;

  const innerRadius = (cardMaxSize * 0.75) / 2;
  const beadRingRadius = innerRadius + beadGap + beadSize / 2;

  // Opening: first 3 Hail Marys are at step indices 3, 4, 5 (after Sign, Creed, Our Father)
  const openingHailMaryStepIndices = [3, 4, 5];
  const showOpeningBeads = openingHailMaryStepIndices.includes(stepIndex);
  const openingActiveCount = showOpeningBeads ? stepIndex - 3 + 1 : 0; // 1, 2, or 3

  const beadPositions = Array.from({ length: 10 }, (_, i) => {
    const angleDeg = -90 + i * 36;
    const angleRad = (angleDeg * Math.PI) / 180;
    return {
      x: ringWrapperSize / 2 + beadRingRadius * Math.cos(angleRad) - beadSize / 2,
      y: ringWrapperSize / 2 + beadRingRadius * Math.sin(angleRad) - beadSize / 2,
    };
  });

  // 3 beads for opening Hail Marys (120° apart: top, lower-right, lower-left)
  const openingBeadPositions = Array.from({ length: 3 }, (_, i) => {
    const angleDeg = -90 + i * 120;
    const angleRad = (angleDeg * Math.PI) / 180;
    return {
      x: ringWrapperSize / 2 + beadRingRadius * Math.cos(angleRad) - beadSize / 2,
      y: ringWrapperSize / 2 + beadRingRadius * Math.sin(angleRad) - beadSize / 2,
    };
  });

  return (
    <SafeAreaView
      testID="rosary-screen"
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={['top']}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
        <TouchableOpacity testID="rosary-close" onPress={() => router.back()} style={styles.headerBtn} accessibilityLabel="Close">
          <Text style={[styles.headerIcon, { color: theme.textSecondary }]}>✕</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.setName, { color: theme.textSecondary }]} numberOfLines={1}>
            {mysterySet.name}
          </Text>
          <Text style={[styles.decadeLabel, { color: rosaryPrimary }]} numberOfLines={1}>
            {decadeLabel}
          </Text>
        </View>
        <TouchableOpacity style={styles.headerBtn} accessibilityLabel="Volume">
          <Text style={[styles.headerIcon, { color: theme.textSecondary }]}>🔊</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        {/* Main: meditation ring (shrinks on short viewports) */}
        <View
          style={[
            styles.main,
            { backgroundColor: theme.background, paddingVertical: isCompact ? 8 : 16 },
          ]}
        >
          <View style={[styles.glow, { backgroundColor: theme.card }]} />
          <View style={[styles.ringArea, { maxHeight: Math.max(availableRingHeight, 120) }]}>
            <View style={[styles.ringWrapper, { width: ringWrapperSize, height: ringWrapperSize }]}>
          {/* 10 beads around the circle (visible during decades) */}
          {showDecadeBeads &&
            beadPositions.map((pos, i) => (
              <View
                key={`decade-${i}`}
                style={[
                  styles.bead,
                  {
                    left: pos.x,
                    top: pos.y,
                    width: beadSize,
                    height: beadSize,
                    borderRadius: beadSize / 2,
                    backgroundColor: i < activeBeadCount ? rosaryPrimary : theme.border,
                  },
                ]}
              />
            ))}
          {/* 3 beads for opening Hail Marys (first three prayers after Our Father) */}
          {showOpeningBeads &&
            openingBeadPositions.map((pos, i) => (
              <View
                key={`opening-${i}`}
                style={[
                  styles.bead,
                  {
                    left: pos.x,
                    top: pos.y,
                    width: beadSize,
                    height: beadSize,
                    borderRadius: beadSize / 2,
                    backgroundColor: i < openingActiveCount ? rosaryPrimary : theme.border,
                  },
                ]}
              />
            ))}
          <View
            style={[
              styles.cardWrap,
              {
                width: cardMaxSize,
                height: cardMaxSize,
                left: (ringWrapperSize - cardMaxSize) / 2,
                top: (ringWrapperSize - cardMaxSize) / 2,
              },
            ]}
          >
            <View style={[styles.meditationCard, { borderColor: theme.border }]}>
              <View style={styles.meditationImage}>
                <ImageBackground source={ROSARY_MEDITATION_IMAGE} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityLabel="Meditation" />
                <View style={styles.meditationOverlay}>
                  {mystery ? (
                    <>
                      <Text style={[styles.mysteryName, cardMaxSize < 150 && styles.mysteryNameSmall]} numberOfLines={2}>
                        {mystery.name}
                      </Text>
                      {cardMaxSize >= 150 && (
                        <Text style={styles.scriptureQuote} numberOfLines={2}>
                          "{mystery.scriptureQuote}"
                        </Text>
                      )}
                    </>
                  ) : (
                    <Text style={[styles.mysteryName, cardMaxSize < 150 && styles.mysteryNameSmall]} numberOfLines={2}>
                      {step?.prayerName || '—'}
                    </Text>
                  )}
                </View>
              </View>
            </View>
          </View>
          </View>
          </View>
          {/* Progress: always pinned above the prayer panel */}
          <View style={[styles.progressRow, { borderColor: theme.border }]}>
            <View style={styles.progressBlock}>
              <Text style={[styles.progressNum, { color: rosaryPrimary }]}>
                {progressHailMary ?? '–'}
              </Text>
              <Text style={[styles.progressLabel, { color: theme.textSecondary }]}>Hail Marys</Text>
            </View>
            <View style={[styles.progressDivider, { backgroundColor: theme.border }]} />
            <View style={styles.progressBlock}>
              <Text style={[styles.progressNum, { color: theme.text }]}>{progressDecade ?? '–'}</Text>
              <Text style={[styles.progressLabel, { color: theme.textSecondary }]}>Decades</Text>
            </View>
          </View>
        </View>

        {/* Bottom panel: step bars, prayer, actions */}
        <View
          style={[
            styles.panel,
            {
              backgroundColor: theme.card,
              borderTopColor: theme.border,
              maxHeight: panelMaxHeight,
              paddingHorizontal: isCompact ? 16 : 24,
              paddingTop: isCompact ? 16 : 24,
              paddingBottom: isCompact ? 16 : 24,
            },
          ]}
        >
          <View style={styles.panelInner}>
          {/* Step indicators: opening | decades | closing */}
          <View style={styles.stepBars}>
            {[1, 2, 3].map((i) => {
              const openingCount = 7;
              const decadeCount = 5 * 12;
              const isOpening = stepIndex < openingCount;
              const isDecades = stepIndex >= openingCount && stepIndex < openingCount + decadeCount;
              const isClosing = stepIndex >= openingCount + decadeCount;
              const active = (i === 1 && isOpening) || (i === 2 && isDecades) || (i === 3 && isClosing);
              return (
                <View
                  key={i}
                  style={[
                    styles.stepBar,
                    { backgroundColor: active ? rosaryPrimary : theme.border },
                  ]}
                />
              );
            })}
          </View>
          <Text style={[styles.prayerTitle, { color: rosaryPrimary }]}>{step?.prayerName || '—'}</Text>
          <ScrollView
            style={styles.prayerScroll}
            contentContainerStyle={styles.prayerScrollContent}
            showsVerticalScrollIndicator
          >
            <Text style={[styles.prayerText, isCompact && styles.prayerTextCompact, { color: theme.text }]}>
              {step?.text || ''}
            </Text>
          </ScrollView>
          <View style={styles.actions}>
            <TouchableOpacity
              onPress={handlePrev}
              disabled={isFirst}
              style={[styles.prevBtn, isCompact && styles.prevBtnCompact, { backgroundColor: theme.border }]}
              accessibilityLabel="Previous bead"
            >
              <Text style={[styles.chevron, { color: theme.textSecondary }]}>‹</Text>
            </TouchableOpacity>
            <TouchableOpacity
              testID="rosary-next-bead"
              onPress={handleNext}
              style={[styles.nextBtn, isCompact && styles.nextBtnCompact, { backgroundColor: rosaryPrimary }]}
              disabled={isLast}
            >
              <Text style={[styles.nextBtnText, isCompact && styles.nextBtnTextCompact]} numberOfLines={1}>
                {isLast ? 'Done' : isCompact ? 'Next ›' : 'Next Bead ›'}
              </Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            testID="rosary-view-meditation"
            onPress={() => setMeditationVisible(true)}
            style={styles.meditationLink}
          >
            <Text style={[styles.meditationLinkText, { color: theme.textSecondary }]} numberOfLines={1}>
              View Meditation Text
            </Text>
          </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Meditation modal */}
      <Modal visible={meditationVisible} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setMeditationVisible(false)}
        >
          <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              {mystery ? `Meditation: ${mystery.name}` : 'Meditation'}
            </Text>
            {mystery?.fruitOfMystery && (
              <Text style={[styles.modalFruit, { color: theme.textSecondary }]}>
                Fruit of the mystery: {mystery.fruitOfMystery}
              </Text>
            )}
            {mystery?.description ? (
              <Text style={[styles.modalDescription, { color: theme.textSecondary }]}>{mystery.description}</Text>
            ) : null}
            {mystery?.scriptureRef ? (
              <Text style={[styles.modalRef, { color: theme.textSecondary }]}>{mystery.scriptureRef}</Text>
            ) : null}
            {mystery?.scriptureQuote && (
              <Text style={[styles.modalQuote, { color: theme.text }]}>"{mystery.scriptureQuote}"</Text>
            )}
            <TouchableOpacity
              onPress={() => setMeditationVisible(false)}
              style={[styles.modalClose, { backgroundColor: theme.border }]}
            >
              <Text style={[styles.modalCloseText, { color: theme.text }]}>Close</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
      <BottomNav activeTab="prayers" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, minHeight: 0 },
  body: { flex: 1, minHeight: 0 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 56,
    borderBottomWidth: 1,
  },
  headerBtn: { padding: 8, minWidth: 44, minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  headerIcon: { fontSize: 20 },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  setName: {
    fontSize: 10,
    fontFamily: fontFamily.bold,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  decadeLabel: { fontSize: 14, fontFamily: fontFamily.semibold, marginTop: 2 },
  main: {
    flex: 1,
    minHeight: 0,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  ringArea: {
    flex: 1,
    minHeight: 0,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  glow: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.5,
  },
  ringWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  bead: {
    position: 'absolute',
  },
  cardWrap: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  meditationCard: {
    width: '75%',
    height: '75%',
    borderRadius: 9999,
    borderWidth: 6,
    overflow: 'hidden',
  },
  meditationImage: {
    flex: 1,
    overflow: 'hidden',
  },
  meditationOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  mysteryName: { color: '#fff', fontSize: 16, fontFamily: fontFamily.bold, textAlign: 'center' },
  mysteryNameSmall: { fontSize: 11, lineHeight: 14 },
  scriptureQuote: { color: 'rgba(255,255,255,0.9)', fontSize: 10, fontStyle: 'italic', marginTop: 4, textAlign: 'center' },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: '100%',
    maxWidth: 280,
    marginTop: 8,
    paddingVertical: 4,
    gap: 24,
  },
  progressBlock: { alignItems: 'center', minWidth: 72 },
  progressNum: { fontSize: 20, lineHeight: 24, minHeight: 24, fontFamily: fontFamily.bold },
  progressLabel: {
    fontSize: 9,
    fontFamily: fontFamily.bold,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginTop: 2,
  },
  progressDivider: { width: 1, height: 32 },
  panel: {
    flexShrink: 0,
    borderTopWidth: 1,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
  },
  panelInner: { flex: 1, minHeight: 0, maxWidth: 400, width: '100%', alignSelf: 'center' },
  stepBars: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  stepBar: { flex: 1, height: 4, borderRadius: 2 },
  prayerTitle: {
    fontSize: 10,
    fontFamily: fontFamily.bold,
    letterSpacing: 2,
    textTransform: 'uppercase',
    textAlign: 'center',
    marginBottom: 8,
  },
  prayerScroll: { flex: 1, minHeight: 56 },
  prayerScrollContent: { flexGrow: 1, paddingVertical: 4, paddingHorizontal: 4 },
  prayerText: { fontSize: 18, lineHeight: 28, textAlign: 'center' },
  prayerTextCompact: { fontSize: 16, lineHeight: 24 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12, width: '100%' },
  prevBtn: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  prevBtnCompact: { width: 48, height: 48, borderRadius: 14 },
  chevron: { fontSize: 24 },
  nextBtn: {
    flex: 1,
    minWidth: 0,
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  nextBtnCompact: { height: 48, borderRadius: 14, paddingHorizontal: 12 },
  nextBtnText: { color: '#fff', fontSize: 16, fontFamily: fontFamily.bold, textAlign: 'center' },
  nextBtnTextCompact: { fontSize: 14 },
  meditationLink: { alignSelf: 'center', paddingVertical: 6, marginTop: 4, maxWidth: '100%' },
  meditationLinkText: {
    fontSize: 10,
    fontFamily: fontFamily.bold,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    borderRadius: radius.xl,
    padding: 24,
  },
  modalTitle: { fontSize: 18, fontFamily: fontFamily.bold, marginBottom: 8 },
  modalFruit: { fontSize: 14, marginBottom: 8 },
  modalDescription: { fontSize: 15, lineHeight: 22, marginBottom: 10 },
  modalRef: { fontSize: 13, fontFamily: fontFamily.medium, marginBottom: 6 },
  modalQuote: { fontSize: 16, fontStyle: 'italic' },
  modalClose: {
    marginTop: 20,
    paddingVertical: 12,
    borderRadius: radius.lg,
    alignItems: 'center',
  },
  modalCloseText: { fontSize: 16, fontFamily: fontFamily.semibold },
});
