import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Image,
  ImageBackground,
  Linking,
} from 'react-native';
import { ThemedScrollView } from '../../src/components/ThemedScrollView';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useTheme } from '../../src/context/ThemeContext';
import { dashboardApi } from '../../src/api/client';
import { readDashboardCache, writeDashboardCache } from '../../src/services/dashboardCacheStorage';
import { BottomNav } from '../../src/components/BottomNav';
import { ChevronIcon } from '../../src/components/ChevronIcon';
import { colors, fontFamily, radius } from '../../src/theme/colors';

/** Local assets (no network). */
const VERSE_HERO_IMAGE = require('../../assets/verse-hero.jpg');
const SAINT_IMAGE = require('../../assets/annunciation.png');

export default function Home() {
  const { theme } = useTheme();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboard = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const res = await dashboardApi.get();
      setData(res.data);
      await writeDashboardCache(res.data);
    } catch (e) {
      setError(e.message || 'Failed to load');
      try {
        const cached = await readDashboardCache();
        if (cached) setData(cached);
      } catch (_) {}
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const cached = await readDashboardCache();
        if (!cancelled && cached) setData(cached);
      } catch (_) {}
      if (!cancelled) setLoading(false);
      try {
        const res = await dashboardApi.get();
        if (!cancelled) {
          setData(res.data);
          await writeDashboardCache(res.data);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) setError(e.message || 'Failed to load');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading && !data) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: theme.textSecondary }]}>Loading…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error && !data) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
        <View style={styles.loadingWrap}>
          <Text style={[styles.errorText, { color: theme.text }]}>{error}</Text>
          <TouchableOpacity onPress={() => fetchDashboard()} style={[styles.retryBtn, { borderColor: theme.primary }]}>
            <Text style={[styles.retryText, { color: theme.primary }]}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const d = data || {};
  const verse = d.verseOfTheDay || {};
  const season = d.liturgicalSeason || {};
  const gospel = d.todaysGospel || {};
  const saint = d.saintOfTheDay || {};
  const quote = d.spiritualQuote || {};
  const rosary = d.rosaryCta || {};

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      {/* Header: logo + season + Catholic Home + notifications */}
      <View style={[styles.headerBar, { backgroundColor: theme.background, borderBottomColor: theme.border }]}>
        <View style={styles.headerRow}>
          <View style={[styles.logoCircle, { backgroundColor: `${theme.primary}20`, borderColor: `${theme.primary}30` }]}>
            <Text style={styles.logoIcon}>⛪</Text>
          </View>
          <View style={styles.headerTextBlock}>
            <Text style={[styles.headerLabel, { color: theme.textSecondary }]}>{season.name || 'Catholic Home'}</Text>
            <Text style={[styles.headerTitle, { color: theme.text }]}>Catholic Home</Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => router.push('/settings')}
          style={[styles.iconBtn, { backgroundColor: theme.border }]}
        >
          <Text style={styles.iconBtnText}>⋯</Text>
        </TouchableOpacity>
      </View>

      <ThemedScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => fetchDashboard(true)} tintColor={theme.primary} />
        }
      >
        {/* Verse of the Day Hero */}
        <View style={styles.verseCard}>
          <ImageBackground source={VERSE_HERO_IMAGE} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityLabel="Verse of the Day background" />
          <View style={styles.verseOverlay} />
          <View style={styles.verseContent}>
            <Text style={styles.verseLabel}>Verse of the Day</Text>
            <Text style={styles.verseText}>"{verse.text || ''}"</Text>
            <Text style={styles.verseCite}>{verse.citation || ''}</Text>
          </View>
        </View>

        {/* Rosary CTA */}
        <TouchableOpacity
          testID="home-rosary-cta"
          style={[styles.rosaryCta, { backgroundColor: colors.primary }]}
          activeOpacity={0.9}
          onPress={() => router.push('/rosary')}
        >
          <View style={styles.rosaryCtaLeft}>
            <View style={styles.rosaryIconWrap}>
              <Text style={styles.rosaryIcon}>📿</Text>
            </View>
            <View>
              <Text style={styles.rosaryCtaTitle}>{rosary.label || 'Start Daily Rosary'}</Text>
              <Text style={styles.rosaryCtaSubtitle}>{rosary.subtitle || ''}</Text>
            </View>
          </View>
          <ChevronIcon direction="right" size={28} color="#ffffff" />
        </TouchableOpacity>

        {/* Today's Gospel */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Today's Gospel</Text>
            <TouchableOpacity
              onPress={() => {
                const url = gospel.readFullUrl;
                if (url && /^https?:\/\//i.test(url)) Linking.openURL(url);
              }}
              disabled={!gospel.readFullUrl || !/^https?:\/\//i.test(String(gospel.readFullUrl))}
            >
              <Text
                style={[
                  styles.linkText,
                  { color: theme.primary, opacity: gospel.readFullUrl && /^https?:\/\//i.test(String(gospel.readFullUrl)) ? 1 : 0.45 },
                ]}
              >
                Read Full
              </Text>
            </TouchableOpacity>
          </View>
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.gospelRef, { color: theme.primary }]}>{gospel.reference || ''}</Text>
            <Text style={[styles.gospelSnippet, { color: theme.textSecondary }]}>{gospel.snippet || ''}</Text>
            <View style={styles.gospelActions}>
              <TouchableOpacity style={[styles.gospelBtn, { backgroundColor: theme.border }]}>
                <Text style={[styles.gospelBtnText, { color: theme.text }]}>Listen</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.gospelBtn, { backgroundColor: theme.border }]}>
                <Text style={[styles.gospelBtnText, { color: theme.text }]}>Reflect</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Saint of the Day */}
        <View style={styles.section}>
          <View style={[styles.saintCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Image source={SAINT_IMAGE} style={styles.saintImage} resizeMode="cover" accessibilityLabel="Saint of the Day" />
            <View style={styles.saintContent}>
              <View style={[styles.saintBadge, { backgroundColor: `${colors.gold}20` }]}>
                <Text style={[styles.saintBadgeText, { color: colors.gold }]}>Feast Day</Text>
              </View>
              <Text style={[styles.saintName, { color: theme.text }]}>{saint.name || ''}</Text>
              <Text style={[styles.saintPatronage, { color: theme.textSecondary }]}>{saint.patronage || ''}</Text>
              <TouchableOpacity onPress={() => router.push('/faith-stories')} style={styles.linkRow}>
                <Text style={[styles.learnStory, { color: theme.primary }]}>LEARN HIS STORY</Text>
                <ChevronIcon direction="right" size={20} color={theme.primary} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Spiritual Quote */}
        <View style={[styles.quoteWrap, { borderColor: theme.border }]}>
          <Text style={styles.quoteIcon}>"</Text>
          <Text style={[styles.quoteText, { color: theme.textSecondary }]}>{quote.text || ''}</Text>
          <Text style={[styles.quoteAttribution, { color: theme.text }]}>{quote.attribution || ''}</Text>
        </View>

        <TouchableOpacity
          onPress={() => router.push('/examination')}
          style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, marginTop: 16 }]}
        >
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Evening Examination</Text>
          <View style={styles.linkRow}>
            <Text style={[styles.linkText, { color: theme.primary, marginTop: 4 }]}>Pray the Examen</Text>
            <ChevronIcon direction="right" size={20} color={theme.primary} style={{ marginTop: 4 }} />
          </View>
        </TouchableOpacity>
        <View style={styles.bottomPad} />
      </ThemedScrollView>

      <BottomNav activeTab="home" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText: { fontSize: 14 },
  errorText: { fontSize: 16 },
  retryBtn: { marginTop: 8, paddingVertical: 8, paddingHorizontal: 16, borderWidth: 1, borderRadius: radius.lg },
  retryText: { fontSize: 14, fontFamily: fontFamily.semibold },
  headerBar: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  logoCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoIcon: { fontSize: 20 },
  headerTextBlock: { flex: 1 },
  headerLabel: {
    fontSize: 12,
    fontFamily: fontFamily.medium,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  headerTitle: { fontSize: 18, fontFamily: fontFamily.bold, marginTop: 2 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  iconBtnText: { fontSize: 18, color: '#fff' },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingTop: 24, paddingBottom: 24 },
  verseCard: {
    height: 220,
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.slate[800],
  },
  verseOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  verseContent: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 20,
  },
  verseLabel: {
    color: colors.gold,
    fontSize: 12,
    fontFamily: fontFamily.semibold,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  verseText: {
    color: '#fff',
    fontSize: 18,
    fontFamily: fontFamily.medium,
    marginBottom: 4,
  },
  verseCite: { color: colors.slate[300], fontSize: 14 },
  rosaryCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderRadius: radius.xl,
    marginTop: 24,
  },
  rosaryCtaLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  rosaryIconWrap: { width: 48, height: 48, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  rosaryIcon: { fontSize: 24 },
  rosaryCtaTitle: { color: '#fff', fontSize: 18, fontFamily: fontFamily.bold },
  rosaryCtaSubtitle: { color: 'rgba(255,255,255,0.7)', fontSize: 14, marginTop: 2 },
  section: { marginTop: 32 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 20, fontFamily: fontFamily.bold },
  linkText: { fontSize: 14, fontFamily: fontFamily.medium },
  card: {
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: 20,
  },
  gospelRef: { fontSize: 14, fontFamily: fontFamily.bold, marginBottom: 8 },
  gospelSnippet: { fontSize: 14, fontStyle: 'italic', marginBottom: 16 },
  gospelActions: { flexDirection: 'row', gap: 12 },
  gospelBtn: { flex: 1, paddingVertical: 12, borderRadius: radius.lg, alignItems: 'center' },
  gospelBtnText: { fontSize: 14, fontFamily: fontFamily.medium },
  saintCard: { borderWidth: 1, borderRadius: radius.xl, overflow: 'hidden', flexDirection: 'row' },
  saintImage: { width: 120, height: 120 },
  saintContent: { flex: 1, padding: 16, justifyContent: 'center' },
  saintBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, marginBottom: 8 },
  saintBadgeText: { fontSize: 10, fontFamily: fontFamily.bold, textTransform: 'uppercase' },
  saintName: { fontSize: 18, fontFamily: fontFamily.bold, marginBottom: 4 },
  saintPatronage: { fontSize: 12, marginBottom: 12 },
  learnStory: { fontSize: 12, fontFamily: fontFamily.bold },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  quoteWrap: {
    marginTop: 32,
    paddingVertical: 24,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    alignItems: 'center',
  },
  quoteIcon: { fontSize: 32, color: colors.gold, opacity: 0.6, marginBottom: 8 },
  quoteText: { fontSize: 16, fontStyle: 'italic', textAlign: 'center' },
  quoteAttribution: { fontSize: 12, fontFamily: fontFamily.medium, marginTop: 12 },
  bottomPad: { height: 80 },
});
