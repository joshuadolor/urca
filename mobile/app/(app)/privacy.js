/**
 * Privacy — draft for engineering; replace with counsel-approved policy before launch.
 */
import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../../src/context/ThemeContext';
import { fontFamily } from '../../src/theme/colors';

export default function PrivacyScreen() {
  const { theme } = useTheme();
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} accessibilityLabel="Back">
          <Text style={[styles.backText, { color: theme.primary }]}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Privacy</Text>
      </View>
      <ScrollView contentContainerStyle={styles.scroll} accessibilityRole="text">
        <Text style={[styles.draft, { color: theme.primary }]}>Draft — not final</Text>
        <Text style={[styles.p, { color: theme.text }]}>
          This screen is a placeholder. Before public release, replace this content with a privacy policy
          reviewed by qualified counsel. It should describe what data URCA collects (for example: account
          email, authentication tokens, device settings stored locally), how it is used, retention, and your
          rights (including deletion of your account).
        </Text>
        <Text style={[styles.h2, { color: theme.text }]}>Account deletion</Text>
        <Text style={[styles.p, { color: theme.textSecondary }]}>
          You can delete your account from Settings in the app. That removes your profile from our servers
          for this version of the app. Third-party processors (e.g. sign-in providers) may have separate
          policies.
        </Text>
        <Text style={[styles.h2, { color: theme.text }]}>Contact</Text>
        <Text style={[styles.p, { color: theme.textSecondary }]}>
          Add a support email or web form URL here for privacy requests.
        </Text>
      </ScrollView>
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
  backBtn: { paddingVertical: 8, paddingRight: 16 },
  backText: { fontSize: 16, fontFamily: fontFamily.medium },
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
