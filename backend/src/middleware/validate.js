const { validationResult } = require('express-validator');

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const details = errors.array().map((e) => ({ field: e.path, message: e.msg }));
    const message = details.map((e) => e.message).filter(Boolean).join(' ') || 'Validation failed';
    return res.status(400).json({
      success: false,
      message,
      errors: details,
    });
  }
  next();
}

module.exports = { handleValidation };
