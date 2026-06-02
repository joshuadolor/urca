const request = require('supertest');
const app = require('../index');
const userRepository = require('../repositories/userRepository');

const DEFAULT_PW = 'StaffPass1';

beforeAll(() => {
  process.env.USER_DEFAULT_PASSWORD = DEFAULT_PW;
});

async function staffToken(email, role) {
  const reg = await request(app)
    .post('/api/auth/register')
    .send({ email, password: 'Password1' });
  const u = userRepository.findByEmail(email);
  userRepository.update(u.id, { role });
  return reg.body.data.accessToken;
}

describe('GET /api/admin/profile/me', () => {
  it('returns 401 without auth', async () => {
    const res = await request(app).get('/api/admin/profile/me');
    expect(res.status).toBe(401);
  });

  it('returns 403 for app user', async () => {
    const token = await staffToken('profile-norm@example.com', 'user');
    const res = await request(app).get('/api/admin/profile/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it('returns profile for admin role', async () => {
    const token = await staffToken('profile-admin@example.com', 'admin');
    const res = await request(app).get('/api/admin/profile/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.user.role).toBe('admin');
  });
});

describe('PATCH /api/admin/profile/password', () => {
  it('changes password for admin', async () => {
    const email = 'profile-chpw@example.com';
    await request(app).post('/api/auth/register').send({ email, password: 'Password1' });
    const u = userRepository.findByEmail(email);
    userRepository.update(u.id, { role: 'admin' });

    const login = await request(app).post('/api/auth/login').send({ email, password: 'Password1' });
    const token = login.body.data.accessToken;

    const res = await request(app)
      .patch('/api/admin/profile/password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: 'Password1', newPassword: 'NewPass99' });
    expect(res.status).toBe(200);

    const bad = await request(app).post('/api/auth/login').send({ email, password: 'Password1' });
    expect(bad.status).toBe(401);
    const ok = await request(app).post('/api/auth/login').send({ email, password: 'NewPass99' });
    expect(ok.status).toBe(200);
  });
});
