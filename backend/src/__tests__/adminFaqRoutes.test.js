const request = require('supertest');
const app = require('../index');
const userRepository = require('../repositories/userRepository');
const faqContentRepository = require('../repositories/faqContentRepository');

async function registerAndToken(email) {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ email, password: 'SecurePass1', displayName: 'T' });
  expect(res.status).toBe(201);
  return res.body.data.accessToken;
}

function promoteToSuperadmin(email) {
  const u = userRepository.findByEmail(email);
  expect(u).toBeTruthy();
  userRepository.update(u.id, { role: 'superadmin' });
}

describe('Admin FAQ (superadmin)', () => {
  beforeEach(() => {
    faqContentRepository.reset();
  });

  it('returns 403 for app user', async () => {
    const token = await registerAndToken('user-only@example.com');
    const res = await request(app)
      .post('/api/admin/faq/topics')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'X', slug: 'x-topic' });
    expect(res.status).toBe(403);
  });

  it('allows admin role to create topic', async () => {
    const token = await registerAndToken('staff-faq@example.com');
    const u = userRepository.findByEmail('staff-faq@example.com');
    userRepository.update(u.id, { role: 'admin' });
    const res = await request(app)
      .post('/api/admin/faq/topics')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Staff Topic', slug: 'staff-topic' });
    expect(res.status).toBe(201);
  });

  it('creates topic and question when superadmin', async () => {
    const token = await registerAndToken('admin-faq@example.com');
    promoteToSuperadmin('admin-faq@example.com');

    const tRes = await request(app)
      .post('/api/admin/faq/topics')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Test Topic', slug: 'test-topic', order: 99 });
    expect(tRes.status).toBe(201);
    expect(tRes.body.data.topic.name).toBe('Test Topic');

    const topicId = tRes.body.data.topic.id;
    const qRes = await request(app)
      .post('/api/admin/faq/questions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        topicId,
        question: 'Test Q?',
        answer: 'Test A.',
        slug: 'test-q',
      });
    expect(qRes.status).toBe(201);
    expect(qRes.body.data.question.slug).toBe('test-q');

    const list = await request(app).get('/api/faq/questions').query({ topicId });
    expect(list.status).toBe(200);
    expect(list.body.data.questions.some((q) => q.slug === 'test-q')).toBe(true);
  });

  it('rejects deleting default topic', async () => {
    const token = await registerAndToken('admin-del@example.com');
    promoteToSuperadmin('admin-del@example.com');
    const res = await request(app)
      .delete('/api/admin/faq/topics/topic-1')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(400);
  });
});
