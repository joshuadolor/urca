import React from 'react';
import { View, Text, Pressable, Modal } from 'react-native';
import { ThemedScrollView } from '../../components/ThemedScrollView';

export function RosaryPrayerInfoModal({ visible, info, onClose }) {
  if (!info) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable className="flex-1 justify-center bg-black/50 p-6" onPress={onClose}>
        <View
          onStartShouldSetResponder={() => true}
          className="max-h-[80%] rounded-xl bg-white p-6 dark:bg-slate-900"
        >
          <ThemedScrollView showsVerticalScrollIndicator className="max-h-[360px]">
            <Text className="mb-3 text-lg font-bold text-slate-900 dark:text-slate-100">
              {info.title}
            </Text>
            {info.description ? (
              <>
                <Text className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  About
                </Text>
                <Text className="mb-3 text-[15px] leading-[22px] text-slate-900 dark:text-slate-100">
                  {info.description}
                </Text>
              </>
            ) : null}
            {info.howTo ? (
              <>
                <Text className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  How to make the sign
                </Text>
                <Text className="mb-3 text-[15px] leading-[22px] text-slate-900 dark:text-slate-100">
                  {info.howTo}
                </Text>
              </>
            ) : null}
            {info.inRosary ? (
              <>
                <Text className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  In the rosary
                </Text>
                <Text className="text-[15px] leading-[22px] text-slate-900 dark:text-slate-100">
                  {info.inRosary}
                </Text>
              </>
            ) : null}
          </ThemedScrollView>
          <Pressable
            onPress={onClose}
            className="mt-5 items-center rounded-lg bg-slate-200 py-3 active:opacity-70 dark:bg-slate-700"
          >
            <Text className="text-base font-semibold text-slate-900 dark:text-slate-100">Close</Text>
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
}
