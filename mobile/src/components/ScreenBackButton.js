/**
 * Top-nav back control: Material chevron-left (replaces "‹ Back" text).
 */
import React from 'react';
import { Pressable } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { ChevronIcon } from './ChevronIcon';

export function ScreenBackButton({ onPress, accessibilityLabel = 'Back', className = 'min-w-[60px] justify-center py-1 active:opacity-70' }) {
  const { theme } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      className={className}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      <ChevronIcon direction="left" size={28} color={theme.primary} />
    </Pressable>
  );
}
