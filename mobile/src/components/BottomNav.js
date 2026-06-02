/**
 * Bottom tab bar for (app): Home, Bible, Calendar, Prayers, Learn, Profile.
 * Styled with NativeWind (Tailwind) — see template/catholic_home_dashboard_1.
 */
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Link } from 'expo-router';
import { cn } from '../lib/cn';

const TABS = [
  { key: 'home', label: 'Home', icon: '⛪', route: '/home' },
  { key: 'bible', label: 'Bible', icon: '📖', route: '/bible' },
  { key: 'calendar', label: 'Cal', icon: '📅', route: '/calendar' },
  { key: 'rosary', label: 'Rosary', icon: '📿', route: '/rosary' },
  { key: 'learn', label: 'Learn', icon: '✎', route: '/faq' },
  { key: 'profile', label: 'Profile', icon: '👤', route: '/profile' },
];

const TAB_HIT_SLOP = { top: 12, bottom: 12, left: 8, right: 8 };

export function BottomNav({ activeTab }) {
  return (
    <View
      className="z-10 min-h-16 flex-row items-center justify-between border-t border-slate-200 bg-background-light px-2 pb-7 pt-3 dark:border-slate-700 dark:bg-background-dark"
      collapsable={false}
    >
      {TABS.map((tab) => {
        const isActive = activeTab === tab.key;

        return (
          <Link key={tab.key} href={tab.route} replace asChild>
            <Pressable
              className="min-h-12 flex-1 items-center justify-center py-1.5 active:opacity-70"
              hitSlop={TAB_HIT_SLOP}
              accessibilityRole="button"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: isActive }}
            >
              <View className={cn('mb-0.5 h-1 w-1 rounded-full', isActive ? 'bg-primary' : 'bg-transparent')} />
              <Text
                className={cn(
                  'text-2xl leading-7',
                  isActive ? 'text-primary dark:text-primary-light' : 'text-slate-500 dark:text-slate-400'
                )}
              >
                {tab.icon}
              </Text>
              <Text
                className={cn(
                  'mt-0.5 text-[10px] uppercase tracking-wide',
                  isActive
                    ? 'font-bold text-primary dark:text-primary-light'
                    : 'font-medium text-slate-500 dark:text-slate-400'
                )}
              >
                {tab.label}
              </Text>
            </Pressable>
          </Link>
        );
      })}
    </View>
  );
}
