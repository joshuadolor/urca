const request = require('supertest');
const app = require('../index');

describe('GET /api/liturgy/calendar/:year', () => {
  it('returns 200 and events', async () => {
    const res = await request(app).get('/api/liturgy/calendar/2025');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.year).toBe(2025);
    expect(Array.isArray(res.body.data.events)).toBe(true);
    expect(res.body.data.events.length).toBeGreaterThan(50);
  });

  it('returns 400 for bad year', async () => {
    const res = await request(app).get('/api/liturgy/calendar/1800');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/liturgy/rosary-today', () => {
  it('returns 200 and setId without auth', async () => {
    const res = await request(app).get('/api/liturgy/rosary-today').query({ date: '2026-03-26' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.setId).toBeTruthy();
    expect(res.body.data.setName).toBeTruthy();
  });

  it('returns 400 for bad date format', async () => {
    const res = await request(app).get('/api/liturgy/rosary-today').query({ date: 'not-a-date' });
    expect(res.status).toBe(400);
  });
});
