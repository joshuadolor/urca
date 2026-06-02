const { randomUUID } = require('crypto');
const faqContentRepository = require('../repositories/faqContentRepository');

const ALL_TOPICS_SLUG = 'all';
const RESERVED_TOPIC_ID = 'topic-1';

function read() {
  return faqContentRepository.load();
}

function write(data) {
  faqContentRepository.save(data);
}

function slugify(text) {
  const s = String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return s || 'topic';
}

function getTopics() {
  const { topics } = read();
  return [...topics].sort((a, b) => a.order - b.order);
}

function getQuestions(topicIdOrSlug) {
  const { topics, questions } = read();
  const list = [...questions].sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
  if (!topicIdOrSlug || topicIdOrSlug === ALL_TOPICS_SLUG) return list;
  const topic = topics.find((t) => t.id === topicIdOrSlug || t.slug === topicIdOrSlug);
  if (!topic) return list;
  if (topic.slug === ALL_TOPICS_SLUG) return list;
  return list.filter((q) => q.topicId === topic.id);
}

function getQuestionByIdOrSlug(idOrSlug) {
  if (!idOrSlug) return null;
  const { questions } = read();
  return questions.find((q) => q.id === idOrSlug || q.slug === idOrSlug) || null;
}

function createTopic({ name, slug, order }) {
  const data = read();
  const slugFinal = (slug && String(slug).trim()) || slugify(name);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slugFinal)) {
    const err = new Error('Invalid slug (lowercase letters, numbers, hyphens only)');
    err.statusCode = 400;
    throw err;
  }
  if (data.topics.some((t) => t.slug === slugFinal)) {
    const err = new Error('Topic slug already exists');
    err.statusCode = 409;
    throw err;
  }
  const id = `topic-${randomUUID()}`;
  const topic = {
    id,
    name: String(name).trim(),
    slug: slugFinal,
    order: order !== undefined && order !== null ? Number(order) : data.topics.length,
  };
  data.topics.push(topic);
  write(data);
  return topic;
}

function updateTopic(id, patch) {
  const data = read();
  const topic = data.topics.find((t) => t.id === id);
  if (!topic) {
    const err = new Error('Topic not found');
    err.statusCode = 404;
    throw err;
  }
  if (patch.name !== undefined) topic.name = String(patch.name).trim();
  if (patch.order !== undefined && patch.order !== null) topic.order = Number(patch.order);
  if (patch.slug !== undefined && patch.slug !== topic.slug) {
    if (topic.id === RESERVED_TOPIC_ID || topic.slug === ALL_TOPICS_SLUG) {
      const err = new Error('Cannot change slug of the default "All Topics" topic');
      err.statusCode = 400;
      throw err;
    }
    const slugFinal = String(patch.slug).trim().toLowerCase();
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slugFinal)) {
      const err = new Error('Invalid slug');
      err.statusCode = 400;
      throw err;
    }
    if (data.topics.some((t) => t.id !== id && t.slug === slugFinal)) {
      const err = new Error('Topic slug already exists');
      err.statusCode = 409;
      throw err;
    }
    topic.slug = slugFinal;
  }
  write(data);
  return topic;
}

function deleteTopic(id) {
  if (id === RESERVED_TOPIC_ID) {
    const err = new Error('Cannot delete the default topic');
    err.statusCode = 400;
    throw err;
  }
  const data = read();
  const idx = data.topics.findIndex((t) => t.id === id);
  if (idx === -1) {
    const err = new Error('Topic not found');
    err.statusCode = 404;
    throw err;
  }
  if (data.questions.some((q) => q.topicId === id)) {
    const err = new Error('Remove or reassign questions before deleting this topic');
    err.statusCode = 400;
    throw err;
  }
  data.topics.splice(idx, 1);
  write(data);
  return true;
}

function createQuestion(body) {
  const data = read();
  const topic = data.topics.find((t) => t.id === body.topicId);
  if (!topic) {
    const err = new Error('Topic not found');
    err.statusCode = 400;
    throw err;
  }
  const slugFinal = (body.slug && String(body.slug).trim()) || slugify(body.question);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slugFinal)) {
    const err = new Error('Invalid slug');
    err.statusCode = 400;
    throw err;
  }
  if (data.questions.some((q) => q.slug === slugFinal)) {
    const err = new Error('Question slug already exists');
    err.statusCode = 409;
    throw err;
  }
  const id = `q-${randomUUID().slice(0, 12)}`;
  const q = {
    id,
    topicId: body.topicId,
    question: String(body.question).trim(),
    answer: String(body.answer).trim(),
    order: body.order !== undefined && body.order !== null ? Number(body.order) : 0,
    slug: slugFinal,
    scriptureRef: body.scriptureRef != null ? String(body.scriptureRef).trim() : '',
    scriptureQuote: body.scriptureQuote != null ? String(body.scriptureQuote).trim() : '',
    catechismRef: body.catechismRef != null ? String(body.catechismRef).trim() : '',
    catechismQuote: body.catechismQuote != null ? String(body.catechismQuote).trim() : '',
  };
  data.questions.push(q);
  write(data);
  return q;
}

function updateQuestion(id, patch) {
  const data = read();
  const q = data.questions.find((x) => x.id === id);
  if (!q) {
    const err = new Error('Question not found');
    err.statusCode = 404;
    throw err;
  }
  if (patch.topicId !== undefined) {
    const topic = data.topics.find((t) => t.id === patch.topicId);
    if (!topic) {
      const err = new Error('Topic not found');
      err.statusCode = 400;
      throw err;
    }
    q.topicId = patch.topicId;
  }
  if (patch.question !== undefined) q.question = String(patch.question).trim();
  if (patch.answer !== undefined) q.answer = String(patch.answer).trim();
  if (patch.order !== undefined && patch.order !== null) q.order = Number(patch.order);
  if (patch.slug !== undefined) {
    const slugFinal = String(patch.slug).trim().toLowerCase();
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slugFinal)) {
      const err = new Error('Invalid slug');
      err.statusCode = 400;
      throw err;
    }
    if (data.questions.some((x) => x.id !== id && x.slug === slugFinal)) {
      const err = new Error('Question slug already exists');
      err.statusCode = 409;
      throw err;
    }
    q.slug = slugFinal;
  }
  if (patch.scriptureRef !== undefined) q.scriptureRef = String(patch.scriptureRef).trim();
  if (patch.scriptureQuote !== undefined) q.scriptureQuote = String(patch.scriptureQuote).trim();
  if (patch.catechismRef !== undefined) q.catechismRef = String(patch.catechismRef).trim();
  if (patch.catechismQuote !== undefined) q.catechismQuote = String(patch.catechismQuote).trim();
  write(data);
  return q;
}

function deleteQuestion(id) {
  const data = read();
  const idx = data.questions.findIndex((x) => x.id === id);
  if (idx === -1) {
    const err = new Error('Question not found');
    err.statusCode = 404;
    throw err;
  }
  data.questions.splice(idx, 1);
  write(data);
  return true;
}

module.exports = {
  getTopics,
  getQuestions,
  getQuestionByIdOrSlug,
  createTopic,
  updateTopic,
  deleteTopic,
  createQuestion,
  updateQuestion,
  deleteQuestion,
};
