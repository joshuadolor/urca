import React, { useMemo } from 'react';
import { View, Text, Pressable, ImageBackground, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { cn } from '../../lib/cn';
import { resolveRosaryCenterDisc } from './rosaryCenterDisc';

export function RosaryBeadRing({
  layout,
  isCompact,
  mystery,
  step,
  stepIndex,
  showDecadeBeads,
  showOpeningBeads,
  activeBeadCount,
  openingActiveCount,
  centerDiscTappable,
  onCenterDiscPress,
  progressRow,
}) {
  const { theme } = useTheme();
  const centerDisc = useMemo(
    () => resolveRosaryCenterDisc(step, stepIndex),
    [step, stepIndex]
  );
  const {
    beadSize,
    availableRingHeight,
    cardMaxSize,
    ringWrapperSize,
    decadeBeadPositions,
    openingBeadPositions,
  } = layout;

  const discSize = cardMaxSize * 0.75;
  const showMysteryOverlay =
    mystery && (centerDisc.mode === 'meditation' || centerDisc.mode === 'mary');
  const showPrayerOverlay = !mystery;
  const overlayLight = centerDisc.mode === 'cross';
  const showTapHint = centerDiscTappable && cardMaxSize >= 140;

  return (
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
            decadeBeadPositions.map((pos, i) => (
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
            disabled={!centerDiscTappable}
            onPress={onCenterDiscPress}
            accessibilityRole={centerDiscTappable ? 'button' : undefined}
            accessibilityLabel={
              mystery
                ? `About ${mystery.name}`
                : centerDisc.mode === 'cross'
                  ? 'About the Sign of the Cross'
                  : undefined
            }
            className="absolute items-center justify-center active:opacity-80"
            style={{
              width: cardMaxSize,
              height: cardMaxSize,
              left: (ringWrapperSize - cardMaxSize) / 2,
              top: (ringWrapperSize - cardMaxSize) / 2,
            }}
          >
            <View
              className="overflow-hidden rounded-full border-[6px] border-slate-200 dark:border-slate-700"
              style={{ width: discSize, height: discSize }}
            >
              <ImageBackground
                source={centerDisc.imageSource}
                style={[
                  styles.discFill,
                  centerDisc.mode === 'cross' && { backgroundColor: theme.rosaryPrimary },
                ]}
                resizeMode={centerDisc.mode === 'cross' ? 'contain' : 'cover'}
                imageStyle={centerDisc.mode === 'cross' ? styles.crossImagePadding : undefined}
                accessibilityLabel={
                  centerDisc.mode === 'cross'
                    ? 'Sign of the Cross'
                    : centerDisc.mode === 'mary'
                      ? 'Blessed Virgin Mary'
                      : 'Meditation'
                }
              />
              <View
                className={cn(
                  'absolute inset-0 justify-center p-5',
                  overlayLight ? 'bg-black/25' : 'bg-black/50'
                )}
              >
                {showMysteryOverlay ? (
                  <>
                    <Text
                      className={cn(
                        'text-center font-bold text-white',
                        cardMaxSize < 150 ? 'text-[11px] leading-[14px]' : 'text-base'
                      )}
                    >
                      {mystery.name}
                    </Text>
                    {showTapHint && (
                      <Text className="mt-1.5 text-center text-[9px] font-medium text-white/75">
                        Tap for more info
                      </Text>
                    )}
                  </>
                ) : showPrayerOverlay ? (
                  <>
                    <Text
                      className={cn(
                        'text-center font-bold text-white',
                        cardMaxSize < 150 ? 'text-[11px] leading-[14px]' : 'text-base'
                      )}
                      numberOfLines={2}
                    >
                      {step?.prayerName || '—'}
                    </Text>
                    {showTapHint && centerDisc.mode === 'cross' && (
                      <Text className="mt-1.5 text-center text-[9px] font-medium text-white/75">
                        Tap for more info
                      </Text>
                    )}
                  </>
                ) : null}
              </View>
            </View>
          </Pressable>
        </View>
      </View>
      {progressRow}
    </View>
  );
}

const styles = StyleSheet.create({
  discFill: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  crossImagePadding: {
    margin: '14%',
  },
});
