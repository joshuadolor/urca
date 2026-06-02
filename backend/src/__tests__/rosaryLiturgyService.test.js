const rosaryLiturgyService = require('../services/rosaryLiturgyService');

describe('rosaryLiturgyService', () => {
  it('Lent Sunday uses sorrowful mysteries', () => {
    const r = rosaryLiturgyService.getRosaryForDate('2026-03-22', 'Fourth Sunday of Lent');
    expect(r.setId).toBe('sorrowful');
    expect(r.season).toBe('lent');
  });

  it('Ordinary Thursday uses luminous', () => {
    const r = rosaryLiturgyService.getRosaryForDate('2025-06-12', null);
    expect(r.setId).toBe('luminous');
    expect(r.season).toBe('ordinary');
  });
});
