#!/usr/bin/env node
/**
 * Writes bundled liturgical calendar JSON for offline mobile use.
 * Prefer: cd backend && npm run seed  (runs all seeders)
 * Or:     npm run generate-calendar-seed
 */
const { loadEnv } = require('../src/loadEnv');
const calendar = require('./seeders/calendar');

loadEnv();

calendar
  .run()
  .then((r) => console.log('Wrote', r.path, `(${r.years} years)`))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
