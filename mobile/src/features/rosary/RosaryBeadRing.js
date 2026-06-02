import React from 'react';
import { View, Text, Pressable, ImageBackground } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { cn } from '../../lib/cn';

const ROSARY_MEDITATION_IMAGE = require('../../../assets/annunciation.png');

export function RosaryBeadRing({
  layout,
  isCompact,
  mystery,
  step,
  showDecadeBeads,
  showOpeningBeads,
  activeBeadCount,
  openingActiveCount,
  onMysteryPress,
  progressRow,
}) {
  const { theme } = useTheme();
  const {
    beadSize,
    availableRingHeight,
    cardMaxSize,
    ringWrapperSize,
    decadeBeadPositions,
    openingBeadPositions,
  } = layout;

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
            disabled={!mystery}
            onPress={onMysteryPress}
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
      {progressRow}
    </View>
  );
}
