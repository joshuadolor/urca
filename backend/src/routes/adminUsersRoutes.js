const express = require('express');
const { authenticate } = require('../middleware/auth');
const { requireSuperadmin } = require('../middleware/requireSuperadmin');
const { handleValidation } = require('../middleware/validate');
const adminUsersController = require('../controllers/adminUsersController');
const { createStaffUserValidators, resetPasswordValidators } = require('../validators/adminUsersValidators');

const router = express.Router();

router.use(authenticate, requireSuperadmin);

router.get('/', adminUsersController.list);
router.post('/', createStaffUserValidators, handleValidation, adminUsersController.create);
router.post(
  '/:id/reset-password',
  resetPasswordValidators,
  handleValidation,
  adminUsersController.resetPassword
);

module.exports = router;
