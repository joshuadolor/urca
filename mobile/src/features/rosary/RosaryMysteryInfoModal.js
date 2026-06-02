import React from 'react';
import { View, Text, Pressable, Modal } from 'react-native';
import { ThemedScrollView } from '../../components/ThemedScrollView';

export function RosaryMysteryInfoModal({ visible, mystery, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable className="flex-1 justify-center bg-black/50 p-6" onPress={onClose}>
        <View
          onStartShouldSetResponder={() => true}
          className="max-h-[80%] rounded-xl bg-white p-6 dark:bg-slate-900"
        >
          <ThemedScrollView showsVerticalScrollIndicator className="max-h-[360px]">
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
                <Text className="font-semibold text-slate-700 dark:text-slate-300">
                  Fruit of the mystery:{' '}
                </Text>
                {mystery.fruitOfMystery}
              </Text>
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
