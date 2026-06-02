const bcrypt = require('bcryptjs');
const config = require('../config');
const userRepository = require('../repositories/userRepository');

const SALT_ROUNDS = 10;

/**
 * Development helper: ensure a superadmin user exists for the web console (/admin).
 * Uses SUPERADMIN_EMAIL + SUPERADMIN_PASSWORD.
 *
 * Safe for current in-memory repository; on DB migration, adjust accordingly.
 */
async function ensureSuperadminSeeded() {
  const email = String(config.superadminEmail || '').trim().toLowerCase();
  const password = String(config.superadminPassword || '');

  if (!email || !password) return { seeded: false };

  const existing = userRepository.findByEmail(email);
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  if (!existing) {
    const user = userRepository.create({
      email,
      displayName: 'Superadmin',
      provider: 'email',
      passwordHash,
      emailVerified: true,
      role: 'superadmin',
    });
    return { seeded: true, created: true, id: user.id };
  }

  userRepository.update(existing.id, { passwordHash, role: 'superadmin', emailVerified: true });
  return { seeded: true, created: false, id: existing.id };
}

module.exports = { ensureSuperadminSeeded };

