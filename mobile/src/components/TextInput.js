import React from 'react';
import { View, TextInput as RNTextInput, Text, StyleSheet } from 'react-native';
import { colors, radius, fontFamily } from '../theme/colors';

/**
 * Text input matching template: border, rounded-lg, slate borders; theme-aware for dark mode.
 */
export function TextInput({
  label,
  error,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  autoCapitalize,
  autoCorrect,
  editable = true,
  testID,
  theme,
  ...rest
}) {
  const t = theme || {
    border: colors.slate[200],
    card: '#ffffff',
    text: colors.slate[900],
    textSecondary: colors.slate[400],
  };
  return (
    <View style={styles.wrapper}>
      {label ? (
        <Text style={[styles.label, { color: t.textSecondary }]}>{label}</Text>
      ) : null}
      <RNTextInput
        testID={testID}
        style={[
          styles.input,
          {
            borderColor: t.border,
            backgroundColor: t.card,
            color: t.text,
          },
          error && styles.inputError,
          !editable && styles.inputDisabled,
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={t.textSecondary}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize}
        autoCorrect={autoCorrect}
        editable={editable}
        accessibilityLabel={label || placeholder}
        {...rest}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 16 },
  label: {
    fontSize: 14,
    fontFamily: fontFamily.medium,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingVertical: 14,
    paddingHorizontal: 16,
    fontSize: 16,
    fontFamily: fontFamily.regular,
  },
  inputError: { borderColor: '#dc2626' },
  inputDisabled: { backgroundColor: colors.slate[100], color: colors.slate[500] },
  errorText: { fontSize: 12, color: '#dc2626', marginTop: 4, fontFamily: fontFamily.regular },
});
