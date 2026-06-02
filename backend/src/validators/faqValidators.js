const { param, query } = require('express-validator');

const getQuestionValidators = [
  param('idOrSlug').trim().notEmpty().withMessage('id or slug is required'),
];

const listQuestionsValidators = [
  query('topicId').optional().trim(),
  query('topicSlug').optional().trim(),
];

module.exports = {
  getQuestionValidators,
  listQuestionsValidators,
};
