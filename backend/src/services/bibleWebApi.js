/**
 * Fetch chapter text from bible-api.com (World English Bible — public domain).
 * No API key; used as fallback when licensed NRSV-CE seed has no text.
 * @see https://bible-api.com
 */
const BIBLE_API = 'https://bible-api.com';

/**
 * @param {string} bookName - e.g. "John", "1 Samuel"
 * @param {number} chapterNumber
 * @returns {Promise<{ verses: Array<{ verseNumber: number, text: string }>, translation: string } | null>}
 */
async function fetchChapter(bookName, chapterNumber) {
  const reference = `${bookName} ${chapterNumber}`;
  const url = `${BIBLE_API}/${encodeURIComponent(reference)}?translation=web`;
  try {
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !Array.isArray(data.verses)) return null;
    const verses = data.verses.map((v) => ({
      verseNumber: parseInt(v.verse, 10) || 0,
      text: (v.text || '').trim(),
    })).filter((v) => v.verseNumber >= 1);
    return {
      verses,
      translation: data.translation_name || 'World English Bible',
    };
  } catch {
    return null;
  }
}

module.exports = { fetchChapter };
