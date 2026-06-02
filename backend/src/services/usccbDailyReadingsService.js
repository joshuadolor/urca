/**
 * Fetches USCCB daily Mass readings (markdown) and extracts the Gospel.
 * Source: https://bible.usccb.org — readings for the U.S. liturgical calendar.
 */
const https = require('https');

const UA = 'URCA/1.0 (Catholic devotional app; contact: app support)';

function dateParamToUsccbStem(dateStr) {
  const parts = String(dateStr).split('-');
  if (parts.length !== 3) return null;
  const y = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  const d = parseInt(parts[2], 10);
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) return null;
  const mm = String(m).padStart(2, '0');
  const dd = String(d).padStart(2, '0');
  const yy = String(y).slice(-2);
  return `${mm}${dd}${yy}`;
}

function httpsGet(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      {
        headers: { 'User-Agent': UA, Accept: 'text/markdown,text/plain,*/*' },
        timeout: 12000,
      },
      (res) => {
        if (res.statusCode === 301 || res.statusCode === 302) {
          const loc = res.headers.location;
          if (loc) {
            const next = loc.startsWith('http') ? loc : new URL(loc, url).href;
            res.resume();
            return resolve(httpsGet(next));
          }
        }
        if (res.statusCode !== 200) {
          res.resume();
          return reject(new Error(`HTTP ${res.statusCode}`));
        }
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
      }
    );
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('timeout'));
    });
  });
}

/**
 * @param {string} md - raw markdown from USCCB .cfm.md
 * @returns {{ feastTitle: string|null, gospelReference: string|null, gospelText: string|null }}
 */
function parseUsccbMarkdown(md) {
  if (!md || typeof md !== 'string') {
    return { feastTitle: null, gospelReference: null, gospelText: null };
  }
  const feastMatch = md.match(/^## ([^\n]+)/m);
  const feastTitle = feastMatch ? feastMatch[1].trim() : null;
  const gIdx = md.indexOf('### Gospel');
  if (gIdx === -1) {
    return { feastTitle, gospelReference: null, gospelText: null };
  }
  const block = md.slice(gIdx);
  const refMatch = block.match(/\[([^\]]+)\]\([^)]*\)/);
  const gospelReference = refMatch ? refMatch[1].trim().replace(/\s+/g, ' ') : null;
  const afterLink = block.split(/\[[^\]]+\]\([^)]*\)/);
  const tail = (afterLink[1] != null ? afterLink.slice(1).join('') : block).replace(/^\s+/, '');
  const stop = tail.search(/\n### |\n- \[LISTEN/);
  const rawBody = stop > 0 ? tail.slice(0, stop) : tail;
  const gospelText = rawBody
    .replace(/\r\n/g, '\n')
    .replace(/\n{2,}/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return {
    feastTitle,
    gospelReference,
    gospelText: gospelText || null,
  };
}

function snippetFromText(text, maxLen = 320) {
  if (!text) return '';
  if (text.length <= maxLen) return text;
  const cut = text.slice(0, maxLen);
  const last = cut.lastIndexOf(' ');
  return (last > 200 ? cut.slice(0, last) : cut).trim() + '…';
}

/**
 * @param {string} dateStr - YYYY-MM-DD (client local calendar day)
 * @returns {Promise<null | { feastTitle: string, gospelReference: string, snippet: string, readFullUrl: string, source: string }>}
 */
async function fetchGospelForDate(dateStr) {
  const stem = dateParamToUsccbStem(dateStr);
  if (!stem) return null;
  const url = `https://bible.usccb.org/bible/readings/${stem}.cfm.md`;
  const md = await httpsGet(url);
  const parsed = parseUsccbMarkdown(md);
  if (!parsed.gospelReference) return null;
  const readFullUrl = `https://bible.usccb.org/bible/readings/${stem}.cfm`;
  return {
    feastTitle: parsed.feastTitle,
    gospelReference: parsed.gospelReference,
    snippet: snippetFromText(parsed.gospelText),
    readFullUrl,
    source: 'USCCB',
  };
}

function shouldFetchUsccb() {
  if (process.env.DISABLE_USCCB === '1') return false;
  if (process.env.NODE_ENV === 'test') return false;
  return true;
}

module.exports = {
  dateParamToUsccbStem,
  parseUsccbMarkdown,
  fetchGospelForDate,
  shouldFetchUsccb,
};
