const express = require('express');
const { authenticateOptional } = require('../middleware/auth');
const { handleValidation } = require('../middleware/validate');
const feedbackController = require('../controllers/feedbackController');
const { submitFeedbackValidators } = require('../validators/feedbackValidators');

const router = express.Router();

router.post('/', authenticateOptional, submitFeedbackValidators, handleValidation, feedbackController.submit);

module.exports = router;
