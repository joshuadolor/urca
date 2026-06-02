/**
 * Send bug reports / feature requests (no account required).
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import { useTheme } from '../../src/context/ThemeContext';
import { feedbackApi } from '../../src/api/client';
import { fontFamily, radius } from '../../src/theme/colors';

const TYPES = [
  { value: 'bug', label: 'Bug' },
  { value: 'feature', label: 'Request' },
  { value: 'general', label: 'Other' },
];

export default function FeedbackScreen() {
  const { theme } = useTheme();
  const [type, setType] = useState('bug');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const appVersion =
    Constants.expoConfig?.version || Constants.nativeAppVersion || 'unknown';

  const handleSend = async () => {
    const trimmed = message.trim();
    if (trimmed.length < 10) {
      Alert.alert('A bit more detail', 'Please write at least 10 characters so we can understand.');
      return;
    }
    setSending(true);
    try {
      const body = {
        type,
        message: trimmed,
        appVersion,
        platform: Platform.OS,
      };
      const e = email.trim();
      if (e) body.email = e;
      await feedbackApi.submit(body);
      Alert.alert('Thank you', 'Your message was sent. We read every submission.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err) {
      Alert.alert('Could not send', err.message || 'Check your connection and try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={[styles.backText, { color: theme.primary }]}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Send feedback</Text>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <Text style={[styles.intro, { color: theme.textSecondary }]}>
          Report a bug, ask for a feature, or leave a note for the URCA team. Optionally add your email if you want a
          reply.
        </Text>
        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Type</Text>
        <View style={styles.row}>
          {TYPES.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              onPress={() => setType(opt.value)}
              style={[
                styles.chip,
                { borderColor: theme.border, backgroundColor: theme.background },
                type === opt.value && { borderColor: theme.primary, backgroundColor: `${theme.primary}15` },
              ]}
            >
              <Text style={[styles.chipText, { color: type === opt.value ? theme.primary : theme.text }]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={[styles.sectionTitle, { color: theme.textSecondary, marginTop: 16 }]}>Email (optional)</Text>
        <TextInput
          style={[
            styles.emailInput,
            {
              color: theme.text,
              borderColor: theme.border,
              backgroundColor: theme.card,
            },
          ]}
          placeholder="you@example.com"
          placeholderTextColor={theme.textSecondary}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!sending}
        />
        <Text style={[styles.sectionTitle, { color: theme.textSecondary, marginTop: 16 }]}>Message</Text>
        <TextInput
          style={[
            styles.input,
            {
              color: theme.text,
              borderColor: theme.border,
              backgroundColor: theme.card,
            },
          ]}
          placeholder="What happened? What would help?"
          placeholderTextColor={theme.textSecondary}
          multiline
          textAlignVertical="top"
          value={message}
          onChangeText={setMessage}
          maxLength={4000}
          editable={!sending}
        />
        <Text style={[styles.meta, { color: theme.textSecondary }]}>
          App v{appVersion} · {Platform.OS}
        </Text>
        <TouchableOpacity
          onPress={handleSend}
          disabled={sending}
          style={[styles.sendBtn, { backgroundColor: theme.primary, opacity: sending ? 0.7 : 1 }]}
        >
          {sending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.sendBtnText}>Send</Text>
          )}
        </TouchableOpacity>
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
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 40 },
  intro: { fontSize: 15, lineHeight: 22, marginBottom: 20 },
  sectionTitle: {
    fontSize: 12,
    fontFamily: fontFamily.semibold,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: {
    borderWidth: 1,
    borderRadius: radius.full,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  chipText: { fontSize: 14, fontFamily: fontFamily.medium },
  emailInput: {
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: 14,
    fontSize: 16,
    fontFamily: fontFamily.regular,
  },
  input: {
    minHeight: 160,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: 14,
    fontSize: 16,
    fontFamily: fontFamily.regular,
  },
  meta: { fontSize: 12, marginTop: 8 },
  sendBtn: {
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: radius.lg,
    alignItems: 'center',
  },
  sendBtnText: { color: '#fff', fontSize: 16, fontFamily: fontFamily.semibold },
});
