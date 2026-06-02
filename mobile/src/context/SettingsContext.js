/**
 * App settings stored only on the device (AsyncStorage).
 * No settings are sent to or stored on the backend.
 */
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@urca/settings';

const DEFAULTS = {
  themePreference: 'system', // 'light' | 'dark' | 'system'
  notificationsEnabled: true,
  bibleFontSize: 'medium',   // 'small' | 'medium' | 'large'
};

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULTS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          setSettings((prev) => ({ ...DEFAULTS, ...prev, ...parsed }));
        }
      } catch (e) {
        // keep defaults
      }
      setLoaded(true);
    })();
  }, []);

  const updateSetting = useCallback(async (key, value) => {
    setSettings((prev) => {
      const next = { ...prev, [key]: value };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const value = {
    settings,
    updateSetting,
    loaded,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
