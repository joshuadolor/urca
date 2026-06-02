const authService = require('../services/authService');
const userRepository = require('../repositories/userRepository');
const config = require('../config');

async function register(req, res, next) {
  try {
    const { email, password, displayName } = req.body;
    const result = await authService.register(email, password, displayName);
    return res.status(201).json({ success: true, data: result });
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ success: false, message: err.message });
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    return res.json({ success: true, data: result });
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ success: false, message: err.message });
    next(err);
  }
}

async function refresh(req, res, next) {
  try {
    const token = req.body.refreshToken || req.headers['x-refresh-token'];
    if (!token) return res.status(400).json({ success: false, message: 'Refresh token required' });
    const result = authService.refresh(token);
    return res.json({ success: true, data: result });
  } catch (err) {
    if (err.statusCode) return res.status(err.statusCode).json({ success: false, message: err.message });
    return res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
  }
}

function me(req, res) {
  const user = userRepository.toPublic(req.user);
  return res.json({ success: true, data: { user } });
}

function deleteAccount(req, res, next) {
  try {
    const removed = userRepository.removeById(req.user.id);
    if (!removed) return res.status(404).json({ success: false, message: 'Account not found' });
    return res.status(204).send();
  } catch (err) {
    next(err);
  }
}

function googleCallback(req, res, next) {
  try {
    const user = req.user;
    const tokens = authService.generateTokens(user);
    const publicUser = userRepository.toPublic(user);
    return res.redirect(
      `${config.frontendOrigin}/auth/callback?` +
        new URLSearchParams({
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          user: JSON.stringify(publicUser),
        }).toString()
    );
  } catch (err) {
    next(err);
  }
}

module.exports = {
  register,
  login,
  refresh,
  me,
  deleteAccount,
  googleCallback,
};
