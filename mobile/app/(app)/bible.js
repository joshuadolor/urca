/**
 * Bible reader: book list → chapter list → chapter view. Uses bibleApi (cached).
 */
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../../src/context/ThemeContext';
import { bibleApi } from '../../src/api/client';
import { BottomNav } from '../../src/components/BottomNav';
import { colors, fontFamily, radius } from '../../src/theme/colors';
import { BIBLE_ATTRIBUTION_SHORT, BIBLE_ATTRIBUTION_DETAIL } from '../../src/constants/bibleAttribution';

function AttributionFooter({ theme, translation }) {
  const line =
    translation && translation !== 'World English Bible'
      ? `${translation}. ${BIBLE_ATTRIBUTION_SHORT}`
      : BIBLE_ATTRIBUTION_SHORT;
  return (
    <View
      style={[styles.attributionBox, { backgroundColor: theme.card, borderColor: theme.border }]}
      accessibilityLabel={BIBLE_ATTRIBUTION_DETAIL}
    >
      <Text style={[styles.attributionTitle, { color: theme.textSecondary }]}>About this text</Text>
      <Text style={[styles.attributionText, { color: theme.textSecondary }]}>{line}</Text>
      <Text style={[styles.attributionFine, { color: theme.textSecondary }]}>{BIBLE_ATTRIBUTION_DETAIL}</Text>
    </View>
  );
}

