const dashboardService = require('../services/dashboardService');

describe('dashboardService', () => {
  describe('getDashboard', () => {
    it('returns all dashboard sections', async () => {
      const data = await dashboardService.getDashboard();
      expect(data).toHaveProperty('liturgicalSeason');
      expect(data).toHaveProperty('verseOfTheDay');
      expect(data).toHaveProperty('todaysGospel');
      expect(data).toHaveProperty('saintOfTheDay');
      expect(data).toHaveProperty('spiritualQuote');
      expect(data).toHaveProperty('rosaryCta');
      expect(data).toHaveProperty('rosaryToday');
    });

    it('liturgicalSeason has name (seed in test — no USCCB)', async () => {
      const data = await dashboardService.getDashboard();
      expect(data.liturgicalSeason.name).toBe('Ordinary Time');
    });

    it('verseOfTheDay has reference, text, citation, date', async () => {
      const data = await dashboardService.getDashboard();
      expect(data.verseOfTheDay.reference).toBe('John 14:6');
      expect(data.verseOfTheDay.text).toBeTruthy();
      expect(data.verseOfTheDay.citation).toContain('John 14:6');
      expect(data.verseOfTheDay.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it('accepts date string and sets verse date', async () => {
      const data = await dashboardService.getDashboard('2025-12-25');
      expect(data.verseOfTheDay.date).toBe('2025-12-25');
    });

    it('rosaryCta includes setId for clients', async () => {
      const data = await dashboardService.getDashboard('2026-03-26');
      expect(data.rosaryCta.setId).toMatch(/^(joyful|sorrowful|glorious|luminous)$/);
      expect(data.rosaryToday.setId).toBe(data.rosaryCta.setId);
    });
  });
});
