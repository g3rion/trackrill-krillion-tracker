// Retakes the README screenshots from the app in this repo, with the made-up data in sample-data.js.
//   npm install --no-save playwright && npx playwright install chromium
//   node docs/screenshots.js            all of them
//   node docs/screenshots.js friends    only the ones with "friends" in the name
'use strict';
const fs = require('fs'), http = require('http'), path = require('path');
const {chromium} = require('playwright');
const {ME, makeDives, makeLeaderboards, makeResults} = require('./sample-data.js');

const ROOT = path.join(__dirname, '..'), OUT = path.join(__dirname, 'screenshots');
const NOW = '2026-12-28T18:00:00Z', DIVES = 45, FRIEND_DAYS = 14;
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/json'};
const PC = {viewport: {width: 1280, height: 800}}, PHONE = {viewport: {width: 390, height: 800}, isMobile: true, hasTouch: true};

const open = (page, view, part) => page.evaluate(([v, p]) => {
  showView(v);
  if (p) document.querySelector(p).click();
}, [view, part]);

// name: [device, theme, what to do before the picture, element to cut out (none = the window)]
const SHOTS = {
  'my-stats': [PC, 'light', p => open(p, 'dash')],
  'strengths': [PC, 'light', p => open(p, 'dash'), '#gStr'],
  'friends-day': [PC, 'light', async p => { await open(p, 'friends', '#frSeg [data-f=sum]'); await p.click('#fsBy [data-b=q]'); await toTop(p, '#fsHead'); }],
  'friends-rankings': [PC, 'light', p => open(p, 'friends', '#frSeg [data-f=rank]'), '#v-friends > .card'],
  'questions': [PC, 'light', async p => { await open(p, 'explore', '#exSeg button'); await p.locator('#xList summary').first().click(); }],
  'phone-my-stats': [PHONE, 'light', p => open(p, 'dash')],
  'phone-add-day': [PHONE, 'light', async (p, d) => { await open(p, 'add'); await p.fill('#paste', makeResults(d.today)); await p.click('#btnParse'); await toTop(p, '#parseMsg'); }],
  'phone-calendar': [PHONE, 'dark', p => open(p, 'hist', '#histSeg [data-hm=cal]')],
  'phone-badges': [PHONE, 'dark', p => open(p, 'badges')],
};
const toTop = (p, sel) => p.evaluate(s => scrollBy(0, document.querySelector(s).getBoundingClientRect().top - 16), sel);

(async () => {
  const server = http.createServer((q, r) => {
    const f = path.join(ROOT, path.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/\/$/, '/index.html'));
    fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, {'content-type': TYPES[path.extname(f)] || 'text/plain'}); r.end(e ? '' : b); });
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const browser = await chromium.launch(), errors = [];
  fs.mkdirSync(OUT, {recursive: true});
  try {
    const wanted = Object.entries(SHOTS).filter(([name]) => !process.argv[2] || name.includes(process.argv[2]));
    const take = async ([name, [device, colorScheme, prepare, element]]) => {
      const context = await browser.newContext({...device, colorScheme, deviceScaleFactor: 2, reducedMotion: 'reduce', serviceWorkers: 'block', timezoneId: 'Europe/Warsaw', locale: 'en-GB'});
      const page = await context.newPage();
      page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
      await page.clock.setFixedTime(new Date(NOW));
      await page.goto(`http://127.0.0.1:${server.address().port}/`);
      const last = await page.evaluate(() => todayNum());
      const dives = makeDives(last, DIVES), today = dives.at(-1);
      // "Add day" shows today's dive before it's saved
      const saved = name.includes('add-day') ? dives.slice(0, -1) : dives;
      await page.evaluate(([days, me]) => {
        localStorage.setItem(KEY, JSON.stringify({v: DATA_V, days}));
        localStorage.setItem(ME_KEY, me);
        localStorage.setItem(BK_KEY, String(Date.now())); localStorage.setItem(BKN_KEY, String(days.length));
        localStorage.setItem('trackrill-seen-version', APP_VERSION); localStorage.setItem('trackrill-tour-done', '1');
      }, [saved, ME]);
      await page.reload();
      if (name.startsWith('friends')) {
        const dateOf = n => new Date(Date.parse(NOW.slice(0, 10)) - (last - n) * 864e5).toISOString().slice(0, 10);
        await open(page, 'friends');
        await page.fill('#fsPaste', makeLeaderboards(dives.slice(-FRIEND_DAYS), dateOf));
        await page.click('#fsRead');
        await page.waitForTimeout(300);
      }
      await prepare(page, {today});
      await page.mouse.move(0, 0);
      await page.waitForTimeout(700);
      const file = path.join(OUT, name + '.png');
      await (element ? page.locator(element) : page).screenshot({path: file});
      console.log(`${name}.png  ${Math.round(fs.statSync(file).size / 1024)} KB`);
      await context.close();
    };
    // three at a time
    await Promise.all([0, 1, 2].map(async () => { while (wanted.length) await take(wanted.shift()); }));
  } finally { await browser.close(); server.close(); }
  if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
})();
