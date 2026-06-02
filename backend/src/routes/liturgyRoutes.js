/**
 * Public liturgy helpers (rosary set for calendar day). No auth.
 */
const express = require('express');
const liturgyController = require('../controllers/liturgyController');
const { query, param } = require('express-validator');
const { handleValidation } = require('../middleware/validate');

const router = express.Router();

const rosaryTodayValidators = [
  query('date')
    .optional()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('date must be YYYY-MM-DD'),
];

router.get('/rosary-today', rosaryTodayValidators, handleValidation, liturgyController.rosaryToday);

const calendarYearValidators = [
  param('year').isInt({ min: 1980, max: 2100 }).withMessage('year must be 1980–2100'),
];

router.get('/calendar/:year', calendarYearValidators, handleValidation, liturgyController.calendarYear);

module.exports = router;
