/**
 * ScrollView with theme-aware scroll indicators (iOS) and web scrollbar styling via global.css.
 */
import React from 'react';
import { ScrollView } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export function ThemedScrollView({ indicatorStyle, ...props }) {
  const { colorScheme } = useTheme();
  return (
    <ScrollView
      indicatorStyle={indicatorStyle ?? (colorScheme === 'dark' ? 'white' : 'black')}
      {...props}
    />
  );
}
