/**
 * Bible seed for NRSV-CE (New Revised Standard Version, Catholic Edition).
 * Full text must come from a licensed source (e.g. NCC / publisher).
 * See README or project docs for licensing notes.
 */
const { BOOKS } = require('./booksNrsvCe');
const { getJohn1Verses, CHAPTER_TITLES } = require('./john1NrsvCe');

const PLACEHOLDER = 'Content available with licensed NRSV-CE.';

function getVerses(bookId, chapterNumber) {
  const id = String(bookId).toLowerCase();
  if (id === 'john' && chapterNumber === 1) {
    return getJohn1Verses();
  }
  return [{ verseNumber: 1, text: PLACEHOLDER }];
}

module.exports = {
  BOOKS,
  getVerses,
  CHAPTER_TITLES,
};
