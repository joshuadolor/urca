const request = require('supertest');
const app = require('../index');

describe('GET /api/dashboard', () => {
  it('returns 200 and dashboard data without auth', async () => {
    const res = await request(app).get('/api/dashboard');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.liturgicalSeason).toBeDefined();
    expect(res.body.data.verseOfTheDay).toBeDefined();
    expect(res.body.data.rosaryCta).toBeDefined();
  });

  it('ignores invalid Bearer token and still returns 200', async () => {
    const res = await request(app)
      .get('/api/dashboard')
      .set('Authorization', 'Bearer invalid');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
