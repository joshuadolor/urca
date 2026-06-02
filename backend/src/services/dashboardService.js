const seed = require('../data/dashboardSeed');
const usccbDailyReadingsService = require('./usccbDailyReadingsService');
const rosaryLiturgyService = require('./rosaryLiturgyService');

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/**
 * @param {string|Date} dateInput
 * @returns {{ d: Date, weekday: number, dayName: string, dateStr: string }}
 */
function normalizeDate(dateInput) {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const weekday = typeof dateInput === 'string' ? d.getUTCDay() : d.getDay();
  const dayName = DAY_NAMES[weekday];
  const y = typeof dateInput === 'string' ? d.getUTCFullYear() : d.getFullYear();
  const m = typeof dateInput === 'string' ? d.getUTCMonth() + 1 : d.getMonth() + 1;
  const day = typeof dateInput === 'string' ? d.getUTCDate() : d.getDate();
  const dateStr = `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return { d, weekday, dayName, dateStr };
}

/**
 * Returns dashboard payload for Catholic Home (verse of day, season, gospel, saint, quote, rosary CTA).
 * Gospel and liturgical title are enriched from USCCB when network is allowed.
 */
async function getDashboard(date = new Date()) {
  const { weekday, dayName, dateStr } = normalizeDate(date);

  let feastTitle = null;
  let todaysGospel = { ...seed.todaysGospel };
  let liturgicalSeason = { ...seed.liturgicalSeason };

  if (usccbDailyReadingsService.shouldFetchUsccb()) {
    try {
      const usccb = await usccbDailyReadingsService.fetchGospelForDate(dateStr);
      if (usccb) {
        feastTitle = usccb.feastTitle;
        if (feastTitle) {
          liturgicalSeason = { name: feastTitle };
        }
        todaysGospel = {
          reference: usccb.gospelReference,
          snippet: usccb.snippet || seed.todaysGospel.snippet,
          readFullUrl: usccb.readFullUrl,
          source: usccb.source,
        };
      }
    } catch (_) {
      /* keep seed */
    }
  }

  const rosary = rosaryLiturgyService.getRosaryForDate(dateStr, feastTitle);

  return {
    liturgicalSeason,
    verseOfTheDay: {
      reference: seed.verseOfTheDay.reference,
      text: seed.verseOfTheDay.text,
      citation: seed.verseOfTheDay.citation,
      date: dateStr,
    },
    todaysGospel,
    saintOfTheDay: { ...seed.saintOfTheDay },
    spiritualQuote: { ...seed.spiritualQuote },
    rosaryCta: {
      label: seed.rosaryCta.label,
      subtitle: `${rosary.setName} (${dayName})`,
      route: seed.rosaryCta.route,
      setId: rosary.setId,
    },
    rosaryToday: {
      setId: rosary.setId,
      setName: rosary.setName,
      dayName: rosary.dayName,
      season: rosary.season,
    },
  };
}

module.exports = {
  getDashboard,
  normalizeDate,
};
