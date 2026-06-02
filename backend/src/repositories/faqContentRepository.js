const fs = require('fs');
const path = require('path');
const { TOPICS: SEED_TOPICS, QUESTIONS: SEED_QUESTIONS } = require('../data/faqSeed');

function cloneSeed() {
  return {
    topics: JSON.parse(JSON.stringify(SEED_TOPICS)),
    questions: JSON.parse(JSON.stringify(SEED_QUESTIONS)),
  };
}

function useMemory() {
  return process.env.NODE_ENV === 'test';
}

let memory = null;

function storePath() {
  return process.env.FAQ_CONTENT_PATH || path.join(__dirname, '..', 'data', 'faqContent.json');
}

function load() {
  if (useMemory()) {
    if (!memory) memory = cloneSeed();
    return memory;
  }
  const p = storePath();
  try {
    if (!fs.existsSync(p)) {
      const initial = cloneSeed();
      fs.mkdirSync(path.dirname(p), { recursive: true });
      fs.writeFileSync(p, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const raw = fs.readFileSync(p, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('FAQ store read failed, using seed:', err.message);
    return cloneSeed();
  }
}

function save(data) {
  if (useMemory()) {
    memory = data;
    return;
  }
  const p = storePath();
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(data, null, 2), 'utf8');
}

/** Reset in-memory store to seed (tests). */
function reset() {
  memory = cloneSeed();
}

module.exports = { load, save, reset, cloneSeed };
