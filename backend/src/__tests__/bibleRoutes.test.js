const request = require('supertest');
const app = require('../index');

describe('GET /api/bible/books', () => {
  it('returns 200 and list of books', async () => {
    const res = await request(app).get('/api/bible/books');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.books).toBeDefined();
    expect(Array.isArray(res.body.data.books)).toBe(true);
    expect(res.body.data.books.length).toBe(73);
    expect(res.body.data.books[0]).toMatchObject({
      id: 'genesis',
      name: 'Genesis',
      testament: 'OT',
      genre: 'Pentateuch',
      order: 1,
      chaptersCount: 50,
    });
  });
});

describe('GET /api/bible/books/:bookId', () => {
  it('returns 200 and book metadata for valid bookId', async () => {
    const res = await request(app).get('/api/bible/books/john');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.book).toMatchObject({
      id: 'john',
      name: 'John',
      testament: 'NT',
      chaptersCount: 21,
    });
  });

  it('returns 404 for invalid bookId', async () => {
    const res = await request(app).get('/api/bible/books/nonexistent');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/not found/i);
  });
});

describe('GET /api/bible/books/:bookId/chapters/:chapterNumber', () => {
  it('returns 200 and chapter with verses for John 1', async () => {
    const res = await request(app).get('/api/bible/books/john/chapters/1');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    const data = res.body.data;
    expect(data.bookId).toBe('john');
    expect(data.bookName).toBe('John');
    expect(data.chapterNumber).toBe(1);
    expect(data.versesCount).toBeGreaterThanOrEqual(18);
    expect(['NRSV-CE', 'World English Bible']).toContain(data.translation);
    expect(Array.isArray(data.verses)).toBe(true);
    expect(data.verses[0]).toEqual({ verseNumber: 1, text: expect.any(String) });
  });

  it('returns 404 for invalid bookId', async () => {
    const res = await request(app).get('/api/bible/books/invalid/chapters/1');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('returns 404 for chapter number out of range', async () => {
    const res = await request(app).get('/api/bible/books/john/chapters/99');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('returns 400 for invalid chapterNumber format', async () => {
    const res = await request(app).get('/api/bible/books/john/chapters/not-a-number');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors).toBeDefined();
  });
});
