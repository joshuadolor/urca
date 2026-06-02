const rosaryLiturgyService = require('../services/rosaryLiturgyService');
const usccbDailyReadingsService = require('../services/usccbDailyReadingsService');
const liturgicalCalendarService = require('../services/liturgicalCalendarService');

function defaultLocalDateStr() {
  const x = new Date();
  const y = x.getFullYear();
  const m = String(x.getMonth() + 1).padStart(2, '0');
  const d = String(x.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

async function rosaryToday(req, res, next) {
  try {
    const dateStr = req.query.date || defaultLocalDateStr();
    let feastTitle = null;
    if (usccbDailyReadingsService.shouldFetchUsccb()) {
      try {
        const usccb = await usccbDailyReadingsService.fetchGospelForDate(dateStr);
        feastTitle = usccb?.feastTitle ?? null;
      } catch (_) {
        /* offline / USCCB error — fall back to weekday-only season */
      }
    }
    const data = rosaryLiturgyService.getRosaryForDate(dateStr, feastTitle);
    return res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

function calendarYear(req, res, next) {
  try {
    const year = parseInt(req.params.year, 10);
    const data = liturgicalCalendarService.getCalendarPayload(year);
    return res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

module.exports = { rosaryToday, calendarYear };
