/**
 * App settings — stored only on device (AsyncStorage). Nothing is sent to the backend.
 */
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../../src/context/ThemeContext';
import { useSettings } from '../../src/context/SettingsContext';
import { BottomNav } from '../../src/components/BottomNav';
import { fontFamily, radius } from '../../src/theme/colors';

const THEME_OPTIONS = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export default function Settings() {
  const { theme } = useTheme();
  const { settings, updateSetting } = useSettings();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={[styles.backText, { color: theme.primary }]}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Settings</Text>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Appearance</Text>
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.label, { color: theme.text }]}>Theme</Text>
            <View style={styles.row}>
              {THEME_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.value}
                  onPress={() => updateSetting('themePreference', opt.value)}
                  style={[
                    styles.chip,
                    { borderColor: theme.border, backgroundColor: theme.background },
                    settings.themePreference === opt.value && { borderColor: theme.primary, backgroundColor: `${theme.primary}15` },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: settings.themePreference === opt.value ? theme.primary : theme.text },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Support</Text>
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <TouchableOpacity
              onPress={() => router.push('/feedback')}
              style={styles.legalRow}
              accessibilityRole="button"
              accessibilityLabel="Send feedback or report a bug"
            >
              <Text style={[styles.legalRowText, { color: theme.text }]}>Send feedback</Text>
              <Text style={[styles.chevron, { color: theme.textSecondary }]}>›</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Legal</Text>
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <TouchableOpacity
              onPress={() => router.push('/privacy')}
              style={styles.legalRow}
              accessibilityRole="button"
              accessibilityLabel="Privacy policy"
            >
              <Text style={[styles.legalRowText, { color: theme.text }]}>Privacy</Text>
              <Text style={[styles.chevron, { color: theme.textSecondary }]}>›</Text>
            </TouchableOpacity>
            <View style={[styles.legalDivider, { backgroundColor: theme.border }]} />
            <TouchableOpacity
              onPress={() => router.push('/terms')}
              style={styles.legalRow}
              accessibilityRole="button"
              accessibilityLabel="Terms of use"
            >
              <Text style={[styles.legalRowText, { color: theme.text }]}>Terms of use</Text>
              <Text style={[styles.chevron, { color: theme.textSecondary }]}>›</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.section}>
          <Text style={[styles.footnote, { color: theme.textSecondary }]}>
            Appearance settings are saved only on this device. The app does not use accounts; team tools live on the
            server.
          </Text>
        </View>
        <View style={styles.bottomPad} />
      </ScrollView>
      <BottomNav activeTab="profile" />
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
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingTop: 24 },
  section: { marginBottom: 24 },
  sectionTitle: {
    fontSize: 12,
    fontFamily: fontFamily.semibold,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  card: {
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: 16,
  },
  label: { fontSize: 16, fontFamily: fontFamily.medium, marginBottom: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: {
    borderWidth: 1,
    borderRadius: radius.full,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  chipText: { fontSize: 14, fontFamily: fontFamily.medium },
  footnote: { fontSize: 12 },
  legalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  legalRowText: { fontSize: 16, fontFamily: fontFamily.medium },
  legalDivider: { height: StyleSheet.hairlineWidth },
  chevron: { fontSize: 18 },
  bottomPad: { height: 40 },
});
