const bcrypt = require('bcryptjs');
const config = require('../config');
const userRepository = require('../repositories/userRepository');
const { assertPasswordMeetsRules } = require('../utils/passwordRules');

const SALT_ROUNDS = 10;

function getDefaultPassword() {
  const p = String(process.env.USER_DEFAULT_PASSWORD || config.userDefaultPassword || '').trim();
  if (!p) {
    const err = new Error('USER_DEFAULT_PASSWORD is not configured');
    err.statusCode = 500;
    throw err;
  }
  assertPasswordMeetsRules(p);
  return p;
}

async function hashPassword(plain) {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

async function createStaffUser({ email, displayName }) {
  const normalized = String(email || '').trim().toLowerCase();
  if (!normalized) {
    const err = new Error('Email is required');
    err.statusCode = 400;
    throw err;
  }
  if (userRepository.findByEmail(normalized)) {
    const err = new Error('Email already registered');
    err.statusCode = 409;
    throw err;
  }
  const passwordHash = await hashPassword(getDefaultPassword());
  const user = userRepository.create({
    email: normalized,
    displayName: displayName ? String(displayName).trim() : null,
    passwordHash,
    role: 'admin',
    emailVerified: true,
    provider: 'email',
  });
  return userRepository.toPublic(user);
}

async function resetPasswordToDefault(userId) {
  const user = userRepository.findById(userId);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  if (user.role === 'user') {
    const err = new Error('Cannot reset password for app-only users from the admin console');
    err.statusCode = 400;
    throw err;
  }
  const passwordHash = await hashPassword(getDefaultPassword());
  userRepository.update(userId, { passwordHash });
  return userRepository.toPublic(userRepository.findById(userId));
}

module.exports = { createStaffUser, resetPasswordToDefault };
