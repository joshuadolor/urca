/**
 * John 1 seed for NRSV-CE.
 * Production must use licensed NRSV-CE content (e.g. from NCC / publisher).
 * Verse 1 below is a minimal attributed sample so the chapter endpoint works;
 * other verses use a placeholder until licensed data is added.
 */

const PLACEHOLDER = 'Content available with licensed NRSV-CE.';

// John 1:1 – short sample (NRSV-CE); production: replace all with licensed text.
const JOHN_1_VERSES = {
  1: 'In the beginning was the Word, and the Word was with God, and the Word was God.',
  2: PLACEHOLDER,
  3: PLACEHOLDER,
  4: PLACEHOLDER,
  5: PLACEHOLDER,
  6: PLACEHOLDER,
  7: PLACEHOLDER,
  8: PLACEHOLDER,
  9: PLACEHOLDER,
  10: PLACEHOLDER,
  11: PLACEHOLDER,
  12: PLACEHOLDER,
  13: PLACEHOLDER,
  14: PLACEHOLDER,
  15: PLACEHOLDER,
  16: PLACEHOLDER,
  17: PLACEHOLDER,
  18: PLACEHOLDER,
};

const CHAPTER_TITLES = {
  john_1: 'The Word Became Flesh',
};

function getJohn1Verses() {
  return Object.entries(JOHN_1_VERSES).map(([num, text]) => ({
    verseNumber: parseInt(num, 10),
    text,
  }));
}

module.exports = { getJohn1Verses, CHAPTER_TITLES };
