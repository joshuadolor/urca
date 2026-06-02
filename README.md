# URCA

Roman Catholic mobile app — React Native (Expo) + Node.js (Express) backend.

## Environment (one file)

All configuration lives in **`.env` at the repo root** (backend, mobile, and Docker Compose).

```bash
cp .env.example .env
```

Edit `.env` and set at least:

- `JWT_SECRET` — any long random string (32+ characters). The example default is fine for local dev.
- `SUPERADMIN_EMAIL` / `SUPERADMIN_PASSWORD` — for the web admin console (seeded on backend startup).
- `EXPO_PUBLIC_API_URL` — API URL for the mobile app (default `http://localhost:8020`; use your LAN IP on a physical device).

Do not use `backend/.env` or `mobile/.env`; only the root file is loaded.

## How to start the whole app

You need **two terminals**: one for the backend, one for the mobile app.

### 1. Backend

```bash
cd backend
npm install
npm run dev
```

The API runs at **http://localhost:8020** (default; override with `PORT` in root `.env`). Leave this terminal open.

### 2. Mobile app

Open a **second terminal**:

```bash
cd mobile
npm install
npm start
```

- Metro uses port **8021** (see `mobile/metro.config.js`).
- Press **`i`** for iOS simulator, **`a`** for Android emulator, or scan the QR code with Expo Go.
- On a physical device, set `EXPO_PUBLIC_API_URL` in root `.env` to your machine’s IP (e.g. `http://192.168.1.10:8020`).

### Summary

| Terminal 1 (backend) | Terminal 2 (mobile) |
|---------------------|--------------------|
| `cd backend && npm install && npm run dev` | `cd mobile && npm install && npm start` |

Backend: **http://localhost:8020**  
Expo / Metro: **http://localhost:8021**

### Docker

From the repo root (uses root `.env`):

```bash
docker compose up --build
```

---

## Superadmin (web)

The mobile app has **no login**. Operators use the backend’s static **superadmin console**:

1. Set **`SUPERADMIN_EMAIL`**, **`SUPERADMIN_PASSWORD`**, and **`USER_DEFAULT_PASSWORD`** in root **`.env`**.
2. Restart the backend; it seeds the superadmin for **`/admin`**.
3. Open **http://localhost:8020/admin**. Superadmins can manage **feedback**, **FAQ**, **users** (create staff, reset passwords). Staff **admin** users can manage feedback and FAQ only; use **Profile** to change their own password.

Optional **Google OAuth**: set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_CALLBACK_URL` in `.env`, plus `FRONTEND_ORIGIN` for CORS.

---

## Project layout

- **`backend/`** — Express API (auth, JWT, Google OAuth).
- **`mobile/`** — Expo React Native app. See `mobile/README.md`.
- **`template/`** — Design reference (HTML/CSS) for the app’s look and feel.

## Running tests

- **Backend:** `cd backend && npm test`
- **Mobile E2E (Maestro):** install [Maestro](https://maestro.mobile.dev/), then `cd mobile && maestro test .maestro/flows/home-smoke.yaml`
