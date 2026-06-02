/**
 * Seed data for Catholic Home Dashboard (from Roman Catholic expert spec).
 * In production, replace with liturgical calendar API, Lectionary, and CMS or DB.
 */
const verseOfTheDay = {
  reference: 'John 14:6',
  text: 'I am the way and the truth and the life. No one comes to the Father except through me.',
  citation: '— John 14:6',
};

const liturgicalSeason = {
  name: 'Ordinary Time',
};

const todaysGospel = {
  reference: 'Mark 10:17-27',
  snippet: 'Jesus looked at them and said, "With man this is impossible, but not with God; all things are possible with God."',
  readFullUrl: '/bible/mark/10',
};

const saintOfTheDay = {
  name: 'Saint Francis of Assisi',
  patronage: 'Patron Saint of Animals & Environment',
  learnStoryUrl: '/saints/francis-of-assisi',
  imageUrl: null,
};

const spiritualQuote = {
  text: 'Pray, hope, and don\'t worry. Worry is useless. God is merciful and will hear your prayer.',
  attribution: '— St. Padre Pio',
};

const rosaryCta = {
  label: 'Start Daily Rosary',
  subtitle: 'Sorrowful Mysteries (Tuesday)',
  route: '/rosary',
};

module.exports = {
  verseOfTheDay,
  liturgicalSeason,
  todaysGospel,
  saintOfTheDay,
  spiritualQuote,
  rosaryCta,
};
