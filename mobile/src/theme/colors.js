/**
 * Design system from template/catholic_home_dashboard_1
 * Colors: primary, background-light/dark, gold. Typography: Lexend. Radius: lg, xl.
 */
export const colors = {
  /** Brand blue on light backgrounds */
  primary: '#135bec',
  /** Lighter blue for text/icons on dark backgrounds (#101622) */
  primaryOnDark: '#7eb0ff',
  backgroundLight: '#f6f6f8',
  backgroundDark: '#101622',
  gold: '#D4AF37',
  /** Rosary screen accent (template wood tone) */
  rosaryPrimary: '#8B5E3C',
  /** Warm parchment for rosary labels on dark background (#101622) */
  rosaryPrimaryOnDark: '#E0B88A',
  /** Rosary beads / buttons on dark backgrounds */
  rosaryFillOnDark: '#C48858',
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
  return {
    primary: isDark ? colors.primaryOnDark : colors.primary,
    rosaryPrimary: isDark ? colors.rosaryPrimaryOnDark : colors.rosaryPrimary,
    rosaryFill: isDark ? colors.rosaryFillOnDark : colors.rosaryPrimary,
    gold: colors.gold,
    background: isDark ? colors.backgroundDark : colors.backgroundLight,
    text: isDark ? colors.slate[100] : colors.slate[900],
    textSecondary: isDark ? colors.slate[400] : colors.slate[500],
    border: isDark ? colors.slate[700] : colors.slate[200],
    card: isDark ? colors.slate[900] : '#ffffff',
    fontFamily,
    radius,
    primaryButtonShadow,
  };
};
