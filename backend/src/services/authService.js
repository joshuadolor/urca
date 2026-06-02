const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const userRepository = require('../repositories/userRepository');

const SALT_ROUNDS = 10;

function isSuperadminEmail(email) {
  return config.superadminEmails.includes(String(email || '').trim().toLowerCase());
}

/** Grant superadmin if email is listed in SUPERADMIN_EMAIL / SUPERADMIN_EMAILS (env). */
function promoteSuperadminIfNeeded(user) {
  if (!user) return user;
  if (isSuperadminEmail(user.email) && user.role !== 'superadmin') {
    userRepository.update(user.id, { role: 'superadmin' });
    return userRepository.findById(user.id);
  }
  return user;
}

function generateTokens(user) {
  const payload = { userId: user.id, email: user.email };
  const accessToken = jwt.sign(payload, config.jwt.secret, { expiresIn: config.jwt.accessExpiry });
  const refreshToken = jwt.sign(
    { ...payload, type: 'refresh' },
    config.jwt.secret,
    { expiresIn: config.jwt.refreshExpiry }
  );
  return { accessToken, refreshToken };
}

async function register(email, password, displayName = null) {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = userRepository.findByEmail(normalizedEmail);
  if (existing) {
    const err = new Error('An account with this email already exists');
    err.statusCode = 409;
    throw err;
  }
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const role = isSuperadminEmail(normalizedEmail) ? 'superadmin' : 'user';
  const user = userRepository.create({
    email: normalizedEmail,
    displayName: displayName || null,
    provider: 'email',
    passwordHash,
    emailVerified: false,
    role,
  });
  const tokens = generateTokens(user);
  return { user: userRepository.toPublic(user), ...tokens };
}

async function login(email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = userRepository.findByEmail(normalizedEmail);
  if (!user || user.provider !== 'email') {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }
  const match = await bcrypt.compare(password, user.passwordHash || '');
  if (!match) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }
  const promoted = promoteSuperadminIfNeeded(user);
  const tokens = generateTokens(promoted);
  return { user: userRepository.toPublic(promoted), ...tokens };
}

function refresh(refreshToken) {
  const decoded = jwt.verify(refreshToken, config.jwt.secret);
  if (decoded.type !== 'refresh') {
    const err = new Error('Invalid token');
    err.statusCode = 401;
    throw err;
  }
  const user = userRepository.findById(decoded.userId);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 401;
    throw err;
  }
  const promoted = promoteSuperadminIfNeeded(user);
  const tokens = generateTokens(promoted);
  return { user: userRepository.toPublic(promoted), ...tokens };
}

function findOrCreateGoogleUser(profile) {
  const googleId = profile.id;
  const email = (profile.emails && profile.emails[0] && profile.emails[0].value) || null;
  const displayName = profile.displayName || (profile.name && [profile.name.givenName, profile.name.familyName].filter(Boolean).join(' ')) || null;
  const avatarUrl = (profile.photos && profile.photos[0] && profile.photos[0].value) || null;

  let user = userRepository.findByGoogleId(googleId);
  if (user) {
    userRepository.update(user.id, { displayName: displayName || user.displayName, avatarUrl: avatarUrl || user.avatarUrl });
    user = userRepository.findById(user.id);
    return promoteSuperadminIfNeeded(user);
  }
  if (email) {
    user = userRepository.findByEmail(email);
    if (user) {
      userRepository.update(user.id, { providerId: googleId, provider: 'google', emailVerified: true, avatarUrl: avatarUrl || user.avatarUrl, displayName: displayName || user.displayName });
      user = userRepository.findById(user.id);
      return promoteSuperadminIfNeeded(user);
    }
  }
  const normalizedEmail = email || `google-${googleId}@placeholder.local`;
  const role = isSuperadminEmail(normalizedEmail) ? 'superadmin' : 'user';
  user = userRepository.create({
    email: normalizedEmail,
    displayName,
    avatarUrl,
    provider: 'google',
    providerId: googleId,
    emailVerified: !!email,
    role,
  });
  return promoteSuperadminIfNeeded(user);
}

module.exports = {
  generateTokens,
  promoteSuperadminIfNeeded,
  register,
  login,
  refresh,
  findOrCreateGoogleUser,
};
