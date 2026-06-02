const fs = require('fs');
const path = require('path');
const liturgicalCalendarService = require('../../src/services/liturgicalCalendarService');

const OUT = path.join(__dirname, '../../../mobile/src/data/liturgicalCalendarSeed.json');
const START = 2024;
const END = 2029;

async function run() {
  const bundle = { version: liturgicalCalendarService.CALENDAR_VERSION, years: {} };
  for (let y = START; y <= END; y++) {
    bundle.years[String(y)] = liturgicalCalendarService.getCalendarPayload(y);
  }

  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(bundle), 'utf8');

  return {
    path: OUT,
    years: END - START + 1,
    version: bundle.version,
  };
}

module.exports = { run, OUT, START, END };
