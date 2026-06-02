/** Same rules as auth register (8+ chars, letter, number). */
function assertPasswordMeetsRules(password) {
  const p = String(password || '');
  if (p.length < 8) {
    const err = new Error('Password must be at least 8 characters');
    err.statusCode = 400;
    throw err;
  }
  if (!/\d/.test(p)) {
    const err = new Error('Password must contain at least one number');
    err.statusCode = 400;
    throw err;
  }
  if (!/[a-zA-Z]/.test(p)) {
    const err = new Error('Password must contain at least one letter');
    err.statusCode = 400;
    throw err;
  }
}

module.exports = { assertPasswordMeetsRules };
