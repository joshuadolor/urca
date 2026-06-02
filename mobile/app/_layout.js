import '../global.css';
import React, { useState, useEffect } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from '@expo-google-fonts/lexend/useFonts';
import {
  Lexend_300Light,
  Lexend_400Regular,
  Lexend_500Medium,
  Lexend_600SemiBold,
  Lexend_700Bold,
} from '@expo-google-fonts/lexend';
import { SettingsProvider } from '../src/context/SettingsContext';
import { ThemeProvider, useTheme } from '../src/context/ThemeContext';
import { LiturgicalCalendarProvider } from '../src/context/LiturgicalCalendarContext';
import { PublicContentPrefetchProvider } from '../src/context/PublicContentPrefetchProvider';
import { SplashScreen } from '../src/components/SplashScreen';

function RootContent() {
  const { colorScheme } = useTheme();
  const [fontsLoaded] = useFonts({
    Lexend_300Light,
    Lexend_400Regular,
    Lexend_500Medium,
    Lexend_600SemiBold,
    Lexend_700Bold,
  });
  const [showApp, setShowApp] = useState(false);

  // If fonts don't load (e.g. some iOS simulators), show app after short delay
  useEffect(() => {
    const t = setTimeout(() => setShowApp(true), 800);
    return () => clearTimeout(t);
  }, []);

  const ready = fontsLoaded || showApp;

  if (!ready) {
    return <SplashScreen />;
  }

  return (
    <>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <View className="flex-1">
        <LiturgicalCalendarProvider>
          <PublicContentPrefetchProvider>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { flex: 1 },
              }}
            />
          </PublicContentPrefetchProvider>
        </LiturgicalCalendarProvider>
      </View>
    </>
  );
}

export default function RootLayout() {
  return (
    <SettingsProvider>
      <ThemeProvider>
        <RootContent />
      </ThemeProvider>
    </SettingsProvider>
  );
}
