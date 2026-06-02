const superadmin = require('./superadmin');
const staticContent = require('./staticContent');
const faq = require('./faq');
const calendar = require('./calendar');

const SEEDERS = [
  { name: 'static-content', label: 'Static content (Bible, dashboard, FAQ spec)', run: staticContent.run },
  { name: 'superadmin', label: 'Superadmin user (/admin)', run: superadmin.run },
  { name: 'faq', label: 'FAQ content file', run: faq.run },
  { name: 'calendar', label: 'Mobile liturgical calendar JSON', run: calendar.run },
];

function summarize(name, result) {
  if (result.skipped) return `${name}: skipped (${result.reason})`;
  if (name === 'calendar') return `${name}: wrote ${result.years} years → ${result.path}`;
  if (name === 'superadmin') {
    return result.skipped
      ? `${name}: skipped`
      : `${name}: ${result.created ? 'created' : 'updated'} ${result.email}`;
  }
  if (name === 'faq') {
    const action = result.reset ? 'reset' : result.created ? 'created' : 'exists';
    return `${name}: ${action} (${result.topics} topics, ${result.questions} questions)`;
  }
  if (name === 'static-content') {
    return `${name}: ${result.bibleBooks} bible books, ${result.faqQuestions} FAQ questions (runtime)`;
  }
  return `${name}: done`;
}

async function runAllSeeders(options = {}) {
  const results = [];
  for (const seeder of SEEDERS) {
    console.log(`→ ${seeder.label}`);
    const result = await seeder.run(options);
    results.push({ name: seeder.name, result });
    console.log(`  ${summarize(seeder.name, result)}`);
  }
  return results;
}

async function runSeeder(name, options = {}) {
  const seeder = SEEDERS.find((s) => s.name === name);
  if (!seeder) {
    throw new Error(`Unknown seeder "${name}". Available: ${SEEDERS.map((s) => s.name).join(', ')}`);
  }
  console.log(`→ ${seeder.label}`);
  const result = await seeder.run(options);
  console.log(`  ${summarize(seeder.name, result)}`);
  return result;
}

module.exports = { SEEDERS, runAllSeeders, runSeeder };
