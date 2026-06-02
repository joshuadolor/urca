const { body, param, query } = require('express-validator');

const FEEDBACK_TYPES = ['bug', 'feature', 'general'];

const submitFeedbackValidators = [
  body('type').optional().isIn(FEEDBACK_TYPES).withMessage('type must be bug, feature, or general'),
  body('message').trim().isLength({ min: 10, max: 4000 }).withMessage('message: 10–4000 characters'),
  body('email')
    .optional({ values: 'falsy' })
    .trim()
    .isEmail()
    .isLength({ max: 254 })
    .withMessage('invalid email'),
  body('appVersion').optional().isString().isLength({ max: 64 }),
  body('platform').optional().isString().isLength({ max: 32 }),
];

const listAdminFeedbackValidators = [
  query('status').optional().isIn(['new', 'reviewed']),
  query('limit').optional().isInt({ min: 1, max: 500 }),
];

const patchFeedbackValidators = [
  param('id').trim().notEmpty(),
  body('status').isIn(['new', 'reviewed']).withMessage('status must be new or reviewed'),
];

module.exports = {
  submitFeedbackValidators,
  listAdminFeedbackValidators,
  patchFeedbackValidators,
};
