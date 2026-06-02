const express = require('express');
const passport = require('passport');
const authController = require('../controllers/authController');
const { handleValidation } = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const { registerValidator, loginValidator } = require('../validators/authValidators');

const router = express.Router();

router.post('/register', registerValidator, handleValidation, authController.register);
router.post('/login', loginValidator, handleValidation, authController.login);
router.post('/refresh', authController.refresh);

router.get('/me', authenticate, authController.me);
router.delete('/me', authenticate, authController.deleteAccount);

router.get(
  '/google',
  passport.authenticate('google', { scope: ['profile', 'email'], session: false })
);
router.get(
  '/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: '/login' }),
  authController.googleCallback
);

module.exports = router;
