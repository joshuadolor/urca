const request = require('supertest');
const app = require('../index');

describe('GET /api/faq/topics', () => {
  it('returns 200 and list of topics', async () => {
    const res = await request(app).get('/api/faq/topics');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.topics).toBeDefined();
    expect(Array.isArray(res.body.data.topics)).toBe(true);
    expect(res.body.data.topics.length).toBe(5);
    expect(res.body.data.topics[0]).toMatchObject({
      id: 'topic-1',
      name: 'All Topics',
      slug: 'all',
      order: 0,
    });
  });
});

describe('GET /api/faq/questions', () => {
  it('returns 200 and all questions when no topic filter', async () => {
    const res = await request(app).get('/api/faq/questions');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.questions).toBeDefined();
    expect(Array.isArray(res.body.data.questions)).toBe(true);
    expect(res.body.data.questions.length).toBe(6);
    expect(res.body.data.questions[0]).toHaveProperty('id');
    expect(res.body.data.questions[0]).toHaveProperty('topicId');
    expect(res.body.data.questions[0]).toHaveProperty('question');
    expect(res.body.data.questions[0]).toHaveProperty('answer');
    expect(res.body.data.questions[0]).toHaveProperty('slug');
  });

  it('returns filtered questions when topicId is provided', async () => {
    const res = await request(app).get('/api/faq/questions?topicId=topic-2');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.questions.length).toBe(1);
    expect(res.body.data.questions[0].topicId).toBe('topic-2');
    expect(res.body.data.questions[0].question).toMatch(/Eucharist/i);
  });

  it('returns all questions when topicSlug is "all"', async () => {
    const res = await request(app).get('/api/faq/questions?topicSlug=all');
    expect(res.status).toBe(200);
    expect(res.body.data.questions.length).toBe(6);
  });
});

describe('GET /api/faq/questions/:idOrSlug', () => {
  it('returns 200 and question when found by id', async () => {
    const res = await request(app).get('/api/faq/questions/q1');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.question).toMatchObject({
      id: 'q1',
      question: 'Why do Catholics pray to Saints?',
      slug: 'why-pray-to-saints',
    });
    expect(res.body.data.question).toHaveProperty('scriptureRef');
    expect(res.body.data.question).toHaveProperty('catechismRef');
  });

  it('returns 200 and question when found by slug', async () => {
    const res = await request(app).get('/api/faq/questions/why-pray-to-saints');
    expect(res.status).toBe(200);
    expect(res.body.data.question.id).toBe('q1');
    expect(res.body.data.question.slug).toBe('why-pray-to-saints');
  });

  it('returns 404 for unknown id or slug', async () => {
    const res = await request(app).get('/api/faq/questions/nonexistent');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/not found/i);
  });
});
