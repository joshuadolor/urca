/**
 * Catholic Q&A (Learn). Uses faqApi; layout from template/catholic_q&a_&_apologetics_1.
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
  Share,
} from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../../src/context/ThemeContext';
import { faqApi } from '../../src/api/client';
import { readFaqCache, writeFaqCache } from '../../src/services/faqCacheStorage';
import { BottomNav } from '../../src/components/BottomNav';
import { colors, fontFamily, radius } from '../../src/theme/colors';

export default function FaqScreen() {
  const { theme } = useTheme();
  const [topics, setTopics] = useState([]);
  const [allQuestions, setAllQuestions] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTopicId, setSelectedTopicId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    let cancelled = false;
    let hadDisk = false;
    (async () => {
      const cached = await readFaqCache();
      if (!cancelled && cached?.topics?.length && cached?.questions?.length) {
        hadDisk = true;
        setTopics(cached.topics);
        setAllQuestions(cached.questions);
        setQuestions(cached.questions);
        setLoading(false);
      }
      try {
        const [topRes, qRes] = await Promise.all([
          faqApi.getTopics(),
          faqApi.getQuestions(),
        ]);
        if (!cancelled) {
          if (topRes?.data?.topics) setTopics(topRes.data.topics);
          const list = qRes?.data?.questions || [];
          setAllQuestions(list);
          setQuestions(list);
          if (topRes?.data?.topics && list.length) {
            await writeFaqCache(topRes.data.topics, list);
          }
          setError(null);
        }
      } catch (e) {
        if (!cancelled && !hadDisk) setError(e.message || 'Failed to load');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (selectedTopicId == null || selectedTopicId === 'topic-1') {
      setQuestions(allQuestions);
      return;
    }
    let cancelled = false;
    faqApi.getQuestions(selectedTopicId).then((res) => {
      if (!cancelled && res?.data?.questions) setQuestions(res.data.questions);
    }).catch((e) => {
      if (!cancelled) setError(e.message);
    });
    return () => { cancelled = true; };
  }, [selectedTopicId, allQuestions.length]);

  const filteredQuestions = search.trim()
    ? questions.filter(
        (q) =>
          q.question.toLowerCase().includes(search.toLowerCase()) ||
          (q.answer && q.answer.toLowerCase().includes(search.toLowerCase()))
      )
    : questions;

  const toggleExpand = (id) => setExpandedId((cur) => (cur === id ? null : id));
  const shareAnswer = async (q) => {
    try {
      await Share.share({
        message: `${q.question}\n\n${q.answer}${q.scriptureRef ? `\n\n${q.scriptureRef}` : ''}`,
        title: q.question,
      });
    } catch (_) {}
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={[styles.backText, { color: theme.primary }]}>‹ Learn</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Catholic Q&A</Text>
        <View style={styles.backBtn} />
      </View>
      {loading && !questions.length ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : error && !questions.length ? (
        <View style={styles.loadingWrap}>
          <Text style={[styles.errorText, { color: theme.text }]}>{error}</Text>
        </View>
      ) : (
        <>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={[styles.sectionHead, { borderColor: theme.border }]}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Common Questions</Text>
              <Text style={[styles.sectionSubtitle, { color: theme.textSecondary }]}>
                Defending the Catholic Faith with Scripture
              </Text>
            </View>
            <View style={styles.chipRow}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
                {topics.map((t) => {
                  const isAll = t.slug === 'all';
                  const isSelected =
                    (isAll && !selectedTopicId) || (!isAll && selectedTopicId === t.id);
                  return (
                    <TouchableOpacity
                      key={t.id}
                      onPress={() => setSelectedTopicId(isAll ? null : t.id)}
                      style={[
                        styles.chip,
                        isSelected && { backgroundColor: theme.primary },
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          { color: isSelected ? '#fff' : theme.textSecondary },
                          isSelected && styles.chipTextBold,
                        ]}
                      >
                        {t.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
            {loading ? (
              <ActivityIndicator size="small" color={colors.primary} style={{ marginVertical: 24 }} />
            ) : (
              <View style={styles.cardList}>
                {filteredQuestions.map((q) => {
                  const isExpanded = expandedId === q.id;
                  return (
                    <View
                      key={q.id}
                      style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
                    >
                      <TouchableOpacity
                        onPress={() => toggleExpand(q.id)}
                        style={styles.cardHeader}
                        activeOpacity={0.8}
                      >
                        <Text style={[styles.cardQuestion, { color: theme.text }]} numberOfLines={2}>
                          {q.question}
                        </Text>
                        <Text style={[styles.expandIcon, { color: theme.textSecondary }]}>
                          {isExpanded ? '∧' : '∨'}
                        </Text>
                      </TouchableOpacity>
                      {isExpanded && (
                        <View style={styles.cardBody}>
                          <Text style={[styles.answer, { color: theme.text }]}>{q.answer}</Text>
                          {q.scriptureRef && (
                            <View style={[styles.refBlock, { borderColor: colors.primary }]}>
                              <Text style={[styles.refLabel, { color: colors.primary }]}>
                                Scripture Reference
                              </Text>
                              <Text style={[styles.refQuote, { color: theme.text }]}>
                                {q.scriptureQuote || q.scriptureRef}
                              </Text>
                            </View>
                          )}
                          {q.catechismRef && (
                            <View style={[styles.refBlock, { borderColor: theme.primary }]}>
                              <Text style={[styles.refLabel, { color: theme.primary }]}>
                                Catechism Reference
                              </Text>
                              <Text style={[styles.refQuote, { color: theme.text }]}>
                                {q.catechismQuote || q.catechismRef}
                              </Text>
                            </View>
                          )}
                          <View style={styles.cardActions}>
                            <TouchableOpacity
                              onPress={() => shareAnswer(q)}
                              style={[styles.actionBtn, { backgroundColor: `${theme.primary}15` }]}
                            >
                              <Text style={[styles.actionBtnText, { color: theme.primary }]}>
                                Share Answer
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            )}
          </ScrollView>
          <BottomNav activeTab="learn" />
        </>
      )}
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
  headerTitle: { fontSize: 17, fontFamily: fontFamily.semibold },
  loadingWrap: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { fontSize: 16 },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 100 },
  sectionHead: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  sectionTitle: { fontSize: 20, fontFamily: fontFamily.bold },
  sectionSubtitle: { fontSize: 13, marginTop: 4 },
  chipRow: { paddingVertical: 12 },
  chips: { paddingHorizontal: 16, gap: 8, flexDirection: 'row' },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.full,
    marginRight: 8,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  chipText: { fontSize: 13, fontFamily: fontFamily.medium },
  chipTextBold: { fontFamily: fontFamily.semibold },
  cardList: { padding: 16, gap: 12 },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  cardQuestion: { flex: 1, fontSize: 16, fontFamily: fontFamily.semibold },
  expandIcon: { fontSize: 18, marginLeft: 8 },
  cardBody: { paddingHorizontal: 16, paddingBottom: 16, paddingTop: 0 },
  answer: { fontSize: 15, lineHeight: 22, marginBottom: 12 },
  refBlock: {
    borderLeftWidth: 4,
    padding: 12,
    marginBottom: 12,
    borderRadius: 4,
  },
  refLabel: {
    fontSize: 11,
    fontFamily: fontFamily.bold,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 6,
  },
  refQuote: { fontSize: 14, fontStyle: 'italic' },
  cardActions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  actionBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionBtnText: { fontSize: 13, fontFamily: fontFamily.bold },
});
