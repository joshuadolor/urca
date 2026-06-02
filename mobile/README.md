# URCA Mobile (React Native / Expo)

Roman Catholic devotional app — React Native with **Expo** and **Expo Router**. **No account or sign-in** in the app; the API serves content and accepts anonymous feedback.

## Features

| Area | What you get |
|------|----------------|
| **Home** | Catholic home dashboard: verse of the day, rosary shortcut, **today’s Gospel** (from USCCB when the API can reach it), saint card, quotes, evening examination link. Pull to refresh; **cached** when offline. |
| **Bible** | Browse books and read chapters (API-backed; uses public-domain WEB text where available). |
| **Calendar** | **Liturgical calendar** (solemnities, feasts, memorials) with month view and per-day details. **Works offline** using a bundled seed (several years); quietly refreshes from `/api/liturgy/calendar/:year` when online and caches in **AsyncStorage**. |
| **Rosary** | Interactive bead-by-bead rosary with mystery text; **mystery set for “today”** can follow liturgical season when the API provides USCCB context (`/api/liturgy/rosary-today`), with a local weekday fallback. |
| **Learn (Q&A)** | Catholic Q&A from the backend FAQ API (topics, search, expandable answers, share). |
| **Profile** | Short intro and link to Settings. |
| **Settings** | Theme (system / light / dark), privacy & terms, **send feedback** (optional email; no account required). |

**Superadmin** (feedback inbox, users, FAQ API) uses the **web console** on the backend at **`/admin`** (see repo root README).

Bottom tabs: **Home**, **Bible**, **Cal**, **Prayers** (rosary), **Learn**, **Profile**.

## Setup

```bash
npm install
```

Environment variables are read from the **repo root** `.env` (see root `.env.example`). Set:

- `EXPO_PUBLIC_API_URL` — backend base URL (default `http://localhost:8020`).

On a **physical device**, use your machine’s LAN IP in root `.env` (e.g. `http://192.168.1.x:8020`), not `localhost`. Restart Metro after changing `.env`.

## Run

```bash
npm start
```

(`npm start` uses Metro on **8021**; see `metro.config.js`.)

Then press `i` for iOS simulator, `a` for Android emulator, or scan the QR code with Expo Go.

If Metro says it is running in **CI mode** (reloads disabled), start without `CI`, e.g. `CI= npx expo start`.

The dev server uses **port 8021** by default (`metro.config.js` and `npm start`) so it does not clash with another app on **8081**. If you see `GetEnv.NoBoolean`, an env var is set to an empty string (e.g. `CI=` or `EXPO_DEBUG=`); unset it or set a real value (`CI=0` or remove the line).

On a device, use **Dev settings → Debug server host** with your LAN IP and **8021** (or run `adb reverse tcp:8021 tcp:8021` on Android).

Expo **`--tunnel`** in this CLI version expects Metro on **8081**; use the default dev server without tunnel, or temporarily use port 8081 if you require tunneling.

Keep the **backend** running for dashboard, Bible, feedback, and online calendar refresh. Calendar still shows **seeded** feasts offline.

## E2E tests (Maestro)

Install [Maestro](https://maestro.mobile.dev/) then:

1. Start the app in a simulator/emulator (backend optional for basic smoke).
2. Run:

```bash
maestro test .maestro/flows/home-smoke.yaml
maestro test .maestro/flows/rosary-daily.yaml
```

`appId` in flows is `com.urca.app` (from `app.json`). For Expo Go, use the Expo Go bundle id and update the flow `appId` if needed.

## Design system

**NativeWind (Tailwind CSS)** is the primary styling approach — use `className` on React Native components, matching patterns from `template/` HTML mockups.

| File | Purpose |
|------|---------|
| `tailwind.config.js` | Colors, fonts, radii (from template) |
| `global.css` | Tailwind directives (imported in `app/_layout.js`) |
| `src/lib/cn.js` | `cn()` helper for conditional classes |
| `src/theme/colors.js` | Legacy tokens — still used by screens not yet migrated |

Dark mode: `ThemeProvider` sets the `dark` class on the root; use `dark:` variants (e.g. `bg-background-light dark:bg-background-dark`, `text-primary dark:text-primary-light`).

After changing Tailwind or Metro config, restart with **`npm run start:clear`**.

New screens and components should use NativeWind. Existing `StyleSheet` screens can be migrated gradually.
