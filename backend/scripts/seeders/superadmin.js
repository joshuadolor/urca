const { ensureSuperadminSeeded } = require('../../src/services/superadminSeeder');

async function run() {
  const result = await ensureSuperadminSeeded();
  if (!result.seeded) {
    return {
      skipped: true,
      reason: 'Set SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD in root .env',
    };
  }
  return {
    email: process.env.SUPERADMIN_EMAIL?.trim().toLowerCase(),
    created: result.created,
    id: result.id,
  };
}

module.exports = { run };
