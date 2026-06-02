const request = require('supertest');
const app = require('../index');

describe('POST /api/auth/register', () => {
  it('returns 201 and tokens for valid body', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'new@example.com', password: 'SecurePass1', displayName: 'New User' });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user).toBeDefined();
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.refreshToken).toBeDefined();
  });

  it('returns 400 when email is invalid', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'not-an-email', password: 'SecurePass1' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors).toBeDefined();
  });

  it('returns 400 when password too short', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'a@b.com', password: 'short' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

describe('POST /api/auth/login', () => {
  it('returns 400 when password missing', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'a@b.com' });
    expect(res.status).toBe(400);
  });
});

describe('DELETE /api/auth/me', () => {
  it('returns 204 and removes user when authenticated', async () => {
    const reg = await request(app)
      .post('/api/auth/register')
      .send({ email: 'delete-me@example.com', password: 'SecurePass1', displayName: 'Del' });
    expect(reg.status).toBe(201);
    const { accessToken } = reg.body.data;
    const del = await request(app).delete('/api/auth/me').set('Authorization', `Bearer ${accessToken}`);
    expect(del.status).toBe(204);
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'delete-me@example.com', password: 'SecurePass1' });
    expect(login.status).toBe(401);
  });

  it('returns 401 without token', async () => {
    const res = await request(app).delete('/api/auth/me');
    expect(res.status).toBe(401);
  });
});

describe('GET /health', () => {
  it('returns 200 ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });
});
