const { randomUUID } = require('crypto');
const feedbackRepository = require('../repositories/feedbackRepository');

const ALLOWED_TYPES = new Set(['bug', 'feature', 'general']);
const ALLOWED_STATUS = new Set(['new', 'reviewed']);

function submit(user, body) {
  const type = ALLOWED_TYPES.has(body.type) ? body.type : 'general';
  const message = String(body.message || '').trim();
  if (message.length < 10) {
    const err = new Error('Message must be at least 10 characters');
    err.statusCode = 400;
    throw err;
  }
  if (message.length > 4000) {
    const err = new Error('Message must be at most 4000 characters');
    err.statusCode = 400;
    throw err;
  }

  let email = user?.email || null;
  let displayName = user?.displayName || null;
  if (!user && body.email != null && String(body.email).trim()) {
    const e = String(body.email).trim().toLowerCase().slice(0, 254);
    if (e.includes('@')) {
      email = e;
    }
  }

  const data = feedbackRepository.load();
  const row = {
    id: randomUUID(),
    userId: user?.id ?? null,
    email,
    displayName,
    type,
    message,
    appVersion: body.appVersion != null ? String(body.appVersion).slice(0, 64) : null,
    platform: body.platform != null ? String(body.platform).slice(0, 32) : null,
    status: 'new',
    createdAt: new Date().toISOString(),
  };
  data.submissions.push(row);
  feedbackRepository.save(data);
  return row;
}

function listAll(options = {}) {
  const { status, limit = 200 } = options;
  const data = feedbackRepository.load();
  let list = [...data.submissions].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  if (status && ALLOWED_STATUS.has(status)) {
    list = list.filter((s) => s.status === status);
  }
  return list.slice(0, Math.min(Number(limit) || 200, 500));
}

function updateStatus(id, status) {
  if (!ALLOWED_STATUS.has(status)) {
    const err = new Error('Invalid status');
    err.statusCode = 400;
    throw err;
  }
  const data = feedbackRepository.load();
  const row = data.submissions.find((s) => s.id === id);
  if (!row) {
    const err = new Error('Submission not found');
    err.statusCode = 404;
    throw err;
  }
  row.status = status;
  row.updatedAt = new Date().toISOString();
  feedbackRepository.save(data);
  return row;
}

module.exports = {
  submit,
  listAll,
  updateStatus,
  ALLOWED_TYPES,
  ALLOWED_STATUS,
};
