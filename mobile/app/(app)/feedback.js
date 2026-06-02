/**
 * Send bug reports / feature requests (no account required).
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  TextInput,
  ActivityIndicator,
  Alert,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { ThemedScrollView } from '../../src/components/ThemedScrollView';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import { useTheme } from '../../src/context/ThemeContext';
import { feedbackApi } from '../../src/api/client';
import { ScreenBackButton } from '../../src/components/ScreenBackButton';
import { colors, fontFamily, radius } from '../../src/theme/colors';

const TYPES = [
  { value: 'bug', label: 'Bug' },
  { value: 'feature', label: 'Request' },
  { value: 'general', label: 'Other' },
];

function isValidOptionalEmail(value) {
  const v = String(value || '').trim();
  if (!v) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

export default function FeedbackScreen() {
  const { theme } = useTheme();
  const [type, setType] = useState('bug');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState(null);
  const [sent, setSent] = useState(false);

  const appVersion =
    Constants.expoConfig?.version || Constants.nativeAppVersion || 'unknown';

  const handleSend = async () => {
    setFormError(null);
    const trimmed = message.trim();
    if (trimmed.length < 10) {
      setFormError('Please write at least 10 characters so we can understand.');
      return;
    }
    if (!isValidOptionalEmail(email)) {
      setFormError('Enter a valid email address or leave it blank.');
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
      setSent(true);
      setMessage('');
      setEmail('');
      if (Platform.OS === 'web') {
        return;
      }
      Alert.alert('Thank you', 'Your message was sent. We read every submission.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err) {
      const msg = err.message || 'Check your connection and try again.';
      setFormError(msg);
      if (Platform.OS !== 'web') {
        Alert.alert('Could not send', msg);
      }
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
        <View className="flex-row items-center border-b border-slate-200 px-4 py-3 dark:border-slate-700">
          <ScreenBackButton onPress={() => router.back()} className="mr-2 justify-center py-1 active:opacity-70" />
          <Text className="text-lg font-bold text-slate-900 dark:text-slate-100">Send feedback</Text>
        </View>
        <View className="flex-1 items-center justify-center px-6 pb-8">
          <View className="mb-5 h-[72px] w-[72px] items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/80">
            <MaterialIcons name="check-circle" size={44} color="#10b981" />
          </View>
          <Text className="mb-2 text-center text-2xl font-bold text-slate-900 dark:text-slate-100">
            Thank you
          </Text>
          <Text className="mb-8 max-w-sm text-center text-base leading-6 text-slate-500 dark:text-slate-400">
            Your message was sent. We read every submission.
          </Text>
          <Pressable
            onPress={() => router.back()}
            className="w-full max-w-xs flex-row items-center justify-center gap-1 rounded-xl bg-primary py-3.5 active:opacity-85"
            accessibilityRole="button"
            accessibilityLabel="Back to settings"
          >
            <Text className="text-base font-semibold text-white">Back to settings</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <ScreenBackButton onPress={() => router.back()} className="mr-2 justify-center py-1 active:opacity-70" />
        <Text style={[styles.headerTitle, { color: theme.text }]}>Send feedback</Text>
      </View>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        <ThemedScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={[styles.intro, { color: theme.textSecondary }]}>
            Report a bug, ask for a feature, or leave a note for the URCA team. Optionally add your email if you want a
            reply.
          </Text>
          {formError ? (
            <View style={[styles.errorBanner, { backgroundColor: `${colors.primary}18`, borderColor: theme.primary }]}>
              <Text style={[styles.errorBannerText, { color: theme.text }]}>{formError}</Text>
            </View>
          ) : null}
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
            accessibilityRole="button"
            accessibilityLabel="Send feedback"
            accessibilityState={{ disabled: sending }}
          >
            {sending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.sendBtnText}>Send</Text>
            )}
          </TouchableOpacity>
        </ThemedScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 18, fontFamily: fontFamily.bold },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 40 },
  intro: { fontSize: 15, lineHeight: 22, marginBottom: 20 },
  errorBanner: {
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: 12,
    marginBottom: 16,
  },
  errorBannerText: { fontSize: 14, lineHeight: 20 },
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
