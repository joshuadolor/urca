const { body } = require('express-validator');

const emailValidator = body('email')
  .trim()
  .isEmail()
  .withMessage('Valid email is required')
  .normalizeEmail();

const passwordValidator = body('password')
  .isLength({ min: 8 })
  .withMessage('Password must be at least 8 characters')
  .matches(/\d/)
  .withMessage('Password must contain at least one number')
  .matches(/[a-zA-Z]/)
  .withMessage('Password must contain at least one letter');

const registerValidator = [
  emailValidator,
  passwordValidator,
  body('displayName').optional().trim().isLength({ max: 200 }).withMessage('Display name too long'),
];

const loginValidator = [
  emailValidator,
  body('password').notEmpty().withMessage('Password is required'),
];

module.exports = { emailValidator, passwordValidator, registerValidator, loginValidator };
