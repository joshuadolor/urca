import React from 'react';
import { View, Text, Pressable } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useTheme } from '../../context/ThemeContext';
import { cn } from '../../lib/cn';

export function RosaryHeader({
  mysterySetName,
  decadeLabel,
  isSpeaking,
  onStartOver,
  onSpeakPrayer,
}) {
  const { theme } = useTheme();

  return (
    <View className="min-h-[56px] flex-row items-center justify-between border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
      <Pressable
        testID="rosary-start-over"
        onPress={onStartOver}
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
          {mysterySetName}
        </Text>
        <Text className="mt-0.5 text-sm font-semibold text-rosary dark:text-rosary-light" numberOfLines={1}>
          {decadeLabel}
        </Text>
      </View>
      <Pressable
        testID="rosary-speak-prayer"
        onPress={onSpeakPrayer}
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
  );
}
