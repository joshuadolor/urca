/**
 * Profile tab: about + Settings.
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../../src/context/ThemeContext';
import { BottomNav } from '../../src/components/BottomNav';
import { ChevronIcon } from '../../src/components/ChevronIcon';
import { fontFamily, radius } from '../../src/theme/colors';

export default function ProfileScreen() {
  const { theme } = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Profile</Text>
      </View>
      <View style={styles.content}>
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>URCA</Text>
          <Text style={[styles.value, { color: theme.text }]}>No sign-in required — browse prayers, scripture, and the liturgical calendar.</Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push('/settings')}
          style={[styles.settingsBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
        >
          <Text style={[styles.settingsBtnText, { color: theme.text }]}>Settings</Text>
          <ChevronIcon direction="right" size={22} color={theme.textSecondary} />
        </TouchableOpacity>
      </View>
      <BottomNav activeTab="profile" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 18, fontFamily: fontFamily.bold },
  content: { padding: 16 },
  card: {
    padding: 16,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: 12,
  },
  label: { fontSize: 12, marginBottom: 4 },
  value: { fontSize: 15, lineHeight: 22 },
  settingsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  settingsBtnText: { fontSize: 16, fontFamily: fontFamily.medium },
});
