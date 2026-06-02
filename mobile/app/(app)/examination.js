/**
 * Evening Examination of Conscience — placeholder (template: evening_examination_of_conscience_1).
 */
import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../../src/context/ThemeContext';
import { BottomNav } from '../../src/components/BottomNav';
import { ScreenBackButton } from '../../src/components/ScreenBackButton';
import { fontFamily } from '../../src/theme/colors';

export default function ExaminationScreen() {
  const { theme } = useTheme();
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <ScreenBackButton onPress={() => router.back()} className="mr-2 justify-center py-1 active:opacity-70" />
        <Text style={[styles.headerTitle, { color: theme.text }]}>Evening Examination</Text>
      </View>
      <View style={styles.content}>
        <Text style={[styles.placeholder, { color: theme.textSecondary }]}>
          Evening Examination of Conscience — coming soon.
        </Text>
      </View>
      <BottomNav activeTab="prayers" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
  headerTitle: { fontSize: 18, fontFamily: fontFamily.bold },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  placeholder: { fontSize: 16, textAlign: 'center' },
});
