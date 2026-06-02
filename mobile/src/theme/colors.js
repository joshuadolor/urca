/**
 * Design system from template/catholic_home_dashboard_1
 * Colors: primary, background-light/dark, gold. Typography: Lexend. Radius: lg, xl.
 */
export const colors = {
  primary: '#135bec',
  backgroundLight: '#f6f6f8',
  backgroundDark: '#101622',
  gold: '#D4AF37',
  slate: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a',
  },
};

/** Template border radius: lg = 8, xl = 12 */
export const radius = {
  lg: 8,
  xl: 12,
  full: 9999,
};

/** Template primary button shadow (shadow-lg shadow-primary/20) */
export const primaryButtonShadow = {
  shadowColor: colors.primary,
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.2,
  shadowRadius: 12,
  elevation: 8,
};

/** Lexend font family names for use with @expo-google-fonts/lexend */
export const fontFamily = {
  light: 'Lexend_300Light',
  regular: 'Lexend_400Regular',
  medium: 'Lexend_500Medium',
  semibold: 'Lexend_600SemiBold',
  bold: 'Lexend_700Bold',
};

export const getTheme = (colorScheme) => {
  const isDark = colorScheme === 'dark';
  // Slightly lighter dark (slate-800) so screen isn't pitch black and content is visible
  const darkBackground = colors.slate[800];
  return {
    primary: colors.primary,
    gold: colors.gold,
    background: isDark ? darkBackground : colors.backgroundLight,
    text: isDark ? colors.slate[100] : colors.slate[900],
    textSecondary: isDark ? colors.slate[400] : colors.slate[500],
    border: isDark ? colors.slate[800] : colors.slate[200],
    card: isDark ? colors.slate[900] : '#ffffff',
    fontFamily,
    radius,
    primaryButtonShadow,
  };
};
