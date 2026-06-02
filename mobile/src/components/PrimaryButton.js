import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { colors, radius, primaryButtonShadow, fontFamily } from '../theme/colors';

/**
 * Primary CTA button matching template: bg-primary, white text, rounded-xl, shadow-lg shadow-primary/20, p-5.
 */
export function PrimaryButton({ title, onPress, loading, disabled, style, textStyle, testID }) {
  return (
    <TouchableOpacity
      testID={testID}
      style={[styles.button, (disabled || loading) && styles.disabled, style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.98}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={[styles.text, textStyle]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.primary,
    paddingVertical: 20,
    paddingHorizontal: 24,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
    ...primaryButtonShadow,
  },
  disabled: {
    opacity: 0.6,
  },
  text: {
    color: '#fff',
    fontSize: 18,
    fontFamily: fontFamily.bold,
  },
});
