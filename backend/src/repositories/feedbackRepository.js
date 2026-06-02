const fs = require('fs');
const path = require('path');

const empty = () => ({ submissions: [] });

function useMemory() {
  return process.env.NODE_ENV === 'test';
}

let memory = null;

function storePath() {
  return process.env.FEEDBACK_STORE_PATH || path.join(__dirname, '..', 'data', 'feedbackSubmissions.json');
}

function load() {
  if (useMemory()) {
    if (!memory) memory = empty();
    return memory;
  }
  const p = storePath();
  try {
    if (!fs.existsSync(p)) {
      const initial = empty();
      fs.mkdirSync(path.dirname(p), { recursive: true });
      fs.writeFileSync(p, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const raw = fs.readFileSync(p, 'utf8');
    const data = JSON.parse(raw);
    if (!Array.isArray(data.submissions)) return empty();
    return data;
  } catch (err) {
    console.error('Feedback store read failed:', err.message);
    return empty();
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

function reset() {
  memory = empty();
}

module.exports = { load, save, reset, empty };