export default function BibleScreen() {
  const { theme } = useTheme();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedBook, setSelectedBook] = useState(null);
  const [chapter, setChapter] = useState(null);
  const [chapterLoading, setChapterLoading] = useState(false);
  const [chapterError, setChapterError] = useState(null);

  useEffect(() => {
    if (!loading) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await bibleApi.getBooks();
        if (!cancelled && res?.data?.books) setBooks(res.data.books);
      } catch (e) {
        if (!cancelled) setError(e.message || 'Failed to load books');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [loading]);

  const openChapter = async (book, chNum) => {
    setChapterLoading(true);
    setChapter(null);
    setChapterError(null);
    try {
      const res = await bibleApi.getChapter(book.id, chNum);
      const data = res?.data ?? res;
      setChapter({ book, chapterNumber: chNum, ...data });
    } catch (e) {
      setChapterError(e.message || 'Could not load this chapter. Check your connection and try again.');
    } finally {
      setChapterLoading(false);
    }
  };

  if (chapter) {
    const verses = chapter.verses || [];
    const translation = chapter.translation || 'World English Bible';
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <TouchableOpacity onPress={() => setChapter(null)} style={styles.backBtn} accessibilityLabel="Back to chapters">
            <Text style={[styles.backText, { color: theme.primary }]}>‹ Back</Text>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]} accessibilityRole="header">
            {chapter.bookName} {chapter.chapterNumber}
          </Text>
          <View style={styles.backBtn} />
        </View>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.chapterContent}>
          <Text style={[styles.translationBadge, { color: theme.primary }]}>{translation}</Text>
          {chapter.title ? (
            <Text style={[styles.chapterTitle, { color: theme.text }]}>{chapter.title}</Text>
          ) : null}
          {verses.map((v) => (
            <Text key={v.verseNumber} style={[styles.verse, { color: theme.text }]}>
              <Text style={styles.verseNum}>{v.verseNumber} </Text>
              {v.text}
            </Text>
          ))}
          <AttributionFooter theme={theme} translation={translation} />
        </ScrollView>
        <BottomNav activeTab="bible" />
      </SafeAreaView>
    );
  }

  if (selectedBook) {
    const chCount = selectedBook.chaptersCount || 1;
    const chapters = Array.from({ length: chCount }, (_, i) => i + 1);
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <TouchableOpacity onPress={() => { setSelectedBook(null); setChapterError(null); }} style={styles.backBtn} accessibilityLabel="Back to books">
            <Text style={[styles.backText, { color: theme.primary }]}>‹ Back</Text>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]}>{selectedBook.name}</Text>
          <View style={styles.backBtn} />
        </View>
        {chapterLoading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={colors.primary} accessibilityLabel="Loading chapter" />
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.chapterList}>
            {chapterError ? (
              <View style={[styles.chapterErrorBanner, { backgroundColor: `${colors.primary}12`, borderColor: theme.border }]}>
                <Text style={[styles.chapterErrorText, { color: theme.text }]}>{chapterError}</Text>
                <TouchableOpacity onPress={() => setChapterError(null)} style={styles.dismissError}>
                  <Text style={[styles.dismissErrorText, { color: theme.primary }]}>Dismiss</Text>
                </TouchableOpacity>
              </View>
            ) : null}
            {chapters.map((num) => (
              <TouchableOpacity
                key={num}
                onPress={() => openChapter(selectedBook, num)}
                style={[styles.chapterRow, { backgroundColor: theme.card, borderColor: theme.border }]}
                accessibilityRole="button"
                accessibilityLabel={`Chapter ${num}`}
              >
                <Text style={[styles.chapterRowText, { color: theme.text }]}>Chapter {num}</Text>
                <Text style={[styles.chevron, { color: theme.textSecondary }]}>›</Text>
              </TouchableOpacity>
            ))}
            <AttributionFooter theme={theme} translation="World English Bible" />
          </ScrollView>
        )}
        <BottomNav activeTab="bible" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Text style={[styles.headerTitle, { color: theme.text }]} accessibilityRole="header">Bible</Text>
      </View>
      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={colors.primary} accessibilityLabel="Loading books" />
        </View>
      ) : error ? (
        <View style={styles.loadingWrap}>
          <Text style={[styles.errorText, { color: theme.text }]}>{error}</Text>
          <Text style={[styles.errorHint, { color: theme.textSecondary }]}>
            Make sure the URCA server is running and reachable from this device.
          </Text>
          <TouchableOpacity
            onPress={() => { setError(null); setLoading(true); }}
            style={[styles.retryBtn, { borderColor: theme.primary }]}
            accessibilityRole="button"
            accessibilityLabel="Retry loading books"
          >
            <Text style={[styles.retryText, { color: theme.primary }]}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.bookList}>
          <Text style={[styles.translationBadge, { color: theme.primary, alignSelf: 'flex-start', marginBottom: 12 }]}>
            World English Bible (public domain)
          </Text>
          {books.map((book) => (
            <TouchableOpacity
              key={book.id}
              onPress={() => setSelectedBook(book)}
              style={[styles.bookRow, { backgroundColor: theme.card, borderColor: theme.border }]}
              accessibilityRole="button"
              accessibilityLabel={`${book.name}, ${book.chaptersCount} chapters`}
            >
              <Text style={[styles.bookName, { color: theme.text }]}>{book.name}</Text>
              <Text style={[styles.bookMeta, { color: theme.textSecondary }]}>{book.chaptersCount} chapters</Text>
              <Text style={[styles.chevron, { color: theme.textSecondary }]}>›</Text>
            </TouchableOpacity>
          ))}
          <AttributionFooter theme={theme} translation="World English Bible" />
        </ScrollView>
      )}
      <BottomNav activeTab="bible" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn: { minWidth: 60 },
  backText: { fontSize: 16, fontFamily: fontFamily.medium },
  headerTitle: { fontSize: 18, fontFamily: fontFamily.bold },
  loadingWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, paddingHorizontal: 24 },
  errorText: { fontSize: 16, textAlign: 'center' },
  errorHint: { fontSize: 13, textAlign: 'center', lineHeight: 20 },
  retryBtn: { marginTop: 8, paddingVertical: 8, paddingHorizontal: 16, borderWidth: 1, borderRadius: radius.lg },
  retryText: { fontSize: 14, fontFamily: fontFamily.semibold },
  bookList: { padding: 16, paddingBottom: 24 },
  bookRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: 8,
  },
  bookName: { flex: 1, fontSize: 16, fontFamily: fontFamily.semibold },
  bookMeta: { fontSize: 12, marginRight: 8 },
  chevron: { fontSize: 18 },
  chapterList: { padding: 16, paddingBottom: 24 },
  chapterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: 8,
  },
  chapterRowText: { flex: 1, fontSize: 16, fontFamily: fontFamily.medium },
  chapterErrorBanner: {
    padding: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: 16,
  },
  chapterErrorText: { fontSize: 14, lineHeight: 20, marginBottom: 8 },
  dismissError: { alignSelf: 'flex-start' },
  dismissErrorText: { fontSize: 14, fontFamily: fontFamily.semibold },
  scroll: { flex: 1 },
  chapterContent: { padding: 20, paddingBottom: 32 },
  translationBadge: {
    fontSize: 11,
    fontFamily: fontFamily.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  chapterTitle: { fontSize: 22, fontFamily: fontFamily.bold, marginBottom: 20 },
  verse: { fontSize: 17, lineHeight: 28, marginBottom: 8 },
  verseNum: { fontSize: 12, opacity: 0.7 },
  attributionBox: {
    marginTop: 28,
    padding: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  attributionTitle: {
    fontSize: 11,
    fontFamily: fontFamily.bold,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 6,
  },
  attributionText: { fontSize: 13, lineHeight: 20, marginBottom: 8 },
  attributionFine: { fontSize: 12, lineHeight: 18, opacity: 0.9 },
});
