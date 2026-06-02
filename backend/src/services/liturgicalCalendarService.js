/**
 * Roman Catholic liturgical calendar (universal calendar + Easter cycle).
 * National transfers (e.g. Epiphany Sunday in the US) are not modeled; dates follow the universal table where fixed.
 */

const fixedFeasts = require('../data/liturgicalFixedFeasts.json');

const CALENDAR_VERSION = 1;

function pad2(n) {
  return String(n).padStart(2, '0');
}

function toKey(y, monthIndex0, day) {
  return `${y}-${pad2(monthIndex0 + 1)}-${pad2(day)}`;
}

function fromDateUTC(d) {
  return toKey(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

function addDaysUTC(d, n) {
  const x = new Date(d.getTime());
  x.setUTCDate(x.getUTCDate() + n);
  return x;
}

/** Western Easter Sunday (Gregorian), UTC date. */
function easterSunday(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month - 1, day));
}

function firstSundayOfAdvent(year) {
  const candidates = [];
  for (let day = 27; day <= 30; day++) {
    candidates.push(new Date(Date.UTC(year, 10, day)));
  }
  for (let day = 1; day <= 3; day++) {
    candidates.push(new Date(Date.UTC(year, 11, day)));
  }
  return candidates.find((c) => c.getUTCDay() === 0);
}

function holyFamily(year) {
  const dec25 = new Date(Date.UTC(year, 11, 25));
  if (dec25.getUTCDay() === 0) {
    return new Date(Date.UTC(year, 11, 30));
  }
  let d = addDaysUTC(dec25, 1);
  while (d.getUTCDay() !== 0) d = addDaysUTC(d, 1);
  return d;
}

function baptismOfTheLord(year) {
  const jan6 = new Date(Date.UTC(year, 0, 6));
  let d = new Date(jan6);
  if (d.getUTCDay() === 0) return addDaysUTC(d, 7);
  while (d.getUTCDay() !== 0) d = addDaysUTC(d, 1);
  return d;
}

function christTheKing(year) {
  const adv = firstSundayOfAdvent(year);
  if (!adv) return null;
  return addDaysUTC(adv, -7);
}

function pushDay(map, key, title, rank) {
  if (!map[key]) map[key] = [];
  map[key].push({ title, rank });
}

function movableFeastsForYear(year) {
  const e = easterSunday(year);
  const list = [];
  const add = (offset, title, rank) => {
    const d = addDaysUTC(e, offset);
    list.push({ date: fromDateUTC(d), title, rank });
  };

  add(-46, 'Ash Wednesday', 'memorial');
  add(-7, 'Palm Sunday', 'solemnity');
  add(-3, 'Holy Thursday', 'solemnity');
  add(-2, 'Good Friday', 'solemnity');
  add(-1, 'Holy Saturday', 'memorial');
  add(0, 'Easter Sunday', 'solemnity');
  add(1, 'Monday within the Octave of Easter', 'memorial');
  add(7, 'Divine Mercy Sunday (Second Sunday of Easter)', 'solemnity');
  add(39, 'Ascension of the Lord', 'solemnity');
  add(49, 'Pentecost', 'solemnity');
  add(56, 'Trinity Sunday', 'solemnity');
  add(60, 'Corpus Christi', 'solemnity');
  add(68, 'Most Sacred Heart of Jesus', 'solemnity');

  const hf = holyFamily(year);
  list.push({ date: fromDateUTC(hf), title: 'Holy Family of Jesus, Mary, and Joseph', rank: 'feast' });

  const bap = baptismOfTheLord(year);
  list.push({ date: fromDateUTC(bap), title: 'Baptism of the Lord', rank: 'feast' });

  const ck = christTheKing(year);
  if (ck) {
    list.push({ date: fromDateUTC(ck), title: 'Our Lord Jesus Christ, King of the Universe', rank: 'solemnity' });
  }

  return list;
}

function fixedFeastsForYear(year) {
  return fixedFeasts.map((f) => ({
    date: toKey(year, f.m - 1, f.d),
    title: f.title,
    rank: f.rank,
  }));
}

/**
 * @param {number} year
 * @returns {{ version: number, year: number, events: Array<{ date: string, title: string, rank: string }> }}
 */
function getCalendarPayload(year) {
  const y = parseInt(year, 10);
  if (!Number.isFinite(y) || y < 1980 || y > 2100) {
    const err = new Error('Invalid year');
    err.statusCode = 400;
    throw err;
  }

  const byDate = {};

  for (const { date, title, rank } of fixedFeastsForYear(y)) {
    pushDay(byDate, date, title, rank);
  }
  for (const { date, title, rank } of movableFeastsForYear(y)) {
    pushDay(byDate, date, title, rank);
  }

  const events = [];
  for (const date of Object.keys(byDate).sort()) {
    for (const ev of byDate[date]) {
      events.push({ date, title: ev.title, rank: ev.rank });
    }
  }

  return {
    version: CALENDAR_VERSION,
    year: y,
    events,
  };
}

module.exports = {
  getCalendarPayload,
  easterSunday,
  CALENDAR_VERSION,
};
