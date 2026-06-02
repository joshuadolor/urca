const faqContentRepository = require('../../src/repositories/faqContentRepository');

async function run(options = {}) {
  const result = options.reset
    ? faqContentRepository.resetToSeed()
    : faqContentRepository.ensureSeeded();

  return {
    reset: Boolean(options.reset),
    ...result,
  };
}

module.exports = { run };
