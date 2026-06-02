const usccbDailyReadingsService = require('../services/usccbDailyReadingsService');

describe('usccbDailyReadingsService', () => {
  it('dateParamToUsccbStem maps YYYY-MM-DD to MMDDYY', () => {
    expect(usccbDailyReadingsService.dateParamToUsccbStem('2026-03-26')).toBe('032626');
    expect(usccbDailyReadingsService.dateParamToUsccbStem('bad')).toBe(null);
  });

  it('parseUsccbMarkdown extracts Gospel reference and text', () => {
    const md = `## Thursday of the Fifth Week of Lent

### Gospel 

 [John 8:51-59](<https://bible.usccb.org/bible/john/8?51 >) 

 

Jesus said to the Jews:  
"Amen."

- [LISTEN PODCAST](/x)
`;
    const p = usccbDailyReadingsService.parseUsccbMarkdown(md);
    expect(p.feastTitle).toContain('Fifth Week of Lent');
    expect(p.gospelReference).toBe('John 8:51-59');
    expect(p.gospelText).toMatch(/Jesus said/);
  });
});
