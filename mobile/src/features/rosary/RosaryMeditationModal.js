import React from 'react';
import { View, Text, Pressable, Modal } from 'react-native';

export function RosaryMeditationModal({ visible, mystery, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <Pressable className="flex-1 justify-center bg-black/50 p-6" onPress={onClose}>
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
