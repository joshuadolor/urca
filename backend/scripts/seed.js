#!/usr/bin/env node
/**
 * Run all backend seeders (superadmin, FAQ file, mobile calendar bundle, static content check).
 *
 *   cd backend && npm run seed
 *   npm run seed -- --reset    # reset FAQ JSON to spec (overwrites faqContent.json)
 *   npm run seed -- --only calendar
 */
const { loadEnv } = require('../src/loadEnv');
const { runAllSeeders, runSeeder, SEEDERS } = require('./seeders');

loadEnv();

const args = process.argv.slice(2);
const reset = args.includes('--reset');
const onlyIdx = args.indexOf('--only');
const only = onlyIdx >= 0 ? args[onlyIdx + 1] : null;

if (onlyIdx >= 0 && !only) {
  console.error('Usage: npm run seed [-- --reset] [-- --only <name>]');
  console.error(`Seeders: ${SEEDERS.map((s) => s.name).join(', ')}`);
  process.exit(1);
}

async function main() {
  console.log('URCA seed');
  if (reset) console.log('(FAQ will be reset to static seed)\n');
  else console.log('');

  if (only) {
    await runSeeder(only, { reset });
  } else {
    await runAllSeeders({ reset });
  }

  console.log('\nDone.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
