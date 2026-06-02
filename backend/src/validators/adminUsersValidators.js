const { body, param } = require('express-validator');
const { emailValidator } = require('./authValidators');

const createStaffUserValidators = [
  emailValidator,
  body('displayName').optional().trim().isLength({ max: 200 }).withMessage('Display name too long'),
];

const resetPasswordValidators = [param('id').trim().notEmpty().withMessage('User id is required')];

module.exports = { createStaffUserValidators, resetPasswordValidators };
