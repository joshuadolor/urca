const liturgicalCalendarService = require('../services/liturgicalCalendarService');

describe('liturgicalCalendarService', () => {
  it('computes known Easter Sundays', () => {
    expect(liturgicalCalendarService.easterSunday(2025).toISOString().slice(0, 10)).toBe('2025-04-20');
    expect(liturgicalCalendarService.easterSunday(2026).toISOString().slice(0, 10)).toBe('2026-04-05');
  });

  it('returns events for a year including Ash Wednesday near Easter', () => {
    const p = liturgicalCalendarService.getCalendarPayload(2025);
    expect(p.year).toBe(2025);
    expect(p.events.some((e) => e.title === 'Ash Wednesday')).toBe(true);
    expect(p.events.some((e) => e.title.includes('Nativity') || e.title.includes('Christmas'))).toBe(true);
  });

  it('rejects invalid year', () => {
    expect(() => liturgicalCalendarService.getCalendarPayload(1850)).toThrow();
  });
});
