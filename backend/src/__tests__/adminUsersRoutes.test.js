const request = require('supertest');
const app = require('../index');
const userRepository = require('../repositories/userRepository');

const DEFAULT_PW = 'StaffPass1';

beforeAll(() => {
  process.env.USER_DEFAULT_PASSWORD = DEFAULT_PW;
});

async function superadminToken(email = 'user-list-sa@example.com') {
  const reg = await request(app).post('/api/auth/register').send({ email, password: 'Password1' });
  const u = userRepository.findByEmail(email);
  userRepository.update(u.id, { role: 'superadmin' });
  return reg.body.data.accessToken;
}

describe('GET /api/admin/users', () => {
  it('returns 401 without auth', async () => {
    const res = await request(app).get('/api/admin/users');
    expect(res.status).toBe(401);
  });

  it('returns 403 for normal user', async () => {
    const reg = await request(app)
      .post('/api/auth/register')
      .send({ email: 'user-list-norm@example.com', password: 'Password1' });
    const token = reg.body.data.accessToken;
    const res = await request(app).get('/api/admin/users').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it('returns 403 for admin role', async () => {
    const reg = await request(app)
      .post('/api/auth/register')
      .send({ email: 'user-list-admin@example.com', password: 'Password1' });
    const u = userRepository.findByEmail('user-list-admin@example.com');
    userRepository.update(u.id, { role: 'admin' });
    const token = reg.body.data.accessToken;
    const res = await request(app).get('/api/admin/users').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it(
    'returns 200 and users for superadmin',
    async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ email: 'user-list-a@example.com', password: 'Password1' });
    await request(app)
      .post('/api/auth/register')
      .send({ email: 'user-list-b@example.com', password: 'Password1' });

    const token = await superadminToken('user-list-sa@example.com');

    const res = await request(app).get('/api/admin/users').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data.users)).toBe(true);
    expect(res.body.data.users.length).toBeGreaterThanOrEqual(3);
    const emails = res.body.data.users.map((x) => x.email);
    expect(emails).toContain('user-list-a@example.com');
    expect(emails).toContain('user-list-b@example.com');
    res.body.data.users.forEach((row) => {
      expect(row).not.toHaveProperty('passwordHash');
    });
    },
    20000
  );
});

describe('POST /api/admin/users', () => {
  it('creates admin staff with default password', async () => {
    const token = await superadminToken('create-sa@example.com');
    const res = await request(app)
      .post('/api/admin/users')
      .set('Authorization', `Bearer ${token}`)
      .send({ email: 'new-staff@example.com', displayName: 'Staff' });
    expect(res.status).toBe(201);
    expect(res.body.data.user.role).toBe('admin');
    expect(res.body.data.user.email).toBe('new-staff@example.com');

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'new-staff@example.com', password: DEFAULT_PW });
    expect(login.status).toBe(200);
    expect(login.body.data.user.role).toBe('admin');
  });
});

describe('POST /api/admin/users/:id/reset-password', () => {
  it('resets staff password to default', async () => {
    const token = await superadminToken('reset-sa@example.com');
    await request(app)
      .post('/api/admin/users')
      .set('Authorization', `Bearer ${token}`)
      .send({ email: 'reset-staff@example.com' });
    const staff = userRepository.findByEmail('reset-staff@example.com');

    const staffLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'reset-staff@example.com', password: DEFAULT_PW });
    await request(app)
      .patch('/api/admin/profile/password')
      .set('Authorization', `Bearer ${staffLogin.body.data.accessToken}`)
      .send({ currentPassword: DEFAULT_PW, newPassword: 'OtherPass9' });

    const res = await request(app)
      .post(`/api/admin/users/${staff.id}/reset-password`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'reset-staff@example.com', password: DEFAULT_PW });
    expect(login.status).toBe(200);
  });
});
