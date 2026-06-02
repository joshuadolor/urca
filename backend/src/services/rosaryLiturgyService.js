/**
 * Rosary mystery set by weekday and liturgical season (Latin Church practice).
 * Weekday table aligns with common USCCB / liturgy.day guidance.
 */

const SET_META = {
  joyful: { id: 'joyful', name: 'The Joyful Mysteries' },
  sorrowful: { id: 'sorrowful', name: 'The Sorrowful Mysteries' },
  glorious: { id: 'glorious', name: 'The Glorious Mysteries' },
  luminous: { id: 'luminous', name: 'The Luminous Mysteries' },
};

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/**
 * @param {string} feastTitle - e.g. "Thursday of the Fifth Week of Lent"
 * @returns {'advent'|'christmas'|'lent'|'easter'|'ordinary'}
 */
function inferSeasonFromFeastTitle(feastTitle) {
  if (!feastTitle) return 'ordinary';
  const t = feastTitle.toLowerCase();
  if (t.includes('advent')) return 'advent';
  if (
    t.includes('christmas') ||
    t.includes('holy family') ||
    t.includes('octave of christmas') ||
    t.includes('the epiphany')
  ) {
    return 'christmas';
  }
  if (
    t.includes('lent') ||
    t.includes('ash wednesday') ||
    t.includes('passion sunday') ||
    t.includes('palm sunday') ||
    t.includes('holy thursday') ||
    t.includes('good friday') ||
    t.includes('holy saturday') ||
    t.includes('monday of holy week') ||
    t.includes('tuesday of holy week') ||
    t.includes('wednesday of holy week')
  ) {
    return 'lent';
  }
  if (
    t.includes('easter sunday') ||
    t.includes('easter monday') ||
    t.includes('easter tuesday') ||
    t.includes('easter wednesday') ||
    t.includes('easter thursday') ||
    t.includes('easter friday') ||
    t.includes('easter saturday') ||
    t.includes('octave of easter') ||
    t.includes('easter week') ||
    (t.includes('easter') && !t.includes('lent'))
  ) {
    return 'easter';
  }
  if (t.includes('pentecost')) return 'easter';
  return 'ordinary';
}

/**
 * @param {number} weekday - 0 Sun .. 6 Sat
 * @param {'advent'|'christmas'|'lent'|'easter'|'ordinary'} season
 * @returns {keyof SET_META}
 */
function getSetIdForWeekdayAndSeason(weekday, season) {
  if (season === 'advent' || season === 'christmas') {
    switch (weekday) {
      case 0:
        return 'joyful';
      case 1:
        return 'joyful';
      case 2:
        return 'sorrowful';
      case 3:
        return 'glorious';
      case 4:
        return 'luminous';
      case 5:
        return 'sorrowful';
      case 6:
        return 'joyful';
      default:
        return 'glorious';
    }
  }
  if (season === 'lent') {
    switch (weekday) {
      case 0:
        return 'sorrowful';
      case 1:
        return 'joyful';
      case 2:
        return 'sorrowful';
      case 3:
        return 'glorious';
      case 4:
        return 'luminous';
      case 5:
        return 'sorrowful';
      case 6:
        return 'joyful';
      default:
        return 'sorrowful';
    }
  }
  // ordinary time + easter season: luminous Thu; joyful Mon/Sat; sorrowful Tue/Fri; glorious Sun/Wed
  switch (weekday) {
    case 0:
      return 'glorious';
    case 1:
      return 'joyful';
    case 2:
      return 'sorrowful';
    case 3:
      return 'glorious';
    case 4:
      return 'luminous';
    case 5:
      return 'sorrowful';
    case 6:
      return 'joyful';
    default:
      return 'glorious';
  }
}

/**
 * @param {string} dateStr - YYYY-MM-DD (civil date; parsed as UTC for weekday)
 * @param {string|null} feastTitle - from USCCB when available
 */
function getRosaryForDate(dateStr, feastTitle = null) {
  const d = new Date(dateStr);
  const weekday = Number.isNaN(d.getTime()) ? new Date().getUTCDay() : d.getUTCDay();
  const dayName = DAY_NAMES[weekday];
  const season = feastTitle ? inferSeasonFromFeastTitle(feastTitle) : 'ordinary';
  const setId = getSetIdForWeekdayAndSeason(weekday, season);
  const meta = SET_META[setId];
  return {
    setId,
    setName: meta.name,
    weekday,
    dayName,
    season,
  };
}

module.exports = {
  inferSeasonFromFeastTitle,
  getSetIdForWeekdayAndSeason,
  getRosaryForDate,
  DAY_NAMES,
};
