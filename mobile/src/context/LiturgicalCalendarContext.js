import React, {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  useRef,
} from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../api/config';

const SEED = require('../data/liturgicalCalendarSeed.json');

const STORAGE_KEY = (year) => `urca_lit_cal_v1_${year}`;
/** Short delay so first paint uses seed/disk; then network refresh without blocking launch. */
const INITIAL_SYNC_DELAY_MS = 400;
/** Avoid hammering the API on HMR remounts and tab revisits. */
const SYNC_TTL_MS = 30 * 60 * 1000;

async function readDiskYear(year) {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY(year));
    if (raw) {
      const p = JSON.parse(raw);
      if (p?.events && Array.isArray(p.events)) return p;
    }
  } catch (_) {}
  const y = SEED.years[String(year)];
  return y || { version: SEED.version || 1, year, events: [] };
}

async function writeDiskYear(year, payload) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY(year), JSON.stringify(payload));
  } catch (_) {}
}

async function fetchYearNetwork(year) {
  const url = `${API_BASE_URL}/api/liturgy/calendar/${year}`;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 12000);
  try {
    const res = await fetch(url, { method: 'GET', signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (!json?.data?.events) throw new Error('Bad payload');
    return json.data;
  } finally {
    clearTimeout(t);
  }
}

const LiturgicalCalendarContext = createContext(null);

export function LiturgicalCalendarProvider({ children }) {
  const [cache, setCache] = useState({});
  const syncingRef = useRef(false);
  const lastSyncedAtRef = useRef(0);

  const mergeYear = useCallback((year, payload) => {
    setCache((c) => ({ ...c, [year]: payload }));
  }, []);

  const ensureYear = useCallback(async (year) => {
    const y = parseInt(year, 10);
    if (!Number.isFinite(y)) return;
    const payload = await readDiskYear(y);
    mergeYear(y, payload);
  }, [mergeYear]);

  const warmYears = useCallback(
    async (years) => {
      const unique = [...new Set(years.filter((n) => Number.isFinite(n)))];
      const updates = {};
      await Promise.all(
        unique.map(async (y) => {
          updates[y] = await readDiskYear(y);
        })
      );
      setCache((c) => ({ ...c, ...updates }));
    },
    []
  );

  const syncYears = useCallback(
    async (years, { force = false } = {}) => {
      const unique = [...new Set(years.filter((n) => Number.isFinite(n)))];
      if (!unique.length) return;
      if (!force && Date.now() - lastSyncedAtRef.current < SYNC_TTL_MS) return;
      if (syncingRef.current) return;
      syncingRef.current = true;
      try {
        for (const y of unique) {
          try {
            const data = await fetchYearNetwork(y);
            await writeDiskYear(y, data);
            mergeYear(y, data);
          } catch (_) {
            /* offline or error — keep seed/disk */
          }
        }
        lastSyncedAtRef.current = Date.now();
      } finally {
        syncingRef.current = false;
      }
    },
    [mergeYear]
  );

  useEffect(() => {
    const cy = new Date().getFullYear();
    warmYears([cy - 1, cy, cy + 1]);
  }, [warmYears]);

  useEffect(() => {
    const cy = new Date().getFullYear();
    const t = setTimeout(() => {
      syncYears([cy - 1, cy, cy + 1]);
    }, INITIAL_SYNC_DELAY_MS);
    return () => clearTimeout(t);
  }, [syncYears]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        const cy = new Date().getFullYear();
        syncYears([cy - 1, cy, cy + 1]);
      }
    });
    return () => sub.remove();
  }, [syncYears]);

  const getPayload = useCallback((year) => cache[year] || null, [cache]);

  const value = useMemo(
    () => ({
      cache,
      ensureYear,
      warmYears,
      syncYears,
      getPayload,
    }),
    [cache, ensureYear, warmYears, syncYears, getPayload]
  );

  return (
    <LiturgicalCalendarContext.Provider value={value}>{children}</LiturgicalCalendarContext.Provider>
  );
}

export function useLiturgicalCalendar() {
  const ctx = useContext(LiturgicalCalendarContext);
  if (!ctx) throw new Error('useLiturgicalCalendar must be used within LiturgicalCalendarProvider');
  return ctx;
}
