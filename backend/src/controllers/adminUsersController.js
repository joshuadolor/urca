const userRepository = require('../repositories/userRepository');
const adminUsersService = require('../services/adminUsersService');

function list(req, res, next) {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit, 10) : 200;
    const users = userRepository.listAllPublic({ limit });
    return res.json({ success: true, data: { users } });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const user = await adminUsersService.createStaffUser({
      email: req.body.email,
      displayName: req.body.displayName,
    });
    return res.status(201).json({
      success: true,
      data: { user },
      message: 'Staff user created with the default password from USER_DEFAULT_PASSWORD',
    });
  } catch (err) {
    next(err);
  }
}

async function resetPassword(req, res, next) {
  try {
    const user = await adminUsersService.resetPasswordToDefault(req.params.id);
    return res.json({
      success: true,
      data: { user },
      message: 'Password reset to USER_DEFAULT_PASSWORD',
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, create, resetPassword };
