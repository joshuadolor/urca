const { param } = require('express-validator');

const bookIdValidator = param('bookId')
  .trim()
  .notEmpty()
  .withMessage('bookId is required');

const chapterNumberValidator = param('chapterNumber')
  .trim()
  .notEmpty()
  .withMessage('chapterNumber is required')
  .isInt({ min: 1 })
  .withMessage('chapterNumber must be a positive integer')
  .toInt();

const getBookValidators = [bookIdValidator];
const getChapterValidators = [bookIdValidator, chapterNumberValidator];

module.exports = {
  getBookValidators,
  getChapterValidators,
};
