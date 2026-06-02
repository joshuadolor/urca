/**
 * Catholic Q&A (Learn). Uses faqApi; layout from template/catholic_q&a_&_apologetics_1.
 */
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
  Share,
} from 'react-native';
import { ThemedScrollView } from '../../src/components/ThemedScrollView';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useTheme } from '../../src/context/ThemeContext';
import { faqApi } from '../../src/api/client';
import { readFaqCache, writeFaqCache } from '../../src/services/faqCacheStorage';
import { BottomNav } from '../../src/components/BottomNav';
import { ScreenBackButton } from '../../src/components/ScreenBackButton';
import { ChevronIcon } from '../../src/components/ChevronIcon';
import { cn } from '../../src/lib/cn';

/** Scripture / Catechism citation — soft panel, no accent bar. */
function RefPanel({ label, body, citation }) {
  if (!body && !citation) return null;
  return (
    <View className="mb-3 rounded-lg bg-slate-100/90 px-3.5 py-3 dark:bg-slate-900/70">
      <Text className="mb-1.5 text-sm font-semibold text-slate-800 dark:text-slate-200">{label}</Text>
      {body ? (
        <Text className="text-sm leading-[22px] text-slate-600 dark:text-slate-300">{body}</Text>
      ) : null}
      {citation ? (
        <Text
          className={cn(
            'text-sm text-slate-500 dark:text-slate-400',
            body ? 'mt-2' : ''
          )}
        >
          {citation}
        </Text>
      ) : null}
    </View>
  );
}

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
    return () => {
      cancelled = true;
    };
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
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
      <View className="flex-row items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-700">
        <ScreenBackButton onPress={() => router.back()} />
        <Text className="font-semibold text-[17px] text-slate-900 dark:text-slate-100">Catholic Q&A</Text>
        <View className="min-w-[60px]" />
      </View>
      {loading && !questions.length ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : error && !questions.length ? (
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-center text-base text-slate-900 dark:text-slate-100">{error}</Text>
        </View>
      ) : (
        <>
          <ThemedScrollView
            className="flex-1"
            contentContainerClassName="pb-[100px]"
            showsVerticalScrollIndicator={false}
          >
            <View className="px-5 pb-2 pt-4">
              <Text className="font-bold text-xl text-slate-900 dark:text-slate-100">Common Questions</Text>
              <Text className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">
                Defending the Catholic Faith with Scripture
              </Text>
            </View>
            <View className="py-3">
              <ThemedScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerClassName="flex-row gap-2 px-4"
              >
                {topics.map((t) => {
                  const isAll = t.slug === 'all';
                  const isSelected =
                    (isAll && !selectedTopicId) || (!isAll && selectedTopicId === t.id);
                  return (
                    <Pressable
                      key={t.id}
                      onPress={() => setSelectedTopicId(isAll ? null : t.id)}
                      className={cn(
                        'mr-2 rounded-full px-4 py-2.5 active:opacity-80',
                        isSelected ? 'bg-primary' : 'bg-transparent'
                      )}
                    >
                      <Text
                        className={cn(
                          'text-[13px] font-medium',
                          isSelected ? 'font-semibold text-white' : 'text-slate-500 dark:text-slate-400'
                        )}
                      >
                        {t.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </ThemedScrollView>
            </View>
            {loading ? (
              <ActivityIndicator
                size="small"
                color={theme.primary}
                className="my-6"
              />
            ) : (
              <View className="gap-3 p-4">
                {filteredQuestions.map((q) => {
                  const isExpanded = expandedId === q.id;
                  return (
                    <View
                      key={q.id}
                      className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
                    >
                      <Pressable
                        onPress={() => toggleExpand(q.id)}
                        className="flex-row items-center justify-between p-4 active:opacity-80"
                      >
                        <Text
                          className="flex-1 font-semibold text-base text-slate-900 dark:text-slate-100"
                        >
                          {q.question}
                        </Text>
                        <ChevronIcon
                          direction={isExpanded ? 'up' : 'down'}
                          size={24}
                          color={theme.textSecondary}
                          style={{ marginLeft: 8 }}
                        />
                      </Pressable>
                      {isExpanded && (
                        <View className="px-4 pb-4 pt-0">
                          <Text className="mb-3 text-[15px] leading-[22px] text-slate-900 dark:text-slate-100">
                            {q.answer}
                          </Text>
                          {q.scriptureRef ? (
                            <RefPanel
                              label="Scripture"
                              body={
                                q.scriptureQuote && q.scriptureQuote !== q.scriptureRef
                                  ? q.scriptureQuote
                                  : null
                              }
                              citation={q.scriptureRef}
                            />
                          ) : null}
                          {q.catechismRef ? (
                            <RefPanel
                              label="Catechism"
                              body={
                                q.catechismQuote && q.catechismQuote !== q.catechismRef
                                  ? q.catechismQuote
                                  : null
                              }
                              citation={q.catechismRef}
                            />
                          ) : null}
                          <Pressable
                            onPress={() => shareAnswer(q)}
                            className="mt-1 flex-row items-center gap-1.5 self-start py-2 active:opacity-70"
                            accessibilityRole="button"
                            accessibilityLabel="Share answer"
                          >
                            <MaterialIcons name="share" size={18} color={theme.primary} />
                            <Text className="text-sm font-medium text-primary dark:text-primary-light">
                              Share
                            </Text>
                          </Pressable>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            )}
          </ThemedScrollView>
          <BottomNav activeTab="learn" />
        </>
      )}
    </SafeAreaView>
  );
}
