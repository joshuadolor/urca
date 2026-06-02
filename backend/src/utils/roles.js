const STAFF_ROLES = new Set(['superadmin', 'admin']);

function isStaff(user) {
  return Boolean(user && STAFF_ROLES.has(user.role));
}

function isSuperadmin(user) {
  return Boolean(user && user.role === 'superadmin');
}

module.exports = { STAFF_ROLES, isStaff, isSuperadmin };
