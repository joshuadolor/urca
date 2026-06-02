const request = require('supertest');
const app = require('../index');
const userRepository = require('../repositories/userRepository');
const feedbackRepository = require('../repositories/feedbackRepository');

describe('POST /api/feedback', () => {
  beforeEach(() => {
    feedbackRepository.reset();
  });

  it('returns 201 without auth when message is valid', async () => {
    const res = await request(app).post('/api/feedback').send({
      type: 'bug',
      message: 'Something is broken here ok',
    });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBeTruthy();
  });

  it('returns 400 when message too short', async () => {
    const res = await request(app).post('/api/feedback').send({ message: 'short' });
    expect(res.status).toBe(400);
  });

  it('returns 201 with optional email for anonymous submit', async () => {
    const res = await request(app)
      .post('/api/feedback')
      .send({
        type: 'feature',
        message: 'Please add dark mode polish to the rosary screen thanks',
        email: 'reporter@example.com',
      });
    expect(res.status).toBe(201);
    expect(res.body.data.type).toBe('feature');
  });

  it('returns 201 when authenticated and attaches user', async () => {
    const reg = await request(app)
      .post('/api/auth/register')
      .send({ email: 'fb-user-auth@example.com', password: 'Password1' });
    const token = reg.body.data.accessToken;
    const res = await request(app)
      .post('/api/feedback')
      .set('Authorization', `Bearer ${token}`)
      .send({
        type: 'general',
        message: 'Logged-in feedback text here ok ok ok',
      });
    expect(res.status).toBe(201);
  });
});

describe('GET /api/admin/feedback', () => {
  beforeEach(() => {
    feedbackRepository.reset();
  });

  it('returns 200 for admin role', async () => {
    await request(app).post('/api/auth/register').send({ email: 'admin-fb@example.com', password: 'Password1' });
    const u = userRepository.findByEmail('admin-fb@example.com');
    userRepository.update(u.id, { role: 'admin' });
    const login = await request(app).post('/api/auth/login').send({ email: 'admin-fb@example.com', password: 'Password1' });
    const res = await request(app)
      .get('/api/admin/feedback')
      .set('Authorization', `Bearer ${login.body.data.accessToken}`);
    expect(res.status).toBe(200);
  });

  it('returns 403 for normal user', async () => {
    const reg = await request(app)
      .post('/api/auth/register')
      .send({ email: 'norm@example.com', password: 'Password1' });
    const token = reg.body.data.accessToken;
    const res = await request(app).get('/api/admin/feedback').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it('returns 200 and submissions for superadmin', async () => {
    const reg = await request(app)
      .post('/api/auth/register')
      .send({ email: 'sa-fb@example.com', password: 'Password1' });
    const u = userRepository.findByEmail('sa-fb@example.com');
    userRepository.update(u.id, { role: 'superadmin' });
    const token = reg.body.data.accessToken;

    await request(app)
      .post('/api/feedback')
      .send({ type: 'bug', message: 'Test bug report text here minimum length' });

    const res = await request(app).get('/api/admin/feedback').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.submissions.length).toBe(1);
    expect(res.body.data.submissions[0].message).toMatch(/Test bug/);
  });
});
