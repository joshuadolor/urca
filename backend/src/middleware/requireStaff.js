const { isStaff } = require('../utils/roles');

function requireStaff(req, res, next) {
  if (!isStaff(req.user)) {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }
  next();
}

module.exports = { requireStaff };
