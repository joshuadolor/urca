const bibleService = require('../services/bibleService');

function listBooks(req, res, next) {
  try {
    const books = bibleService.getBooks();
    return res.json({ success: true, data: { books } });
  } catch (err) {
    next(err);
  }
}

function getBook(req, res, next) {
  try {
    const book = bibleService.getBook(req.params.bookId);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
    return res.json({ success: true, data: { book } });
  } catch (err) {
    next(err);
  }
}

async function getChapter(req, res, next) {
  try {
    const { bookId, chapterNumber } = req.params;
    const chapter = await bibleService.getChapter(bookId, chapterNumber);
    if (!chapter) return res.status(404).json({ success: false, message: 'Chapter not found' });
    return res.json({ success: true, data: chapter });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listBooks,
  getBook,
  getChapter,
};
