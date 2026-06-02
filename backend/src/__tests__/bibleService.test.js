const bibleService = require('../services/bibleService');

describe('bibleService', () => {
  describe('getBooks', () => {
    it('returns all books with id, name, testament, genre, order, chaptersCount', () => {
      const books = bibleService.getBooks();
      expect(Array.isArray(books)).toBe(true);
      expect(books.length).toBe(73);
      const first = books[0];
      expect(first).toHaveProperty('id', 'genesis');
      expect(first).toHaveProperty('name', 'Genesis');
      expect(first).toHaveProperty('testament', 'OT');
      expect(first).toHaveProperty('genre');
      expect(first).toHaveProperty('order');
      expect(first).toHaveProperty('chaptersCount', 50);
    });

    it('includes OT and NT books in order', () => {
      const books = bibleService.getBooks();
      const ot = books.filter((b) => b.testament === 'OT');
      const nt = books.filter((b) => b.testament === 'NT');
      expect(ot.length).toBe(46);
      expect(nt.length).toBe(27);
      expect(books[books.length - 1].id).toBe('revelation');
    });
  });

  describe('getBook', () => {
    it('returns book metadata by id (case-insensitive)', () => {
      const book = bibleService.getBook('john');
      expect(book).not.toBeNull();
      expect(book.id).toBe('john');
      expect(book.name).toBe('John');
      expect(book.testament).toBe('NT');
      expect(book.chaptersCount).toBe(21);
    });

    it('returns null for invalid bookId', () => {
      expect(bibleService.getBook('invalid-book')).toBeNull();
      expect(bibleService.getBook('')).toBeNull();
    });
  });

  describe('getChapter', () => {
    it('returns chapter with bookId, bookName, chapterNumber, versesCount, translation, verses', async () => {
      const chapter = await bibleService.getChapter('john', 1);
      expect(chapter).not.toBeNull();
      expect(chapter.bookId).toBe('john');
      expect(chapter.bookName).toBe('John');
      expect(chapter.chapterNumber).toBe(1);
      expect(chapter.versesCount).toBeGreaterThanOrEqual(18);
      expect(['NRSV-CE', 'World English Bible']).toContain(chapter.translation);
      expect(Array.isArray(chapter.verses)).toBe(true);
      expect(chapter.verses[0]).toEqual({ verseNumber: 1, text: expect.any(String) });
    });

    it('returns null for invalid bookId', async () => {
      expect(await bibleService.getChapter('invalid', 1)).toBeNull();
    });

    it('returns null for chapter number below 1', async () => {
      expect(await bibleService.getChapter('john', 0)).toBeNull();
      expect(await bibleService.getChapter('john', -1)).toBeNull();
    });

    it('returns null for chapter number above chaptersCount', async () => {
      expect(await bibleService.getChapter('john', 22)).toBeNull();
      expect(await bibleService.getChapter('john', 99)).toBeNull();
    });

    it('returns placeholder verses for deuterocanonical book (no WEB)', async () => {
      const chapter = await bibleService.getChapter('tobit', 1);
      expect(chapter).not.toBeNull();
      expect(chapter.versesCount).toBe(1);
      expect(chapter.verses[0].text).toContain('licensed NRSV-CE');
    });
  });
});
