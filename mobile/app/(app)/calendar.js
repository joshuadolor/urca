/**
 * Roman Catholic liturgical calendar — works offline from bundled seed;
 * refreshes from API in the background when online (see LiturgicalCalendarProvider).
 */
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ThemedScrollView } from '../../src/components/ThemedScrollView';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar } from 'react-native-calendars';
import { useTheme } from '../../src/context/ThemeContext';
import { useLiturgicalCalendar } from '../../src/context/LiturgicalCalendarContext';
import { BottomNav } from '../../src/components/BottomNav';
import { fontFamily, radius } from '../../src/theme/colors';

function rankColor(rank, primary, muted) {
  switch (rank) {
    case 'solemnity':
      return primary;
    case 'feast':
      return '#c2410c';
    case 'memorial':
      return '#64748b';
    case 'optional':
      return '#94a3b8';
    default:
      return muted;
  }
}

export default function CalendarScreen() {
  const { theme } = useTheme();
  const { getPayload, ensureYear } = useLiturgicalCalendar();
  const now = new Date();
  const [current, setCurrent] = useState(
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
  );
  const [selected, setSelected] = useState(
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  );

  const y = parseInt(selected.slice(0, 4), 10);

  useEffect(() => {
    ensureYear(y);
  }, [y, ensureYear]);

  const payload = getPayload(y) || { events: [] };

  const markedDates = useMemo(() => {
    if (!payload?.events) return {};
    const m = {};
    for (const ev of payload.events) {
      if (!m[ev.date]) {
        m[ev.date] = { marked: true, dots: [] };
      }
      const c = rankColor(ev.rank, theme.primary, theme.textSecondary);
      if (m[ev.date].dots.length < 3) {
        m[ev.date].dots.push({ color: c });
      }
    }
    if (selected) {
      const prev = m[selected] || {};
      m[selected] = {
        ...prev,
        marked: true,
        selected: true,
        selectedColor: theme.primary,
        dots: prev.dots || [],
      };
    }
    return m;
  }, [payload, selected, theme.primary, theme.textSecondary]);

  const dayEvents = useMemo(
    () => (payload.events || []).filter((e) => e.date === selected),
    [payload, selected]
  );

  const onDayPress = useCallback(
    (day) => {
      setSelected(day.dateString);
    },
    []
  );

  const onMonthChange = useCallback(
    (month) => {
      const year = month.year;
      ensureYear(year);
      ensureYear(year - 1);
      ensureYear(year + 1);
      setCurrent(`${month.year}-${String(month.month).padStart(2, '0')}-01`);
    },
    [ensureYear]
  );

  const calTheme = {
    backgroundColor: theme.background,
    calendarBackground: theme.background,
    textSectionTitleColor: theme.textSecondary,
    selectedDayBackgroundColor: theme.primary,
    selectedDayTextColor: '#ffffff',
    todayTextColor: theme.primary,
    dayTextColor: theme.text,
    textDisabledColor: theme.border,
    dotColor: theme.primary,
    selectedDotColor: '#ffffff',
    arrowColor: theme.primary,
    monthTextColor: theme.text,
    textDayFontFamily: fontFamily.medium,
    textMonthFontFamily: fontFamily.semibold,
    textDayHeaderFontFamily: fontFamily.medium,
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Calendar</Text>
      </View>
      <Text style={[styles.hint, { color: theme.textSecondary }]}>
        Solemnities, feasts, and memorials (universal calendar). Works offline; updates quietly when you are online.
      </Text>
      <Calendar
        current={current}
        markedDates={markedDates}
        onDayPress={onDayPress}
        onMonthChange={onMonthChange}
        enableSwipeMonths
        theme={calTheme}
        style={styles.cal}
      />
      <View style={[styles.legend, { borderTopColor: theme.border }]}>
        <LegendDot color={theme.primary} label="Solemnity" textColor={theme.textSecondary} />
        <LegendDot color="#c2410c" label="Feast" textColor={theme.textSecondary} />
        <LegendDot color="#64748b" label="Memorial" textColor={theme.textSecondary} />
      </View>
      <ThemedScrollView style={styles.list} contentContainerStyle={styles.listContent}>
        <Text style={[styles.listTitle, { color: theme.text }]}>
          {selected}
        </Text>
        {dayEvents.length === 0 ? (
          <Text style={[styles.empty, { color: theme.textSecondary }]}>No listed feast this day.</Text>
        ) : (
          dayEvents.map((ev) => (
            <View
              key={`${ev.date}-${ev.title}`}
              style={[styles.eventCard, { backgroundColor: theme.card, borderColor: theme.border }]}
            >
              <View style={[styles.rankBar, { backgroundColor: rankColor(ev.rank, theme.primary, theme.border) }]} />
              <View style={styles.eventBody}>
                <Text style={[styles.eventTitle, { color: theme.text }]}>{ev.title}</Text>
                <Text style={[styles.eventRank, { color: theme.textSecondary }]}>{ev.rank}</Text>
              </View>
            </View>
          ))
        )}
      </ThemedScrollView>
      <BottomNav activeTab="calendar" />
    </SafeAreaView>
  );
}

function LegendDot({ color, label, textColor }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={[styles.legendLabel, { color: textColor }]}>{label}</Text>
    </View>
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
  hint: { fontSize: 12, paddingHorizontal: 16, paddingVertical: 10, lineHeight: 18 },
  cal: { marginBottom: 4 },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendLabel: { fontSize: 11, fontFamily: fontFamily.medium },
  list: { flex: 1 },
  listContent: { padding: 16, paddingBottom: 8 },
  listTitle: { fontSize: 14, fontFamily: fontFamily.semibold, marginBottom: 10 },
  empty: { fontSize: 14 },
  eventCard: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: radius.lg,
    marginBottom: 10,
    overflow: 'hidden',
  },
  rankBar: { width: 4 },
  eventBody: { flex: 1, padding: 12 },
  eventTitle: { fontSize: 16, fontFamily: fontFamily.medium, lineHeight: 22 },
  eventRank: { fontSize: 12, marginTop: 4, textTransform: 'capitalize' },
});
