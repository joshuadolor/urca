const { randomUUID } = require('crypto');

const users = new Map();

function normalizeRole(role) {
  if (role === 'superadmin') return 'superadmin';
  if (role === 'admin') return 'admin';
  return 'user';
}

function findByEmail(email) {
  const normalized = String(email).trim().toLowerCase();
  return Array.from(users.values()).find((u) => u.email.toLowerCase() === normalized) || null;
}

function findById(id) {
  return users.get(id) || null;
}

function findByGoogleId(googleId) {
  return Array.from(users.values()).find((u) => u.providerId === googleId) || null;
}

function create(data) {
  const id = randomUUID();
  const user = {
    id,
    email: String(data.email).trim().toLowerCase(),
    displayName: data.displayName ? String(data.displayName).trim() : null,
    avatarUrl: data.avatarUrl || null,
    provider: data.provider || 'email',
    providerId: data.providerId || null,
    passwordHash: data.passwordHash || null,
    emailVerified: data.emailVerified ?? false,
    role: normalizeRole(data.role),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  users.set(id, user);
  return user;
}

function update(id, data) {
  const user = users.get(id);
  if (!user) return null;
  const allowed = ['displayName', 'avatarUrl', 'passwordHash', 'emailVerified', 'provider', 'providerId', 'role'];
  allowed.forEach((key) => {
    if (data[key] === undefined) return;
    user[key] = key === 'role' ? normalizeRole(data[key]) : data[key];
  });
  user.updatedAt = new Date().toISOString();
  return user;
}

function removeById(id) {
  return users.delete(id);
}

function toPublic(user) {
  if (!user) return null;
  const { passwordHash, ...rest } = user;
  return { ...rest, role: rest.role || 'user' };
}

/** Newest first. Omits password hashes. */
function listAllPublic({ limit = 500 } = {}) {
  const n = Math.min(Math.max(parseInt(limit, 10) || 500, 1), 500);
  return Array.from(users.values())
    .map(toPublic)
    .filter(Boolean)
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, n);
}

module.exports = {
  findByEmail,
  findById,
  findByGoogleId,
  create,
  update,
  removeById,
  toPublic,
  listAllPublic,
};
