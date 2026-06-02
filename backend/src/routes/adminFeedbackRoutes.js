const express = require('express');
const { authenticate } = require('../middleware/auth');
const { requireStaff } = require('../middleware/requireStaff');
const { handleValidation } = require('../middleware/validate');
const adminFeedbackController = require('../controllers/adminFeedbackController');
const { listAdminFeedbackValidators, patchFeedbackValidators } = require('../validators/feedbackValidators');

const router = express.Router();

router.use(authenticate, requireStaff);

router.get('/', listAdminFeedbackValidators, handleValidation, adminFeedbackController.list);
router.patch('/:id', patchFeedbackValidators, handleValidation, adminFeedbackController.patchStatus);

module.exports = router;
