/**
 * Full-screen branded splash shown while fonts/app are loading.
 * Professional, minimal, on-brand (URCA Catholic Home).
 */
import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { colors, fontFamily } from '../theme/colors';

export function SplashScreen() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.content}>
        <View style={styles.logoRing}>
          <Text style={styles.logoIcon}>⛪</Text>
        </View>
        <Text style={styles.title}>URCA</Text>
        <Text style={styles.subtitle}>Catholic Home</Text>
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="small" color={colors.gold} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundDark,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
  },
  logoRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(212, 175, 55, 0.15)',
    borderWidth: 2,
    borderColor: 'rgba(212, 175, 55, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  logoIcon: {
    fontSize: 36,
  },
  title: {
    fontSize: 32,
    fontFamily: fontFamily.bold,
    color: '#fff',
    letterSpacing: 3,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: fontFamily.medium,
    color: colors.slate[400],
    letterSpacing: 4,
    textTransform: 'uppercase',
    marginTop: 8,
  },
  loaderWrap: {
    marginTop: 40,
  },
});
