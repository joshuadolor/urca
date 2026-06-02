const jwt = require('jsonwebtoken');
const config = require('../config');
const userRepository = require('../repositories/userRepository');
const authService = require('../services/authService');

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }
  try {
    const decoded = jwt.verify(token, config.jwt.secret);
    const user = userRepository.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }
    req.user = authService.promoteSuperadminIfNeeded(user);
    req.auth = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}

/** Sets req.user when a valid Bearer token is present; otherwise continues without user. */
function authenticateOptional(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) {
    return next();
  }
  try {
    const decoded = jwt.verify(token, config.jwt.secret);
    const user = userRepository.findById(decoded.userId);
    if (user) {
      req.user = authService.promoteSuperadminIfNeeded(user);
      req.auth = decoded;
    }
  } catch (_) {
    /* ignore invalid token for optional auth */
  }
  next();
}

module.exports = { authenticate, authenticateOptional };
