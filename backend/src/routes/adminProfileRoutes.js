const express = require('express');
const { authenticate } = require('../middleware/auth');
const { requireStaff } = require('../middleware/requireStaff');
const { handleValidation } = require('../middleware/validate');
const adminProfileController = require('../controllers/adminProfileController');
const { changePasswordValidators } = require('../validators/adminProfileValidators');

const router = express.Router();

router.use(authenticate, requireStaff);

router.get('/me', adminProfileController.me);
router.patch('/password', changePasswordValidators, handleValidation, adminProfileController.changePassword);

module.exports = router;
