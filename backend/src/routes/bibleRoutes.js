/**
 * Bible API (NRSV-CE). Read-only; no auth required.
 * Translation: New Revised Standard Version, Catholic Edition.
 * Full text must come from a licensed source (e.g. NCC / publisher).
 */
const express = require('express');
const bibleController = require('../controllers/bibleController');
const { handleValidation } = require('../middleware/validate');
const { getBookValidators, getChapterValidators } = require('../validators/bibleValidators');

const router = express.Router();

router.get('/books', bibleController.listBooks);
router.get('/books/:bookId', getBookValidators, handleValidation, bibleController.getBook);
router.get(
  '/books/:bookId/chapters/:chapterNumber',
  getChapterValidators,
  handleValidation,
  bibleController.getChapter
);

module.exports = router;
