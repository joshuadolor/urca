import React from 'react';
import { View, Text } from 'react-native';

export function RosaryProgressRow({ progressHailMary, progressDecade }) {
  return (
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
  );
}
