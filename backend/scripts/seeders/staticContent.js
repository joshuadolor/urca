const { TOPICS, QUESTIONS } = require('../../src/data/faqSeed');
const { BOOKS } = require('../../src/data/bibleSeed');
const dashboardSeed = require('../../src/data/dashboardSeed');

/** Built-in content modules (no files to write; API reads them at runtime). */
async function run() {
  return {
    runtimeOnly: true,
    faqTopics: TOPICS.length,
    faqQuestions: QUESTIONS.length,
    bibleBooks: BOOKS.length,
    dashboardKeys: Object.keys(dashboardSeed).length,
  };
}

module.exports = { run };
