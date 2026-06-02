const express = require('express');
const { authenticate } = require('../middleware/auth');
const { requireStaff } = require('../middleware/requireStaff');
const { handleValidation } = require('../middleware/validate');
const adminFaqController = require('../controllers/adminFaqController');
const {
  createTopicValidators,
  updateTopicValidators,
  deleteTopicValidators,
  createQuestionValidators,
  updateQuestionValidators,
  deleteQuestionValidators,
} = require('../validators/adminFaqValidators');

const router = express.Router();

router.use(authenticate, requireStaff);

router.post('/topics', createTopicValidators, handleValidation, adminFaqController.createTopic);
router.patch('/topics/:id', updateTopicValidators, handleValidation, adminFaqController.updateTopic);
router.delete('/topics/:id', deleteTopicValidators, handleValidation, adminFaqController.deleteTopic);

router.post('/questions', createQuestionValidators, handleValidation, adminFaqController.createQuestion);
router.patch('/questions/:id', updateQuestionValidators, handleValidation, adminFaqController.updateQuestion);
router.delete('/questions/:id', deleteQuestionValidators, handleValidation, adminFaqController.deleteQuestion);

module.exports = router;
