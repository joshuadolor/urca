const bcrypt = require('bcryptjs');
const userRepository = require('../repositories/userRepository');
const { assertPasswordMeetsRules } = require('../utils/passwordRules');

const SALT_ROUNDS = 10;

async function changePassword(userId, currentPassword, newPassword) {
  const user = userRepository.findById(userId);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  if (!user.passwordHash) {
    const err = new Error('Password login is not available for this account');
    err.statusCode = 400;
    throw err;
  }
  const match = await bcrypt.compare(String(currentPassword || ''), user.passwordHash);
  if (!match) {
    const err = new Error('Current password is incorrect');
    err.statusCode = 401;
    throw err;
  }
  assertPasswordMeetsRules(newPassword);
  const passwordHash = await bcrypt.hash(String(newPassword), SALT_ROUNDS);
  userRepository.update(userId, { passwordHash });
  return userRepository.toPublic(userRepository.findById(userId));
}

module.exports = { changePassword };
