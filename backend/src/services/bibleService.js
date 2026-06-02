/**
 * Bible API service. Uses NRSV-CE seed when available; falls back to
 * World English Bible (WEB, public domain) via bible-api.com for full text.
 */
const { BOOKS, getVerses, CHAPTER_TITLES } = require('../data/bibleSeed');
const { fetchChapter: fetchChapterFromWeb } = require('./bibleWebApi');

const TRANSLATION_NRSVCE = 'NRSV-CE';

function getBooks() {
  return BOOKS.map(({ id, name, testament, genre, order, chaptersCount }) => ({
    id,
    name,
    testament,
    genre,
    order,
    chaptersCount,
  }));
}

function getBook(bookId) {
  const id = String(bookId).toLowerCase();
  return BOOKS.find((b) => b.id === id) || null;
}

/**
 * Get chapter text. For non-deuterocanonical books, fetches full text from
 * bible-api.com (World English Bible, public domain). Deuterocanonical books
 * keep seed placeholder until a Catholic public-domain source is added.
 */
async function getChapter(bookId, chapterNumber) {
  const book = getBook(bookId);
  if (!book) return null;
  const num = parseInt(chapterNumber, 10);
  if (!Number.isInteger(num) || num < 1 || num > book.chaptersCount) return null;

  let verses = getVerses(book.id, num);
  let translation = TRANSLATION_NRSVCE;

  if (book.genre !== 'Deuterocanonical') {
    const web = await fetchChapterFromWeb(book.name, num);
    if (web && web.verses.length > 0) {
      verses = web.verses;
      translation = web.translation || 'World English Bible';
    }
  }

  const titleKey = `${book.id}_${num}`;
  const title = CHAPTER_TITLES[titleKey] || null;
  return {
    bookId: book.id,
    bookName: book.name,
    chapterNumber: num,
    versesCount: verses.length,
    title: title || undefined,
    translation,
    verses,
  };
}

module.exports = {
  getBooks,
  getBook,
  getChapter,
};
