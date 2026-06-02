/**
 * Terms of use — draft for engineering; replace with counsel-approved text before launch.
 */
import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { ThemedScrollView } from '../../src/components/ThemedScrollView';
import { router } from 'expo-router';
import { useTheme } from '../../src/context/ThemeContext';
import { ScreenBackButton } from '../../src/components/ScreenBackButton';
import { fontFamily } from '../../src/theme/colors';

export default function TermsScreen() {
  const { theme } = useTheme();
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <ScreenBackButton onPress={() => router.back()} className="mr-2 justify-center py-1 active:opacity-70" />
        <Text style={[styles.headerTitle, { color: theme.text }]}>Terms of use</Text>
      </View>
      <ThemedScrollView contentContainerStyle={styles.scroll} accessibilityRole="text">
        <Text style={[styles.draft, { color: theme.primary }]}>Draft — not final</Text>
        <Text style={[styles.p, { color: theme.text }]}>
          This screen is a placeholder. Before public release, add terms of use covering: acceptable use,
          no warranty, limitation of liability, that the app is not a substitute for pastoral care or
          professional advice, and governing law. Have qualified counsel review.
        </Text>
        <Text style={[styles.h2, { color: theme.text }]}>Scripture and content</Text>
        <Text style={[styles.p, { color: theme.textSecondary }]}>
          Prayer texts and Bible translations are provided for personal devotion. Attribution for each
          translation is shown in the app. URCA does not claim ecclesiastical authority.
        </Text>
      </ThemedScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 18, fontFamily: fontFamily.bold },
  scroll: { padding: 20, paddingBottom: 40 },
  draft: {
    fontSize: 12,
    fontFamily: fontFamily.bold,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 16,
  },
  h2: { fontSize: 16, fontFamily: fontFamily.bold, marginTop: 20, marginBottom: 8 },
  p: { fontSize: 15, lineHeight: 24, fontFamily: fontFamily.regular },
});
