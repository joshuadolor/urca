import React, { createContext, useContext } from 'react';
import { View, useColorScheme } from 'react-native';
import { getTheme } from '../theme/colors';
import { useSettings } from './SettingsContext';
import { cn } from '../lib/cn';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const systemScheme = useColorScheme();
  const { settings } = useSettings();
  // Device-only setting: themePreference ('light' | 'dark' | 'system')
  const colorScheme =
    settings.themePreference && settings.themePreference !== 'system'
      ? settings.themePreference
      : (systemScheme ?? 'light');
  const theme = getTheme(colorScheme);
  return (
    <ThemeContext.Provider value={{ colorScheme, theme }}>
      <View className={cn('flex-1 bg-background-light dark:bg-background-dark', colorScheme === 'dark' && 'dark')}>
        {children}
      </View>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
