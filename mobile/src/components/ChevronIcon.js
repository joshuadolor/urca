/**
 * Material chevron for list rows, CTAs, and prev/next controls.
 */
import React from 'react';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useTheme } from '../context/ThemeContext';

const ICON_NAMES = {
  left: 'chevron-left',
  right: 'chevron-right',
  up: 'keyboard-arrow-up',
  down: 'keyboard-arrow-down',
};

export function ChevronIcon({
  direction = 'right',
  size = 22,
  color,
  style,
}) {
  const { theme } = useTheme();
  return (
    <MaterialIcons
      name={ICON_NAMES[direction] ?? ICON_NAMES.right}
      size={size}
      color={color ?? theme.textSecondary}
      style={style}
    />
  );
}
