/**
 * FAQ (Catholic Q&A) API. Read-only; no auth required.
 */
const express = require('express');
const faqController = require('../controllers/faqController');
const { handleValidation } = require('../middleware/validate');
const { getQuestionValidators } = require('../validators/faqValidators');

const router = express.Router();

router.get('/topics', faqController.listTopics);
router.get('/questions', faqController.listQuestions);
router.get('/questions/:idOrSlug', getQuestionValidators, handleValidation, faqController.getQuestion);

module.exports = router;
