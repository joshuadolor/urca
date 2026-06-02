import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { ThemedScrollView } from '../../components/ThemedScrollView';
import { ChevronIcon } from '../../components/ChevronIcon';
import { cn } from '../../lib/cn';

export function RosaryPrayerPanel({
  isCompact,
  panelMaxHeight,
  step,
  isOpening,
  isDecades,
  isClosing,
  isFirst,
  isLast,
  hasMeditationContent,
  autoMode,
  onPrev,
  onNext,
  onNextLongPress,
  onViewMeditation,
}) {
  return (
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
        <ThemedScrollView className="min-h-[56px] flex-1" contentContainerClassName="flex-grow px-1 py-1">
          <Text
            className={cn(
              'text-center text-slate-900 dark:text-slate-100',
              isCompact ? 'text-base leading-6' : 'text-lg leading-7'
            )}
          >
            {step?.text || ''}
          </Text>
        </ThemedScrollView>
        <View className="mt-3 w-full flex-row items-center gap-2.5">
          <Pressable
            onPress={onPrev}
            disabled={isFirst}
            className={cn(
              'shrink-0 items-center justify-center rounded-2xl bg-slate-200 active:opacity-70 dark:bg-slate-700',
              isCompact ? 'h-12 w-12 rounded-[14px]' : 'h-14 w-14',
              isFirst && 'opacity-40'
            )}
            accessibilityLabel="Previous bead"
          >
            <ChevronIcon direction="left" size={28} />
          </Pressable>
          <Pressable
            testID="rosary-next-bead"
            onPress={onNext}
            onLongPress={onNextLongPress}
            delayLongPress={450}
            disabled={isLast}
            className={cn(
              'min-w-0 flex-1 flex-row items-center justify-center gap-1 rounded-2xl bg-rosary-fill dark:bg-rosary-fill-dark active:opacity-80',
              isCompact ? 'min-h-12 rounded-[14px] px-3 py-1.5' : 'min-h-14 px-4 py-2',
              isLast && 'opacity-60',
              autoMode && 'ring-2 ring-white/40'
            )}
            accessibilityLabel={
              isLast ? 'Done' : autoMode ? 'Auto mode on, tap to stop' : 'Next bead, hold for auto mode'
            }
            accessibilityHint={isLast ? undefined : 'Long press to read each prayer aloud and advance automatically'}
          >
            <View className="min-w-0 flex-1 items-center justify-center">
              <Text
                className={cn(
                  'text-center font-bold text-white',
                  isCompact ? 'text-sm' : 'text-base'
                )}
                numberOfLines={1}
              >
                {isLast ? 'Done' : autoMode ? 'Auto' : 'Next Bead'}
              </Text>
              {!isLast ? (
                <Text
                  className="mt-0.5 text-center font-medium text-white/80"
                  style={{ fontSize: isCompact ? 9 : 10 }}
                  numberOfLines={1}
                >
                  {autoMode ? 'Tap to stop' : 'Hold for auto'}
                </Text>
              ) : null}
            </View>
            {!isLast ? (
              <ChevronIcon direction="right" size={isCompact ? 20 : 22} color="#ffffff" />
            ) : null}
          </Pressable>
        </View>
        {hasMeditationContent ? (
          <Pressable
            testID="rosary-view-meditation"
            onPress={onViewMeditation}
            className="mt-1 max-w-full self-center py-1.5 active:opacity-70"
          >
            <Text
              className="text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400"
              numberOfLines={1}
            >
              View Meditation Text
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
