const { body, param } = require('express-validator');

const createTopicValidators = [
  body('name').trim().notEmpty().withMessage('name is required'),
  body('slug').optional().trim(),
  body('order').optional().isInt({ min: 0 }).withMessage('order must be a non-negative integer'),
];

const updateTopicValidators = [
  param('id').trim().notEmpty(),
  body('name').optional().trim().notEmpty(),
  body('slug').optional().trim(),
  body('order').optional().isInt({ min: 0 }),
];

const deleteTopicValidators = [param('id').trim().notEmpty()];

const createQuestionValidators = [
  body('topicId').trim().notEmpty().withMessage('topicId is required'),
  body('question').trim().notEmpty().withMessage('question is required'),
  body('answer').trim().notEmpty().withMessage('answer is required'),
  body('slug').optional().trim(),
  body('order').optional().isInt({ min: 0 }),
  body('scriptureRef').optional().trim(),
  body('scriptureQuote').optional().trim(),
  body('catechismRef').optional().trim(),
  body('catechismQuote').optional().trim(),
];

const updateQuestionValidators = [
  param('id').trim().notEmpty(),
  body('topicId').optional().trim().notEmpty(),
  body('question').optional().trim().notEmpty(),
  body('answer').optional().trim().notEmpty(),
  body('slug').optional().trim(),
  body('order').optional().isInt({ min: 0 }),
  body('scriptureRef').optional().trim(),
  body('scriptureQuote').optional().trim(),
  body('catechismRef').optional().trim(),
  body('catechismQuote').optional().trim(),
];

const deleteQuestionValidators = [param('id').trim().notEmpty()];

module.exports = {
  createTopicValidators,
  updateTopicValidators,
  deleteTopicValidators,
  createQuestionValidators,
  updateQuestionValidators,
  deleteQuestionValidators,
};
