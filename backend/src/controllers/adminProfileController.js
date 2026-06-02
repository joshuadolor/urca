const userRepository = require('../repositories/userRepository');
const adminProfileService = require('../services/adminProfileService');

function me(req, res, next) {
  try {
    return res.json({ success: true, data: { user: userRepository.toPublic(req.user) } });
  } catch (err) {
    next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    const user = await adminProfileService.changePassword(
      req.user.id,
      req.body.currentPassword,
      req.body.newPassword
    );
    return res.json({ success: true, data: { user }, message: 'Password updated' });
  } catch (err) {
    next(err);
  }
}

module.exports = { me, changePassword };
