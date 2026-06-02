const { loadEnv } = require('../loadEnv');
loadEnv();

const required = (key) => {
  const v = process.env[key];
  if (!v && process.env.NODE_ENV === 'production') {
    throw new Error(`Missing required env: ${key}`);
  }
  return v;
};

/** Default when `PORT` is unset (local development). */
const DEV_DEFAULT_PORT = 8020;
const port = parseInt(process.env.PORT || String(DEV_DEFAULT_PORT), 10);

const superadminEmail =
  (process.env.SUPERADMIN_EMAIL || '').trim().toLowerCase() ||
  '';
const superadminPassword = process.env.SUPERADMIN_PASSWORD || '';
const userDefaultPassword = process.env.USER_DEFAULT_PASSWORD || '';

module.exports = {
  env: process.env.NODE_ENV || 'development',
  port,
  apiBaseUrl: process.env.API_BASE_URL || `http://localhost:${port}`,

  jwt: {
    secret: required('JWT_SECRET') || 'dev-secret-min-32-characters-long',
    accessExpiry: process.env.JWT_ACCESS_EXPIRY || '15m',
    refreshExpiry: process.env.JWT_REFRESH_EXPIRY || '7d',
  },

  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    callbackUrl: process.env.GOOGLE_CALLBACK_URL || `http://localhost:${port}/api/auth/google/callback`,
  },

  ...(() => {
    const defaultOrigin = 'http://localhost:8021';
    const frontendOrigins = (process.env.FRONTEND_ORIGIN || defaultOrigin)
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean);
    return {
      /** Primary origin (OAuth redirects); first entry in FRONTEND_ORIGIN. */
      frontendOrigin: frontendOrigins[0] || defaultOrigin,
      /** All allowed browser origins for CORS (comma-separated FRONTEND_ORIGIN). */
      frontendOrigins,
    };
  })(),

  /** Preferred: single superadmin email for dev/admin console. */
  superadminEmail,
  /** Optional dev password used by startup seeder (not required if you register manually). */
  superadminPassword,
  /** Initial password for staff accounts created by superadmin (and password resets). */
  userDefaultPassword,
  /** Back-compat: comma-separated emails that receive superadmin role (register or login). */
  superadminEmails: [
    superadminEmail,
    ...(process.env.SUPERADMIN_EMAILS || '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  ].filter(Boolean),
};
