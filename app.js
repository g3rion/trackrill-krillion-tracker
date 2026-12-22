const KEY = 'krillion-tracker-blank-v1';
const CATS = [
  'Geography',
  'Brands & tech',
  'Entertainment',
  'Sports',
  'Food & drink',
  'Nature & science',
  'People & society',
  'Everyday & general',
];
const BASE_DAY = 90,
  BASE_DATE = Date.UTC(2026, 9, 13);
const RULES = JSON.parse(document.getElementById('rules').textContent).map(([c, r]) => [
  c,
  new RegExp(r, 'i'),
]);
// which sub-topics a question belongs to, remembered per question so long histories render quickly
const subMemo = new Map();
function subsOf(q) {
  let v = subMemo.get(q);
  if (!v) {
    v = SUBS.map(([, re]) => re.test(q));
    subMemo.set(q, v);
  }
  return v;
}
const LETTER =
  /letter|starts? with|starting with|ends? (?:in|with)|ending in|syllable|containing "|wordle|spell|in its name|one-word/i;
const SUBS = [
  [
    'Movies & TV',
    /movie|film|\btv\b|show\b|series|netflix|imdb|comedy|horror|rom-com|sci-fi|anime|cartoon|acted|directed/i,
  ],
  [
    'Video games',
    /video game|\bgames?\b|pok[eé]mon|minecraft|fortnite|nintendo|smash bros|valorant|playable|\bwii\b/i,
  ],
  ['Music', /song|album|artist|rapper|music|spotify|boy band|instrument/i],
  [
    'Books & characters',
    /\bbooks?\b|author|novel|character|villain|superhero|protagonist|fictional/i,
  ],
  ['Countries', /countr/i],
  [
    'Cities & places',
    /\bcity|cities|\btowns?\b|island|landmark|river|mountain|national park|capital/i,
  ],
  ['Languages', /language|thank you/i],
  [
    'Animals',
    /animal|\bbirds?\b|\bfish\b|insect|arachnid|mammal|reptile|dinosaur|whale|penguin|\bdogs?\b|\bcat\b/i,
  ],
  ['Human body & health', /\bbody\b|human|\bhead\b|bone|skin|blood|bodily|injury|medical|surgery/i],
  [
    'People (athletes, celebs, leaders)',
    /player|athlete|teammate|\bmvp\b|someone|billionaire|actor|director|author|person|campaigned/i,
  ],
  ['Brands & companies', /brand|\bchains?\b|compan(y|ies)|retailer|supermarket|\bbank\b/i],
  ['Apps & tech', /\bapps?\b|website|\bphone\b|device|setting|tiktok|program/i],
  [
    'Food & drink',
    /food|fruit|vegetable|\bdish|drink|coffee|\btea\b|dessert|sauce|bread|pasta|chocolate|ice cream|cookie|biscuit/i,
  ],
  ['Sports & fitness', /sport|\bteams?\b|league|\bgym\b|exercise|cardio|stadium|yoga|gymnastics/i],
];
const TIER = {
  0: 'Miss',
  10: 'Plankton',
  30: 'Schooler',
  60: 'Rare',
  85: 'Deep cut',
  100: 'One in a krillion',
};
const TC = {
  0: '#7b8494',
  10: '#8fa6bd',
  30: '#27c3e6',
  60: '#ef4f5a',
  85: '#9877ff',
  100: '#f4bf26',
};
const BEAR = [
  { lo: 0, hi: 150, n: 'Plankton', t: 10, txt: 'Plenty of ocean left down there.' },
  { lo: 151, hi: 250, n: 'Schooler', t: 30, txt: 'Swimming with the school.' },
  { lo: 251, hi: 350, n: 'Rare', t: 60, txt: 'Below the thermocline. Nice.' },
  { lo: 351, hi: 449, n: 'Deep cut', t: 85, txt: 'Seriously deep dive.' },
  { lo: 450, hi: 700, n: 'One in a krillion', t: 100, txt: 'Trench dweller. Absurd.' },
];
const bearing = (s) => BEAR.find((b) => s >= b.lo && s <= b.hi) || BEAR[0];
const tierDot = (t) =>
  `<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${TC[t]};margin-right:5px;vertical-align:0"></span>`;
const PL_CHARS = /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/;
const $ = (id) => document.getElementById(id);
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const r0 = (x) => Math.round(x);
const dateOf = (n) => new Date(BASE_DATE + (n - BASE_DAY) * 864e5);
const fmtDate = (n) =>
  dateOf(n).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
const EVERYDAY =
  /\bsomething|\ba type of\b|\bjobs?\b|holiday|tradition|\btool|\bwords?\b|\bperson\b|\bsomeone|household|\bhome\b|container|\bwear|machine|vehicle|airline|airport|school|universit|college|government|parliament|relig|christian|islam|judaism|buddhis|\bgods?\b|mytholog|astrolog|military|soldier|empire|dynasty|colou?r|receipt|glue|\btape\b|medicine|\bpets?\b|\bhair|\bbed\b|\bdress|balloon|\bfeel|advertis|\bbill\b|offence|offense|\bpowder|\bstation|billionaire|agency|\bmajor\b|instagram|first names?|\bway to\b|\bweapons?\b|\bcar\b|driving|banknote|laundry|lens|suction|\bscoop|needle|\bmatch\b|\bgrip\b|legal|wordle|krillion|ending in/i;
const ruleCat = (q) => {
  for (const [c, r] of RULES) if (r.test(q)) return c;
  return null;
};
const STOPW = new Set([
  'name',
  'something',
  'type',
  'types',
  'that',
  'with',
  'from',
  'have',
  'your',
  'like',
  'count',
  'only',
  'word',
  'words',
  'what',
  'which',
  'they',
  'their',
  'this',
  'there',
  'than',
  'more',
  'most',
  'other',
  'also',
  'over',
  'under',
  'into',
  'used',
  'uses',
  'does',
  'dont',
  'don’t',
  'doesn',
  'isn',
  'aren',
  'named',
  'name’s',
  'called',
  'known',
  'thing',
  'things',
  'someone',
  'anything',
  'each',
  'every',
  'least',
  'some',
]);
const qWords = (q) => [
  ...new Set((q.toLowerCase().match(/\p{L}{4,}/gu) || []).filter((w) => !STOPW.has(w))),
];
// learns from saved days: same question -> same category; words from questions whose category you changed; answers you tagged Polish
function learnIdx() {
  const q = new Map(),
    a = new Map(),
    w = Object.create(null),
    all = Object.create(null);
  for (const d of sorted())
    for (const r of d.rounds || []) {
      if (r.chk) continue;
      q.set(r.q.trim().toLowerCase(), r.cat);
      if (!r.un && r.a) a.set(r.a.trim().toLowerCase(), !!r.pl);
      const ws = qWords(r.q);
      ws.forEach((x) => {
        (all[x] = all[x] || {})[r.cat] = (all[x][r.cat] || 0) + 1;
      });
      const rc = ruleCat(r.q) || 'Everyday & general';
      if (rc !== r.cat)
        ws.forEach((x) => {
          (w[x] = w[x] || {})[r.cat] = 1;
        });
    }
  // a learned word only counts if most saved questions containing it share that category
  for (const x in w)
    for (const c in w[x]) {
      const tot = Object.values(all[x]).reduce((s, n) => s + n, 0);
      if (all[x][c] / tot < 0.6) delete w[x][c];
    }
  return { q, a, w };
}
const guessCatInfo = (q, L) => {
  if (L) {
    const k = q.trim().toLowerCase();
    if (L.q.has(k)) return { cat: L.q.get(k), sure: true };
    const sc = {};
    qWords(q).forEach((x) => {
      const m = L.w[x];
      if (m) for (const c in m) sc[c] = (sc[c] || 0) + 1;
    });
    const s = Object.entries(sc)
      .filter(([c]) => CATS.includes(c))
      .sort((a, b) => b[1] - a[1]);
    if (s.length && s[0][1] >= 2 && (s.length < 2 || s[0][1] > s[1][1]))
      return { cat: s[0][0], sure: true };
    const rc = ruleCat(q);
    if (rc) return { cat: rc, sure: true };
    if (s.length && (s.length < 2 || s[0][1] > s[1][1])) return { cat: s[0][0], sure: false };
  }
  const rc = ruleCat(q);
  if (rc) return { cat: rc, sure: true };
  return { cat: 'Everyday & general', sure: EVERYDAY.test(q) };
};
const PL_WORD = /\bpol(and|ish|ska|ski|skie|sk[ai])\b/i,
  PL_MAYBE = /(sz|cz|rz|dz|wicz)|(ski|cki|ska|cka|owo|ice)\b/i,
  NOT_PL = /czech|czar/i;
// migrate older saved data: v1 had no "People & society"
const DATA_V = 2;
function migrate(d) {
  if ((+d.v || 1) < 2) {
    const P = RULES.find((x) => x[0] === 'People & society');
    if (P)
      d.days.forEach((x) =>
        (x.rounds || []).forEach((r) => {
          if (r.cat === 'Everyday & general' && P[1].test(r.q)) r.cat = 'People & society';
        }),
      );
  }
  d.v = DATA_V;
  return d;
}
const guessCat = (q) => guessCatInfo(q).cat;
const TOUCH = (() => {
    try {
      return matchMedia('(pointer: coarse)').matches;
    } catch (_) {
      return false;
    }
  })(),
  tap = TOUCH ? 'tap' : 'click',
  Tap = TOUCH ? 'Tap' : 'Click';
const APP_VERSION = '1.9.0';
const CHANGELOG = [
  [
    '1.9.0',
    '22 Dec 2026',
    'Tablets and computers: the dashboard uses two or three columns; choose and arrange dashboard cards in Settings; text size: small, normal or large; the day view shows the rounds next to the score on wide screens; keyboard shortcuts on computers, listed in Settings; easier to read: darker tier colours for text on the light theme and stronger contrast throughout; screen readers: every chart is described in words; pop-ups work fully from the keyboard',
  ],
  [
    '1.8.0',
    '22 Dec 2026',
    'New Friends tab; friend cards: send friends a link with your overall numbers, and add theirs; rankings: see who leads on average, best dive, deep cuts, total depth and every category; tap a friend to compare side by side; rivalry history: every card a friend sends is kept next to your own numbers from that day, so you can see who was ahead and when the lead changed; give friends your own names for them; hide a player from rankings and summaries without removing them on Krillion; rival of the day: paste the friends leaderboard and Trackrill picks someone to compare with, by closest score or liveliest match, or you choose; see rounds won and the biggest swing, and build up a record against each rival; style points: a second score for how you played, with bonuses for hard rounds, answering back and no misses (tap the ? for the rules); backups include friends and your history, with a switch in Settings to leave them out; day summary: paste the friends leaderboard and get a text summary for your group; pick which remarks go in, add your own, and edit the text before you copy it; The What’s new window stays on top of everything until you close it, and windows fade out when they close; Clicking a new badge pop-up takes you straight to that badge and highlights it',
  ],
  [
    '1.7.1',
    '22 Dec 2026',
    'Badges show the answers that earned them, the latest dive first, with buttons for earlier ones; Compare periods now compares with the dives before, not with all dives, which already included the ones you picked; The result is said in one sentence at the top; Average points per category, sorted by what changed most, replace the skill web there; Both charts and tables use the same order and the same two colours; Fixed: picking another month could empty the Recap card when last week had no dives; Folding sections, lists and dashboard cards slide open and closed; Shorter version history: versions are grouped, and older ones fold away; Updates that come out minutes apart always load the newest files',
  ],
  [
    '1.7.0',
    '22 Dec 2026',
    'New Explore tab: browse every question you’ve had by category, with search and filters; Compare periods: your last 7, 30 or 90 dives, all time or any two dates, next to another period, including how your scores spread across the bearings; Stat builder: pick what to measure, how to split it and which answers to count; Reused answers: the full list, with the questions each one answered; 20 new secret badges to find; Every secret badge has its own icon, shown once you earn it; Badges and their levels are counted separately; Category pages: tap a category in the skill web or the table; Month recap: switch the Recap card from last week to a month, and share it as an image, with your best catches on the other side; Month vs month: compare any two months; Daily score chart: drag across it to zoom in, with Zoom out and Show all buttons on the chart, and pick the lines under Options, including a 30-dive average; Tutorial: four practice dives instead of one; Switching inside a page, like the parts of Explore, last week and month, or list and calendar, stretches the card and fades the old content into the new',
  ],
  [
    '1.6.5',
    '22 Dec 2026',
    'Switching tabs on a wide window: the page you leave now slides all the way off the screen, side by side with the new one, instead of stopping partway and vanishing; tabs, buttons, links and badge rows fade into their hover colour and back instead of switching at once, and the selected tab fades in too; fun facts and other sentences show dates instead of dive numbers (hover, or press and hold on a phone, to see the dive number), with lighter underlines; the date box over a dive number fades in and out',
  ],
  [
    '1.6.4',
    '22 Dec 2026',
    'New badges pop up at the bottom after you save, one after another, and fade after a few seconds (hover to keep them, tap to open your badges); saving your newest dive slides straight to the dashboard; after saving older or several days, Back to dashboard and Open the saved day buttons; switching tabs slides the pages: the one you leave moves out as the new one comes in, following the order of the tabs (off when your device asks for less motion)',
  ],
  [
    '1.6.3',
    '22 Dec 2026',
    'Trackrill open in two windows at once: a dive saved in one is no longer lost when you save in the other; when a paste or a backup clashes with a day you already saved, Trackrill shows both copies and lets you choose, and the saved one stays unless you say otherwise; backups include your goals and which dashboard cards you keep open; What’s new also lists the versions you skipped; dive numbers on the dashboard and the badges page show their date; shorter dashboard on phones: the lower cards are folded, and a tap on the title or the arrow opens them; Delete all data also deletes your goals; Download image works even if you press it right after opening or flipping a card',
  ],
  [
    '1.6.2',
    '21 Dec 2026',
    'Share cards have two sides: a spoiler-free front and a side with the questions, answers and points (tap the card or use the switch to flip it); the badge card’s answers side shows the dive that earned the badge; sharing the spoiler-free side can add a link to the answers: it opens a spoiler-free card first and shows the answers only when tapped, and never changes the opener’s own dives; depth landmarks say what is being compared: “Your total depth just passed the height of Mount Everest (8,849 m)”; landmark figures checked again: corrected the Challenger Deep, the ISS, the Po, the Loire, the Fraser, the Limpopo, the Orinoco, the Amu Darya, the Zambezi, the Paraguay River and the Mediterranean; the Tesla wiring, the length of Italy, the Elbe, the Platte and the Tigris are replaced by the Golden Gate Bridge, the Seine, Warsaw to Brussels, the Rhine, the Don, the Columbia and Warsaw to Lisbon; hovering a dive number in the calendar now shows its date',
  ],
  [
    '1.6.1',
    '21 Dec 2026',
    'What’s new and the version history list one change per line; badges take less room: the dashboard shows your latest badges and what’s next, and All badges opens a full list that’s easier to read; creatures sit centred in their squares; hover over any dive number to see its date (on phones, press and hold)',
  ],
  [
    '1.6.0',
    '20 Dec 2026',
    'Badges: 25 badges, each growing through 8 pixel creatures from Krill to Leviathan, counting your whole log; 8 secret badges that stay hidden until you earn them; tap a badge to see its levels and the dive that earned each one, and share it as an image; new badges show right after you save a dive; your goals: set your own targets, such as a month’s average or a dive of a set score (off until you add one); depth journey card with the landmarks you’ve passed and the next one; personal records keep your top 3, each linked to its dive; the latest dive card says when a dive makes a top 3',
  ],
  [
    '1.5.4',
    '14 Dec 2026',
    '“Copy as text” is removed from Backup; save a backup with Send backup or Download backup file (Paste copied backup still restores older copies)',
  ],
  [
    '1.5.3',
    '13 Dec 2026',
    'Moving dives is now done only with a backup file: the “send a link” option is gone (links sent earlier still open, and say when one arrived cut short); opening a move link on a device that never had Trackrill no longer loses the “Add dives?” question; on phones that can share files, Back up now on the backup reminder opens the send sheet straight away',
  ],
  [
    '1.5.2',
    '13 Dec 2026',
    '“Open backup file” is now called “Import backup”; picking a backup file no longer asks for microphone or camera access on Android; Backup and restore is split into Save a backup, Restore and Your answers, so it’s clear which buttons save and which load',
  ],
  [
    '1.5.1',
    '13 Dec 2026',
    'Version history in Settings is now a short list of versions: open one to see what changed; buttons and tips say “tap” on phones and “click” on computers; new depth landmarks about a month apart for the first few years, each with a line saying what it is: from the wiring in a Tesla and the Nürburgring to the Wall in Game of Thrones, the Proclaimers’ 500 miles and the Great Barrier Reef, plus great rivers; the Statue of Liberty and the Eiffel Tower are gone; skill web names no longer cut off on narrow phones; buttons you can’t use right now look faded; wide tables fade at the edge while there’s more to scroll to; the calendar no longer marks days you didn’t log',
  ],
  [
    '1.5.0',
    '13 Dec 2026',
    'Step-by-step tutorial for adding a day, with a practice dive that isn’t saved (replay it from Settings); example dashboard with made-up dives; after your first save, a tip on installing Trackrill that matches your browser; clearer update prompt, and a “What’s new” note after each update; move to a new phone with a backup file: Send backup on the old one, then share the file straight into Trackrill (Android, installed) or use Import backup, with a step-by-step “Move your dives here” guide; send your dives with one link (all of them, or only recent ones); “Next unlock” line on the dashboard; a paste that can’t be read now shows what’s missing; total depth instead of a streak under Days played',
  ],
  [
    '1.4.0',
    '13 Dec 2026',
    'Share the results text straight into the installed app (Android); edit or delete a saved day (delete asks to confirm, and can be undone); notes on a day, searchable in History; long-press shortcuts on the app icon; Settings tab with the theme switch; calendar moved into History as a List / Calendar switch; clearer Add day instructions, and text pasted from the keyboard’s clipboard is read straight away; better-than-% chart removed; faster History with long logs; changelog without dates',
  ],
  [
    '1.3.2',
    '13 Dec 2026',
    'Fix: “Last backup” counts calendar days, so a backup from last night shows as yesterday, not today; it also shows the date',
  ],
  [
    '1.3.1',
    '12 Dec 2026',
    'Fixes: month and week stats follow today’s date; calendar reaches the current month; clearer “Your catch” pop-up that opens over the whole column, with decimals under 1%; gentle fade animations (off with reduced motion)',
  ],
  [
    '1.3.0',
    '12 Dec 2026',
    'Share card; better-than-% chart; last-week recap; personal records; backup reminders and share-sheet backup; iPhone storage note; paste preview with Save first and aligned columns; bottom tabs on phones; new fun stats with up and down wording, “since you last checked”, and fresher sets that mix themes and skip zero results; new “People & society” category (older data moves over automatically); categories and Polish tags learned from your own corrections; “Polish?” suggestion; skill web with a last-30-days line and tier rings',
  ],
  [
    '1.2.0',
    '12 Dec 2026',
    'Trackrill: now a website you can install as an app (GitHub Pages), works offline, updates itself; a Paste from clipboard button and instant reading when you paste; phone-friendly results reading; category check “✓ OK” button',
  ],
  [
    '1.1.0',
    '7 Dec 2026',
    'Calendar behind the calendar icon, with a full day view (also from Latest dive and History); month-vs-month card; history filters; category check after pasting; “not logged yet” reminder; phone layout; theme switch; game colours and day bearing; depth landmarks; richer latest dive card; more fun stats; version and changelog',
  ],
  [
    '1.0.1',
    '6 Dec 2026',
    'Latest dive card; first-run guide; stats unlock as you add days; rotating fun stats; copy and restore backup',
  ],
  [
    '1.0.0',
    '6 Dec 2026',
    'First version: paste the day’s results (or just the score), dashboard with score trend, skill web, tiers, categories and fun stats, history with search, backup and CSV export',
  ],
];
// limits for anything read from outside; real dives are far below them
const DAY_MAX = 999999,
  TXT_MAX = 500,
  PICKS_MAX = 1e9,
  FILE_MAX = 20 * 1024 * 1024;
const txt = (v) =>
  typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, TXT_MAX) : '';
const inRange = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;
function normDay(d) {
  if (!d || !inRange(d.day, 0.5, DAY_MAX) || typeof d.total !== 'number' || !isFinite(d.total))
    return null;
  const rounds = Array.isArray(d.rounds)
    ? d.rounds
        .filter((r) => r && typeof r === 'object')
        .map((r) => ({
          q: txt(r.q),
          a: txt(r.a),
          p: [0, 10, 30, 60, 85, 100].includes(+r.p) ? +r.p : 0,
          picks: inRange(r.picks, 0, PICKS_MAX) ? r.picks : null,
          un: !!r.un,
          cat: CATS.includes(r.cat) ? r.cat : guessCat(txt(r.q)),
          pl: !!r.pl,
          ...(r.chk ? { chk: true } : {}),
        }))
    : [];
  const note = typeof d.note === 'string' ? d.note.trim().slice(0, NOTE_MAX) : '';
  return {
    day: Math.round(d.day),
    total: Math.min(700, Math.max(0, Math.round(d.total))),
    pct: inRange(d.pct, 0, 100) ? d.pct : null,
    rounds: rounds.length === 7 ? rounds : [],
    ...(note ? { note } : {}),
  };
}
const NOTE_MAX = 300;

let DEMO = false,
  realStore = null;
// the saved text this window last read or wrote; if storage holds something else, another window changed it
const rawGet = () => {
  try {
    return localStorage.getItem(KEY);
  } catch (_) {
    return null;
  }
};
let lastRaw = rawGet();
let store = load();
function seed() {
  return migrate({ v: 1, days: JSON.parse(document.getElementById('seed').textContent) }).days;
}
function load() {
  try {
    const s = localStorage.getItem(KEY);
    if (s) {
      const d = JSON.parse(s);
      if (Array.isArray(d.days)) {
        d.days = d.days.map(normDay).filter(Boolean);
        if ((+d.v || 1) < DATA_V) {
          migrate(d);
          d._mig = 1;
        }
        const have = new Set(d.days.map((x) => x.day));
        seed().forEach((x) => {
          if (!have.has(x.day)) d.days.push(x);
        });
        return d;
      }
    }
  } catch (e) {}
  return { v: DATA_V, days: seed() };
}
let saveWarned = false;
if (store._mig) {
  delete store._mig;
  save();
}
// picks up changes made in another window; damaged or missing storage never replaces what's on screen
function syncStore() {
  if (DEMO) return false;
  const s = rawGet();
  if (s === null || s === lastRaw) return false;
  try {
    if (!Array.isArray(JSON.parse(s).days)) return false;
  } catch (_) {
    return false;
  }
  store = load();
  delete store._mig;
  lastRaw = s;
  return true;
}
function save() {
  if (DEMO) return;
  try {
    const s = JSON.stringify(store);
    localStorage.setItem(KEY, s);
    lastRaw = s;
  } catch (e) {
    if (!saveWarned) {
      saveWarned = true;
      alertMsg(
        'dataMsg',
        'Could not save in this browser. Use Download backup file to keep your data.',
        true,
      );
    }
  }
}
function sorted() {
  return [...store.days].sort((a, b) => a.day - b.day);
}

const REDUCED = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
// hide an element after a short fade (instant when reduced motion is on)
function fadeHide(el, cls) {
  if (!el || el.classList.contains('hidden')) return;
  if (REDUCED()) {
    el.classList.add('hidden');
    return;
  }
  const k = cls || 'fading';
  el.classList.add(k);
  setTimeout(
    () => {
      if (!el.classList.contains(k)) return;
      el.classList.remove(k);
      el.classList.add('hidden');
    },
    k === 'closing' ? 240 : 150,
  );
}
// swaps what a box shows: the old content fades out, the box stretches or shrinks to the new height while the new content fades in.
// change() draws the new content from the current state, so a second click during a swap just carries on from where the box is
function morph(box, change) {
  const old = box._mo;
  if (REDUCED() || !box.animate || !box.offsetParent) {
    if (old) old.end();
    change();
    return;
  }
  const h0 = box.getBoundingClientRect().height,
    o0 = +getComputedStyle(box).opacity;
  if (old) old.end();
  const out = box.animate([{ opacity: o0 }, { opacity: 0 }], {
      duration: 110,
      easing: 'ease-out',
      fill: 'forwards',
    }),
    A = [out];
  let tm = 0;
  const me = (box._mo = {
    end() {
      clearTimeout(tm);
      A.forEach((a) => a.cancel());
      box.style.overflow = box.style.pointerEvents = '';
      box._mo = null;
    },
  });
  box.style.pointerEvents = 'none';
  tm = setTimeout(() => {
    change();
    if (box._mo !== me) return;
    box.style.pointerEvents = '';
    if (!box.offsetParent) {
      me.end();
      return;
    }
    const h1 = box.getBoundingClientRect().height,
      ms = Math.abs(h1 - h0) < 2 ? 0 : 260;
    box.style.overflow = 'clip';
    if (ms)
      A.push(
        box.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], {
          duration: ms,
          easing: 'cubic-bezier(.3,.7,.2,1)',
        }),
      );
    const fin = box.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 220,
      delay: ms ? 60 : 0,
      easing: 'ease-out',
      fill: 'backwards',
    });
    A.push(fin);
    out.cancel();
    tm = setTimeout(() => {
      if (box._mo === me) me.end();
    }, 300);
  }, 110);
}
const segOn = (b) =>
  b.parentNode.querySelectorAll('button').forEach((x) => {
    x.classList.toggle('on', x === b);
    x.setAttribute('aria-pressed', x === b);
  });
function replay(el, cls) {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}
function alertMsg(id, t, bad) {
  const el = $(id);
  el.textContent = t;
  el.className = 'msg ' + (bad ? 'err' : 'ok');
  el.style.animation = 'none';
  void el.offsetWidth;
  el.style.animation = '';
}

/* ---------- parsing ---------- */
const tidy = (t, max = 3e6, line = 1000) =>
  String(t)
    .slice(0, max)
    .split(/[\r\n]+/)
    .map((s) =>
      s
        .slice(0, line * 2)
        .trim()
        .slice(0, line),
    )
    .filter(Boolean)
    .join('\n');
const isLink = (v) => v.length < 5000 && /^\S*https?:\/\/\S+$/.test(v);
function parseText(t) {
  t = tidy(t);
  const blocks = t
    .split(/(?=KRILLION\s*(?:⟲\s*)?(?:Day|Dive)\s*#\d+)/)
    .filter((b) => /^(KRILLION)/.test(b.trim()));
  const out = [],
    problems = [],
    LX = learnIdx();
  for (const blk of blocks) {
    const m = blk.match(/(?:Day|Dive)\s*#(\d+)/);
    if (!m) continue;
    const day = +m[1];
    if (!inRange(day, 1, DAY_MAX)) {
      problems.push('A day number that can’t be right, skipped');
      continue;
    }
    const tf = blk.match(/\n\s*(\d+)(?:\/700)?\s*-[\d,]+m/),
      tm = tf && +tf[1] <= 700 ? tf : null;
    const pf = blk.match(/better than (\d+)%/),
      pm = pf && +pf[1] <= 100 ? pf : null;
    const parts = blk.split('tap a round for every answer');
    const rounds = [];
    if (parts[1]) {
      const L = parts[1]
        .split('\n')
        .map((s) => s.trim().replace(/^[*\-•]\s+/, ''))
        .filter((s) => s && s !== '+'); // phone copies add a '+' line after each round
      let i = 0;
      while (i < L.length && rounds.length < 7 && /^[1-7]$/.test(L[i])) {
        const q = L[i + 1],
          a = L[i + 2];
        let j = i + 3,
          picks = null;
        const pk = (L[j] || '').match(/^([\d\s  ]+) other players? chose this$/);
        if (pk) {
          picks = +pk[1].replace(/\D/g, '');
          if (picks > PICKS_MAX) picks = null;
          j++;
        }
        const pts = parseInt((L[j] || '').replace(/\D/g, ''), 10);
        if (q === undefined || a === undefined || isNaN(pts)) break;
        const un = /^".*"$/.test(a) || a === '—' || a === '-';
        const ans = a.replace(/^"(.*)"$/, '$1');
        const gi = guessCatInfo(q, LX),
          ak = ans.trim().toLowerCase(),
          known = LX.a.get(ak),
          pl =
            !un &&
            (known === true ||
              (known !== false && (PL_CHARS.test(ans) || PL_WORD.test(ans) || PL_WORD.test(q))));
        rounds.push({
          q: txt(q),
          a: txt(ans),
          p: [0, 10, 30, 60, 85, 100].includes(pts) ? pts : 0,
          picks,
          un,
          cat: gi.cat,
          pl,
          ...(gi.sure ? {} : { chk: true }),
          ...(!pl && !un && known === undefined && PL_MAYBE.test(ans) && !NOT_PL.test(ans)
            ? { plq: true }
            : {}),
        });
        i = j + 1;
      }
    }
    const sum = rounds.reduce((x, r) => x + r.p, 0);
    const total = tm ? +tm[1] : sum;
    if (rounds.length !== 7) {
      if (!tm) {
        problems.push(`Day #${day}: no score or answers found, skipped`);
        continue;
      }
      problems.push(
        `Day #${day}: found ${rounds.length} of 7 rounds, so it will be saved as score only (${total})`,
      );
      out.push({ day, total, pct: pm ? +pm[1] : null, rounds: [] });
      continue;
    }
    if (sum !== total) problems.push(`Day #${day}: rounds add up to ${sum}, page says ${total}`);
    out.push({ day, total, pct: pm ? +pm[1] : null, rounds });
  }
  return { days: out, problems };
}

/* ---------- stats ---------- */
function allRounds(days) {
  const o = [];
  for (const d of days)
    (d.rounds || []).forEach((r, i) => o.push({ ...r, day: d.day, rnd: i + 1 }));
  return o;
}

const charts = {};
function chart(id, cfg) {
  if (charts[id]) charts[id].destroy();
  if (!window.Chart) return;
  if (REDUCED()) Chart.defaults.animation = false;
  else if (Chart.defaults.animation) Chart.defaults.animation.duration = 0;
  if (!REDUCED())
    cfg.options = Object.assign({}, cfg.options, {
      plugins: Object.assign({}, cfg.options && cfg.options.plugins, {
        tooltip: Object.assign(
          { animation: { duration: 160, easing: 'easeOutQuad' } },
          cfg.options && cfg.options.plugins && cfg.options.plugins.tooltip,
        ),
      }),
    });
  charts[id] = new Chart($(id), cfg);
  describeChart(id, cfg);
}
// bar charts: hovering or tapping an axis label below a bar shows that bar's tooltip too
const labelHover = {
  id: 'labelHover',
  afterEvent(c, args) {
    const e = args.event,
      a = c.chartArea;
    if (c.config.type !== 'bar' || !c.scales.x) return;
    if (e.type === 'mouseout') {
      return;
    }
    if (e.y <= a.bottom || e.x < a.left || e.x > a.right) return;
    const i = c.scales.x.getValueForPixel(e.x);
    if (i == null || i < 0 || i >= c.data.labels.length) return;
    const act = c.data.datasets.map((d, di) => ({ datasetIndex: di, index: i }));
    c.tooltip.setActiveElements(act, { x: e.x, y: a.bottom });
    c.setActiveElements(act);
    args.changed = true;
  },
};
if (window.Chart) Chart.register(labelHover);
function css(v) {
  return getComputedStyle(document.documentElement).getPropertyValue(v).trim();
}

const GATE = {
  trend: 3,
  avg7: 7,
  dist: 1,
  radar: 5,
  cat: 5,
  sw: 10,
  sub: 10,
  halves: 14,
  week: 21,
  pct: 3,
};
function lockHtml(have, need, what) {
  const left = need - have;
  return `<div class="lock"><b>Unlocks at ${need} days</b><br>${esc(what)} needs ${left} more day${left > 1 ? 's' : ''} of answers.<div class="bar"><i style="width:${Math.min(100, r0((have / need) * 100))}%"></i></div></div>`;
}
function gate(id, have, need, what) {
  const el = $(id),
    ok = have >= need;
  el.querySelector('.gbody').classList.toggle('hidden', !ok);
  const l = el.querySelector('.glock');
  l.innerHTML = ok ? '' : lockHtml(have, need, what);
  return ok;
}
let funNext = false;
const P3 = Math.floor(Date.now() / 864e5 / 3) + 1;
// spaced so a regular player passes one every few weeks in the first two years (about 3 km a day);
// the Burj Khalifa stays so even a weak first dive gets a "Passed" chip; d says what each one is
const lmName = (l) => (l.d ? `${l.n} (${l.d})` : l.n),
  lmKm = (v) =>
    v >= 10000
      ? `${(v / 1000).toLocaleString('en', { maximumFractionDigits: v >= 1e5 ? 0 : 1 })} km`
      : `${v.toLocaleString('en')} m`,
  lmChip = (l) => `${l.n} (${lmKm(l.m)})`;
const LANDMARKS = [
  { n: 'the height of the Burj Khalifa', d: 'in Dubai, the world’s tallest building', m: 828 },
  { n: 'the depth of Lake Baikal', d: 'in Siberia, the world’s deepest lake', m: 1642 },
  { n: 'the length of the Golden Gate Bridge', d: 'in San Francisco, end to end', m: 2737 },
  { n: 'the height of Mount Everest', d: 'the world’s highest mountain', m: 8849 },
  { n: 'the depth of the Challenger Deep', d: 'the deepest known point of any ocean', m: 10935 },
  {
    n: 'one lap of the Nürburgring Nordschleife',
    d: 'the “Green Hell” race track in Germany',
    m: 20832,
  },
  { n: 'a marathon', d: 'the Olympic running race', m: 42195 },
  { n: 'the edge of space', d: 'the Kármán line, 100 km up', m: 100000 },
  { n: 'the length of the Berlin Wall', d: 'all the way round West Berlin', m: 155000 },
  { n: 'the length of the Paris Métro', d: 'every line laid end to end', m: 245600 },
  { n: 'the length of the Thames', d: 'the longest river entirely in England', m: 346000 },
  {
    n: 'the altitude of the ISS’s orbit',
    d: 'the International Space Station, about 400 km up',
    m: 400000,
  },
  {
    n: 'the length of the Wall in Game of Thrones',
    d: '300 miles of ice, per the books',
    m: 483000,
  },
  { n: 'the length of the English Channel', d: 'from end to end', m: 560000 },
  { n: 'the length of Lake Baikal', d: 'end to end', m: 636000 },
  { n: 'the length of the Po', d: 'Italy’s longest river', m: 652000 },
  { n: 'the length of the Seine', d: 'the river through Paris', m: 777000 },
  { n: 'the Proclaimers’ 500 miles', d: '“I would walk 500 miles”', m: 805000 },
  { n: 'the length of the Oder', d: '187 km of it form the Polish–German border', m: 840000 },
  { n: 'the length of the Meuse', d: 'from France through Belgium to the Netherlands', m: 925000 },
  { n: 'the length of the Loire', d: 'France’s longest river', m: 1006000 },
  { n: 'the length of the Vistula', d: 'Poland’s longest river', m: 1047000 },
  { n: 'the distance from Warsaw to Brussels', d: 'as the crow flies', m: 1160000 },
  { n: 'the length of the Rhine', d: 'from the Swiss Alps to the North Sea', m: 1232000 },
  { n: 'the length of the Trans-Alaska Pipeline', d: 'the oil pipeline across Alaska', m: 1288000 },
  { n: 'the length of the Fraser', d: 'the longest river within British Columbia', m: 1375000 },
  { n: 'the length of the Oka', d: 'the Volga’s largest right-bank tributary', m: 1500000 },
  { n: 'the Proclaimers’ 500 more', d: '“…and I would walk 500 more”', m: 1609000 },
  { n: 'the length of the Limpopo', d: 'Kipling’s “great grey-green, greasy” river', m: 1750000 },
  {
    n: 'the length of the Don',
    d: 'the Russian river that flows into the Sea of Azov',
    m: 1870000,
  },
  { n: 'the length of the Columbia', d: 'from the Canadian Rockies to the Pacific', m: 2000000 },
  { n: 'the length of the Orinoco', d: 'one of South America’s longest rivers', m: 2140000 },
  { n: 'the length of the Dnieper', d: 'the river through Kyiv', m: 2201000 },
  {
    n: 'the length of the Great Barrier Reef',
    d: 'the world’s largest coral reef system',
    m: 2300000,
  },
  { n: 'the length of the Amu Darya', d: 'the river that once fed the Aral Sea', m: 2400000 },
  { n: 'the whole 1903 Tour de France', d: 'the very first Tour', m: 2428000 },
  { n: 'the length of the Zambezi', d: 'the river of Victoria Falls', m: 2574000 },
  { n: 'the length of the Paraguay River', d: 'the river of Asunción', m: 2621000 },
  { n: 'the distance from Warsaw to Lisbon', d: 'as the crow flies', m: 2759000 },
  { n: 'the length of the Danube', d: 'Europe’s second-longest river', m: 2850000 },
  { n: 'Mark Watney’s drive in The Martian', d: 'across Mars to Schiaparelli crater', m: 3235000 },
  { n: 'the length of the Mediterranean', d: 'from Gibraltar to the coast of Turkey', m: 4000000 },
  { n: 'the distance to the centre of the Earth', d: '', m: 6371000 },
  { n: 'the diameter of the Earth', d: 'straight through the planet', m: 12742000 },
  { n: 'the length of the Great Wall of China', d: 'all its branches', m: 21196000 },
  { n: 'the edge of a Minecraft world', d: 'counting a block as a metre', m: 29999984 },
  { n: 'the length of the Equator', d: 'all the way round the Earth', m: 40075000 },
  { n: 'Captain Nemo’s voyage', d: 'in 20,000 Leagues Under the Seas', m: 80000000 },
  { n: 'the distance to the Moon', d: '', m: 384400000 },
];
function seededShuffle(a, seed) {
  a = [...a];
  let s = seed >>> 0 || 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) >>> 0;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function todayNum() {
  try {
    const s = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/New_York',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
    const ms = Date.parse(s + 'T00:00:00Z');
    return Number.isFinite(ms) ? BASE_DAY + Math.round((ms - BASE_DATE) / 864e5) : null;
  } catch (_) {
    return null;
  }
}
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
let calYM = null;
function ymOf(n) {
  const d = dateOf(n);
  return d.getUTCFullYear() * 12 + d.getUTCMonth();
}
function renderReminder(days) {
  const tn = todayNum(),
    el = $('reminder');
  if (
    DEMO ||
    tn == null ||
    !days.length ||
    days.some((d) => d.day === tn) ||
    days.at(-1).day > tn
  ) {
    el.innerHTML = '';
    return;
  }
  el.innerHTML = `<div class="banner"><span>Today's dive <b>#${tn}</b> (${fmtDate(tn)}) isn't logged yet.</span><button class="o" id="goAdd" style="padding:4px 10px">Add it</button></div>`;
  $('goAdd').onclick = () => document.querySelector('#nav button[data-v=add]').click();
}
function renderCal(days) {
  const map = new Map(days.map((d) => [d.day, d]));
  const tn0 = todayNum(),
    first = ymOf(days[0].day),
    lastLogged = ymOf(days.at(-1).day),
    last = Math.max(lastLogged, tn0 != null ? ymOf(tn0) : lastLogged);
  if (calYM == null || calYM < first || calYM > last) calYM = lastLogged;
  const y = Math.floor(calYM / 12),
    m = calYM % 12;
  $('calTitle').textContent = `${MONTHS[m]} ${y}`;
  $('calPrev').disabled = calYM <= first;
  $('calNext').disabled = calYM >= last;
  const start = Date.UTC(y, m, 1),
    dim = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(),
    lead = new Date(start).getUTCDay();
  const tn = todayNum();
  let h =
    ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
      .map((w) => `<div class="h">${w}</div>`)
      .join('') + '<div class="c blank"></div>'.repeat(lead);
  for (let i = 1; i <= dim; i++) {
    const n = BASE_DAY + Math.round((Date.UTC(y, m, i) - BASE_DATE) / 864e5),
      d = map.get(n);
    if (d) {
      const b = bearing(d.total);
      h += `<div class="c has" tabindex="0" role="button" data-open="${n}" aria-label="Day #${n}, ${d.total} points" style="border-color:${TC[b.t]};background:${TC[b.t]}1f" title="Day #${n} · ${d.total} · ${b.n}"><div>${i} <span class="muted dn" data-dn="${n}">#${n}</span></div><b style="color:var(--t${b.t})">${d.total}</b></div>`;
    } else
      h += `<div class="c off"><div>${i}${n >= 1 ? ` <span class="muted dn" data-dn="${n}">#${n}</span>` : ''}</div></div>`;
  }
  $('calGrid').innerHTML =
    `<div class="cal">${h}</div><p class="muted" style="margin:8px 0 0;font-size:calc(12px*var(--fs,1))">${BEAR.map((b) => `${tierDot(b.t)}${b.n} ${b.lo}${b.hi < 700 ? '–' + b.hi : '+'}`).join(' &nbsp; ')}</p>`;
}
// fade the right edge of a table that scrolls sideways, until it's scrolled to the end
function tableHints() {
  document.querySelectorAll('.tscroll').forEach((el) => {
    const f = () =>
      el.classList.toggle('more', el.scrollWidth - el.clientWidth - el.scrollLeft > 4);
    if (!el.dataset.hint) {
      el.dataset.hint = '1';
      el.addEventListener('scroll', f, { passive: true });
    }
    f();
  });
}
addEventListener('resize', () => tableHints());
function renderDash() {
  const days = sorted();
  const full = days.filter((d) => d.rounds && d.rounds.length === 7);
  const R = allRounds(full);
  const tot = days.map((d) => d.total);
  const empty = !days.length;
  $('emptyMsg').classList.toggle('hidden', !empty);
  $('dashBody').classList.toggle('hidden', empty);
  if (empty) {
    Object.keys(charts).forEach((k) => {
      charts[k].destroy();
      delete charts[k];
    });
    return;
  }
  const N = days.length,
    F = full.length;
  renderReminder(days);
  renderBkReminder(days);
  renderMonth(days);
  const grid = css('--line'),
    sub = css('--sub'),
    acc = css('--acc'),
    acc2 = css('--acc2');
  const avgAll = mean(R.map((r) => r.p));
  const stat = (name, arr) => ({
    c: name,
    n: arr.length,
    avg: mean(arr.map((r) => r.p)),
    hi: arr.filter((r) => r.p >= 85).length,
    lo: arr.filter((r) => r.p <= 10).length,
    z: arr.filter((r) => r.p === 0).length,
  });
  const kill = (id) => {
    if (charts[id]) {
      charts[id].destroy();
      delete charts[id];
    }
  };

  // KPIs
  const best = Math.max(...tot),
    bestDays = days.filter((d) => d.total === best).map((d) => '#' + d.day);
  const pcts = days.filter((d) => d.pct != null).map((d) => d.pct),
    half = Math.floor(N / 2);
  const lk = (need, have) => ['–', `unlocks at ${need} days`];
  const dm = tot.reduce((a, x) => a + x, 0) * 10,
    dk =
      dm >= 1000
        ? `${(dm / 1000).toLocaleString('en', { maximumFractionDigits: dm >= 1e5 ? 0 : 1 })} km`
        : `${dm} m`;
  const k = [
    ['Days played', N, `${dk} dived`],
    ['Average', r0(mean(tot)), N >= 3 ? `median ${median(tot)}` : 'per day'],
    ['Best', best, bestDays.slice(-3).join(', ')],
    N >= GATE.avg7 + 1
      ? [
          'Last 7 days',
          r0(mean(tot.slice(-7))),
          deltaTxt(mean(tot.slice(-7)) - mean(tot)) + ' vs overall',
        ]
      : ['Last 7 days', ...lk(GATE.avg7 + 1, N)],
    N >= GATE.halves
      ? [
          'First half → second half',
          `${r0(mean(tot.slice(0, half)))} → ${r0(mean(tot.slice(half)))}`,
          'average per day',
        ]
      : ['First half → second half', ...lk(GATE.halves, N)],
    pcts.length >= GATE.pct
      ? ['Better than (avg)', r0(mean(pcts)) + '%', `of players, ${pcts.length} days with data`]
      : [
          'Better than (avg)',
          pcts.length ? pcts.at(-1) + '%' : '–',
          pcts.length ? 'latest day; average after 3 days' : 'shown on results pages',
        ],
  ];
  renderNextUnlock(N, F);
  $('kpis').innerHTML = k
    .map(
      ([l, v, s]) =>
        `<div class="card kpi"><div class="l">${esc(l)}</div><div class="v">${esc(v)}</div><div class="s">${esc(s)}</div></div>`,
    )
    .join('');

  const MINC = 4;
  // latest dive
  if (gate('gLatest', F, 1, 'The latest dive card')) {
    const d = full.at(-1),
      rs = d.rounds,
      idx = days.findIndex((x) => x.day === d.day),
      prevD = days[idx - 1];
    const others = days.filter((x) => x.day !== d.day).map((x) => x.total);
    const top = Math.max(...rs.map((r) => r.p)),
      stars = rs.filter((r) => r.p === top && top > 0);
    const chips = [];
    const sign = (x) =>
      `<b style="color:${x > 0 ? 'var(--good)' : x < 0 ? 'var(--bad)' : 'var(--ink)'}">${deltaTxt(x)}</b>`;
    if (prevD && prevD.day === d.day - 1)
      chips.push(
        d.total === prevD.total
          ? 'same as yesterday'
          : `${sign(d.total - prevD.total)} vs yesterday`,
      );
    if (others.length >= 2) chips.push(`${sign(d.total - mean(others))} vs your average`);
    if (others.length) {
      const rank = 1 + others.filter((x) => x > d.total).length,
        ties = others.some((x) => x === d.total);
      if (rank === 1)
        chips.push(`<span class="pill">${ties ? 'Ties your best' : 'New personal best'}</span>`);
      else if (rank <= 3) chips.push(`<span class="pill">Your ${ordinal(rank)} best dive</span>`);
      else if (N >= 5) chips.push(`${ordinal(rank)} best of ${N}`);
    }
    if (N >= 5) {
      // top 3 of the other records this dive made
      const top3chip = (vals, mine, first, tie, nth) => {
        if (!vals.length) return;
        const p = 1 + vals.filter((v) => v > mine).length;
        if (p > 3) return;
        chips.push(
          `<span class="pill">${p === 1 ? (vals.includes(mine) ? tie : first) : nth(ordinal(p))}</span>`,
        );
      };
      const dc = rs.filter((r) => r.p >= 85).length;
      if (dc > 0)
        top3chip(
          full.filter((x) => x.day !== d.day).map((x) => x.rounds.filter((r) => r.p >= 85).length),
          dc,
          'Most deep cuts in a dive yet',
          'Ties your most deep cuts in a dive',
          (o) => `${o} most deep cuts in a dive`,
        );
      if (d.pct != null)
        top3chip(
          days.filter((x) => x.day !== d.day && x.pct != null).map((x) => x.pct),
          d.pct,
          'Your best “better than” yet',
          'Ties your best “better than”',
          (o) => `Your ${o}-best “better than”`,
        );
    }
    const pcts2 = days.filter((x) => x.pct != null && x.day !== d.day).map((x) => x.pct);
    const pctTxt =
      d.pct != null
        ? ` · better than ${d.pct}%${pcts2.length >= 3 ? ` (usually ${r0(mean(pcts2))}%)` : ''}`
        : '';
    let catLine = '';
    const before = days.filter((x) => x.day < d.day).reduce((a, x) => a + x.total, 0) * 10,
      after = before + d.total * 10;
    const passed = LANDMARKS.filter((l) => l.m > before && l.m <= after);
    if (passed.length && d.day === days.at(-1).day)
      chips.push(
        `<span class="pill">Your total depth just passed ${esc(lmChip(passed.at(-1)))}</span>`,
      );
    if (F >= GATE.cat) {
      const ca = {};
      CATS.forEach((c) => {
        const a = R.filter((r) => r.cat === c && r.day !== d.day);
        if (a.length >= MINC) ca[c] = mean(a.map((r) => r.p));
      });
      const ds = rs
        .filter((r) => ca[r.cat] != null)
        .map((r) => ({ r, x: r.p - ca[r.cat] }))
        .sort((a, b) => b.x - a.x);
      const up = ds.length && ds[0].x >= 15 ? ds[0] : null,
        dn = ds.length && ds.at(-1).x <= -15 ? ds.at(-1) : null;
      const f = (o) => `${esc(o.r.cat)} (${deltaTxt(o.x)}, “${esc(o.r.a)}”)`;
      if (up && dn && up.r.cat === dn.r.cat)
        catLine = `<p class="muted" style="margin:6px 0 0">${esc(up.r.cat)} went both ways: “${esc(up.r.a)}” (${deltaTxt(up.x)} vs your usual) and “${esc(dn.r.a)}” (${deltaTxt(dn.x)}).</p>`;
      else if (up || dn)
        catLine = `<p class="muted" style="margin:6px 0 0">${up ? `Above your usual: ${f(up)}` : ''}${up && dn ? '. ' : ''}${dn ? `Below your usual: ${f(dn)}` : ''}.</p>`;
    }
    $('latest').innerHTML =
      `<p style="margin:0 0 6px"><b style="font-size:calc(26px*var(--fs,1))">${d.total}</b> <span style="font-weight:600;color:var(--t${bearing(d.total).t})">${bearing(d.total).n}</span> <span class="muted">· day #${d.day} · ${fmtDate(d.day)}${pctTxt}</span></p>
      ${chips.length ? `<p style="margin:0 0 8px;font-size:calc(14px*var(--fs,1))">${chips.join(' <span class="muted">·</span> ')}</p>` : ''}
      <p style="margin:0 0 6px">${[100, 85, 60, 30, 10, 0]
        .filter((tt) => rs.some((r) => r.p === tt))
        .map((tt) => `${tierDot(tt)}${rs.filter((r) => r.p === tt).length}× ${TIER[tt]}`)
        .join(' &nbsp;')}</p>
      ${stars.length ? `<p style="margin:0" class="muted">${stars.length > 2 ? `Best catches (${TIER[top]}): ${stars.map((r) => `<b style="color:var(--ink)">${esc(r.a)}</b>`).join(', ')}` : `Best catch: ${stars.map((r) => `<b style="color:var(--ink)">${esc(r.a)}</b> for “${esc(r.q)}”`).join('; ')}`}</p>` : ''}${catLine}`;
  }

  // catch chart
  const tiers = [0, 10, 30, 60, 85, 100];
  if (gate('gDist', F, GATE.dist, 'Your catch'))
    chart('cDist', {
      type: 'bar',
      data: {
        labels: tiers.map((t) =>
          t === 100 ? ['One in a', 'krillion', '100 pts'] : [TIER[t], t + ' pts'],
        ),
        datasets: [
          {
            data: tiers.map((t) => R.filter((r) => r.p === t).length),
            backgroundColor: tiers.map((t) => TC[t]),
            borderRadius: 4,
            maxBarThickness: 40,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', axis: 'x', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: (it) => `${TIER[tiers[it[0].dataIndex]]} (${tiers[it[0].dataIndex]} pts)`,
              label: (c) =>
                `${c.raw} answer${c.raw === 1 ? '' : 's'} · ${pctTxt((c.raw / R.length) * 100)} of all`,
            },
          },
        },
        scales: {
          x: {
            ticks: {
              color: sub,
              maxRotation: 0,
              autoSkip: false,
              callback: function (v, i) {
                return this.chart.width < 480 ? String(tiers[i]) : this.chart.data.labels[i];
              },
            },
            grid: { display: false },
          },
          y: { ticks: { color: sub, precision: 0 }, grid: { color: grid } },
        },
      },
    });
  else kill('cDist');

  renderTrend(days);

  renderRecap(days);
  renderMonthRecap(days);
  renderRecords(days, full);
  renderBadges(days);
  renderGoals(days);
  renderDepth(days);

  // categories
  const byCat = CATS.map((c) =>
    stat(
      c,
      R.filter((r) => r.cat === c),
    ),
  );
  if (gate('gRadar', F, GATE.radar, 'The skill web')) {
    const lastD = days.at(-1).day,
      rr30 = R.filter((r) => r.day > lastD - 30),
      by30 = CATS.map((c) =>
        stat(
          c,
          rr30.filter((r) => r.cat === c),
        ),
      );
    const show30 = F >= 10 && rr30.length < R.length && by30.filter((x) => x.n >= 3).length >= 3;
    const ds = [
      {
        label: 'All time',
        data: byCat.map((x) => (x.n >= MINC ? r0(x.avg) : null)),
        spanGaps: true,
        borderColor: acc,
        backgroundColor: acc + '26',
        borderWidth: 2,
        pointBackgroundColor: acc,
        pointRadius: 3,
        pointHitRadius: 12,
      },
    ];
    if (show30)
      ds.push({
        label: 'Last 30 days',
        data: by30.map((x) => (x.n >= 3 ? r0(x.avg) : null)),
        spanGaps: true,
        borderColor: acc2,
        backgroundColor: 'transparent',
        borderDash: [5, 4],
        borderWidth: 2,
        pointBackgroundColor: acc2,
        pointRadius: 3,
        pointHitRadius: 12,
      });
    const NARROW = ($('cRadar').parentNode.clientWidth || innerWidth) < 480,
      lab = (x) => [
        ...(NARROW && x.c.includes(' & ') ? x.c.replace(' & ', ' &\n').split('\n') : [x.c]),
        x.n >= MINC ? `${r0(x.avg)} avg` : 'too few yet',
      ];
    const TICKS = [10, 30, 60, 85, 100],
      top = Math.max(
        60,
        ...byCat.filter((x) => x.n >= MINC).map((x) => x.avg),
        ...(show30 ? by30.filter((x) => x.n >= 3).map((x) => x.avg) : []),
      );
    const rmax = TICKS.find((v) => v >= top) || 100;
    chart('cRadar', {
      type: 'radar',
      data: { labels: byCat.map(lab), datasets: ds },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'nearest', intersect: false },
        onClick: (e, els) => {
          if (els.length) openCat(CATS[els[0].index]);
        },
        onHover: (e, els) => {
          e.native &&
            e.native.target &&
            (e.native.target.style.cursor = els.length ? 'pointer' : 'default');
        },
        plugins: {
          legend: { display: show30, labels: { color: sub, boxWidth: 14 } },
          tooltip: {
            callbacks: {
              title: (it) => byCat[it[0].dataIndex].c,
              label: (c) => {
                const x = (c.datasetIndex ? by30 : byCat)[c.dataIndex];
                return `${c.dataset.label}: ${c.raw} avg · ${x.n} answers`;
              },
              footer: () => `${Tap} to open its page`,
            },
          },
        },
        scales: {
          r: {
            min: 0,
            max: rmax,
            afterBuildTicks: (s) => {
              s.ticks = TICKS.filter((v) => v <= rmax).map((v) => ({ value: v }));
            },
            ticks: {
              display: true,
              backdropColor: 'transparent',
              color: sub,
              font: { size: fsz(10) },
              callback: (v) => `${v} ${TIER[v] || ''}`,
            },
            grid: { color: grid },
            angleLines: { color: grid },
            pointLabels: { color: sub, font: { size: fsz(NARROW ? 11 : 12) } },
          },
        },
      },
    });
  } else kill('cRadar');
  if (gate('gCat', F, GATE.cat, 'The category table'))
    $('catTable').innerHTML =
      `<table><tr><th>Category</th><th class="n">Answers</th><th class="n">Avg</th><th class="n">85+</th><th class="n">10 or less</th><th class="n">Miss</th></tr>` +
      [...byCat]
        .sort((a, b) => (b.n >= MINC) - (a.n >= MINC) || b.avg - a.avg)
        .map((x) =>
          x.n >= MINC
            ? `<tr><td><button class="lnk" data-cat="${esc(x.c)}">${esc(x.c)}</button></td><td class="n">${x.n}</td><td class="n">${r0(x.avg)}</td><td class="n">${pc(x.hi, x.n)}</td><td class="n">${pc(x.lo, x.n)}</td><td class="n">${x.z}</td></tr>`
            : `<tr class="muted"><td>${x.n ? `<button class="lnk" data-cat="${esc(x.c)}">${esc(x.c)}</button>` : esc(x.c)}</td><td class="n">${x.n}</td><td class="n" colspan="4">needs ${MINC - x.n} more question${MINC - x.n > 1 ? 's' : ''}</td></tr>`,
        )
        .join('') +
      `</table>`;

  // question types
  const minSub = Math.max(5, Math.ceil(R.length * 0.03));
  const subStats = SUBS.map(([n], i) =>
    stat(
      n,
      R.filter((r) => subsOf(r.q)[i]),
    ),
  );
  if (gate('gSw', F, GATE.sw, 'Strong and weak question types')) {
    const pool = subStats.filter((x) => x.n >= minSub).sort((a, b) => b.avg - a.avg);
    const pl = R.filter((r) => r.pl),
      npl = R.filter((r) => !r.pl);
    const fmt = [
      [
        'Questions with an example (“like X”)',
        R.filter((r) => /\(like |like the |like an? /i.test(r.q)),
      ],
      ['Letter and word rules (starts with, ends in…)', R.filter((r) => LETTER.test(r.q))],
      [
        'Questions with a number threshold (1M people, 1,000+ votes…)',
        R.filter((r) => /\d/.test(r.q)),
      ],
    ]
      .map(([n, a]) => stat(n, a))
      .filter((x) => x.n >= 8);
    const li = (x) =>
      `<li><b>${esc(x.c)}</b>: ${r0(x.avg)} avg, ${pc(x.hi, x.n)} at 85+ <span class="muted">(${x.n} questions)</span></li>`;
    const k2 = Math.min(3, Math.floor(pool.length / 2));
    $('sw').innerHTML =
      (k2 >= 1
        ? `<div class="sw"><div><h3>Question types where you score</h3><ul class="tight">${pool.slice(0, k2).map(li).join('')}
        ${pl.length >= 8 && npl.length >= 8 ? `<li><b>When a Polish answer fits</b>: ${r0(mean(pl.map((r) => r.p)))} avg vs ${r0(mean(npl.map((r) => r.p)))} otherwise <span class="muted">(${pl.length} answers)</span></li>` : ''}</ul></div>
      <div><h3>Question types where you struggle to go deep</h3><ul class="tight">${pool.slice(-k2).reverse().map(li).join('')}</ul></div></div>`
        : `<p class="muted" style="margin:0">Not enough questions per topic yet; each topic needs at least ${minSub}.</p>`) +
      (fmt.length
        ? `<h3 style="font-size:calc(13px*var(--fs,1));color:var(--sub);font-weight:500;margin:14px 0 6px">By question format (overall average ${r0(avgAll)})</h3><ul class="tight">${fmt.map((x) => `<li>${esc(x.c)}: ${r0(x.avg)} avg <span class="muted">(${x.n} questions)</span></li>`).join('')}</ul>`
        : '');
  }
  if (gate('gSub', F, GATE.sub, 'The sub-topic table'))
    $('subTable').innerHTML =
      `<table><tr><th>Sub-topic</th><th class="n">Questions</th><th class="n">Avg</th><th class="n">85+</th><th class="n">10 or less</th></tr>` +
      subStats
        .filter((x) => x.n >= minSub)
        .sort((a, b) => b.avg - a.avg)
        .map(
          (x) =>
            `<tr><td>${esc(x.c)}</td><td class="n">${x.n}</td><td class="n">${r0(x.avg)}</td><td class="n">${pc(x.hi, x.n)}</td><td class="n">${pc(x.lo, x.n)}</td></tr>`,
        )
        .join('') +
      `</table><p class="muted" style="margin:8px 0 0">Topics with fewer than ${minSub} questions are hidden. A question can count in more than one sub-topic.</p>`;

  // questions that got away
  const missed = R.filter((r) => r.un);
  if (gate('gAway', F, 1, 'This list')) {
    const blank = missed.filter((r) => r.a === '—' || r.a === '-' || !r.a.trim()).reverse(),
      typed = missed.filter((r) => !(r.a === '—' || r.a === '-' || !r.a.trim())).reverse();
    const awayCats = CATS.map((c) => [
      c,
      missed.filter((r) => r.cat === c).length,
      R.filter((r) => r.cat === c).length,
    ])
      .filter((x) => x[1])
      .sort((a, b) => b[1] / b[2] - a[1] / a[2]);
    $('away').innerHTML = !missed.length
      ? `<p class="muted" style="margin:0">No misses yet. Every question so far got some points.</p>`
      : `<p class="muted" style="margin-top:0">${missed.length} of ${R.length} questions (${pc(missed.length, R.length)}), including times the 25-second window ran out mid-answer.</p>
      ${
        F >= GATE.sw
          ? `<p style="margin:0 0 6px">Most often in: ${awayCats
              .slice(0, 4)
              .map(([c, a, n]) => `${esc(c)} ${a}/${n}`)
              .join(', ')}</p>`
          : ''
      }
      ${blank.length ? '' : '<!--'}<details open><summary><b>Nothing typed (${blank.length})</b></summary><ul class="tight" style="margin:6px 0">${blank.map((r) => `<li>${esc(r.q)} <span class="muted">· #${r.day} · ${esc(r.cat)}</span></li>`).join('')}</ul></details>${blank.length ? '' : '-->'}
      ${typed.length ? '' : '<!--'}<details${missed.length <= 6 ? ' open' : ''}><summary><b>Typed but not accepted (${typed.length})</b></summary><ul class="tight" style="margin:6px 0">${typed.map((r) => `<li>${esc(r.q)} <span class="muted">· typed “${esc(r.a)}” · #${r.day}</span></li>`).join('')}</ul></details>${typed.length ? '' : '-->'}`;
  }

  // weekday
  const wd = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  if (gate('gWeek', N, GATE.week, 'The weekday chart')) {
    const wv = wd.map((_, i) => {
      const a = days.filter((d) => (dateOf(d.day).getUTCDay() + 6) % 7 === i).map((d) => d.total);
      return { v: r0(mean(a)), n: a.length };
    });
    chart('cWeek', {
      type: 'bar',
      data: {
        labels: wd.map((w, i) => `${w} (${wv[i].n})`),
        datasets: [
          { data: wv.map((x) => x.v), backgroundColor: acc, borderRadius: 4, maxBarThickness: 32 },
        ],
      },
      options: barOpts(sub, grid, 'avg score'),
    });
  } else kill('cWeek');

  // fun stats: a pool, each with its own requirement; a rotating subset is shown
  const fun = [],
    locked = [];
  // each stat: id, group (sets mix groups), unlock check, days needed, text builder, fresh (about the latest dive)
  const add = (id, g, ok, need, fn, fresh) => {
    if (ok) {
      let t = '';
      try {
        t = fn();
      } catch (e) {
        t = '';
      }
      if (t) fun.push({ id, g, t, fresh: !!fresh });
    } else if (need && need > F) locked.push(need);
  };
  const upDown = (x, unit) => {
    x = r0(x);
    return x > 0 ? `${x}${unit} above` : x < 0 ? `${-x}${unit} below` : 'level with';
  };
  const mKey = (n) => {
    const d = dateOf(n);
    return d.getUTCFullYear() * 12 + d.getUTCMonth();
  };
  const mName = (n) => dateOf(n).toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' });
  const last = days.at(-1),
    TODAY = Math.max(todayNum() ?? last.day, last.day),
    curM = mKey(TODAY),
    mDays = days.filter((d) => mKey(d.day) === curM),
    mR = allRounds(mDays.filter((d) => d.rounds && d.rounds.length === 7));
  const sum = tot.reduce((a, b) => a + b, 0);
  const fk = (x) =>
    x >= 1000
      ? `${(x / 1000).toLocaleString('en', { maximumFractionDigits: x >= 1e5 ? 0 : 1 })} km`
      : `${r0(x)} m`;
  const lmText = (m) => {
    const ref = [...LANDMARKS].reverse().find((l) => m >= l.m) || LANDMARKS[0];
    const times = m / ref.m,
      tt = times >= 10 ? r0(times) : times.toLocaleString('en', { maximumFractionDigits: 1 });
    return m < ref.m
      ? `${pc(m, ref.m)} of ${lmName(ref)}`
      : times < 1.15
        ? `just past ${lmName(ref)}`
        : `${tt}× ${lmName(ref)}`;
  };
  const sd = (a) => {
    const m = mean(a);
    return Math.sqrt(mean(a.map((x) => (x - m) ** 2)));
  };
  const WD = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];

  // your journey
  add(
    'since',
    'journey',
    N >= 1,
    1,
    () =>
      `You've been diving since ${sDate(days[0].day)}: ${N} dive${N > 1 ? 's' : ''} logged, ${sum.toLocaleString('en')} points in total.`,
  );
  add(
    'milestone',
    'journey',
    N >= 10,
    10,
    () => {
      const ms = [10, 25, 50, 75, 100, 150, 200, 250, 300, 365, 400, 500, 750, 1000],
        m = ms.filter((x) => x <= N).at(-1),
        nx = ms.find((x) => x > N),
        d = days[m - 1];
      return `Your ${ordinal(m)} logged dive was on ${sDate(d.day)}, and you scored ${d.total} on it.${nx ? ` Dive number ${nx} is ${nx - N} away.` : ''}`;
    },
    N === 10 || N === 25 || N === 50 || N % 50 === 0,
  );
  add(
    'pb',
    'journey',
    N >= 3,
    3,
    () => {
      let mx = tot[0],
        c = 0,
        li = 0;
      for (let i = 1; i < N; i++)
        if (tot[i] > mx) {
          mx = tot[i];
          c++;
          li = i;
        }
      if (!c) return '';
      return `You've set a new personal best ${c} time${c > 1 ? 's' : ''}. The latest: <b>${tot[li]}</b> on ${sDate(days[li].day)}, ${tot[li] >= 700 ? 'a perfect 700' : `${700 - tot[li]} short of the 700 maximum`}.`;
    },
    (() => {
      let mx = -1,
        li = -1;
      tot.forEach((t, i) => {
        if (t > mx) {
          mx = t;
          li = i;
        }
      });
      return li === N - 1 && N > 1;
    })(),
  );
  add('typical', 'journey', F >= 3, 3, () => {
    const a = avgAll,
      T = [0, 10, 30, 60, 85, 100];
    if (T.includes(r0(a)))
      return `Your average answer is worth exactly ${r0(a)} points: a ${TIER[r0(a)]}.`;
    const lo = [...T].reverse().find((t) => t <= a),
      hi = T.find((t) => t > a);
    return `Your average answer is worth ${r0(a)} points, between ${TIER[lo]} (${lo}) and ${TIER[hi]} (${hi}).`;
  });
  add('bestworst', 'journey', N >= 2, 2, () => {
    const worst = Math.min(...tot),
      worstDays = days.filter((d) => d.total === worst).map((d) => '#' + d.day);
    return best > worst
      ? `Best day: <b>${best}</b> (${sDates(bestDays.slice(-4))}). Worst day: <b>${worst}</b> (${sDates(worstDays.slice(-4))}).`
      : '';
  });
  add(
    'bearing',
    'journey',
    N >= 7,
    7,
    () =>
      `Your days by bearing: ${[...BEAR]
        .reverse()
        .map((b) => [tot.filter((x) => x >= b.lo && x <= b.hi).length, b.n])
        .filter(([n]) => n > 0)
        .map(([n, b]) => `${n} ${b}`)
        .join(', ')}.`,
  );

  // form and streaks
  add(
    'form',
    'form',
    N >= 10,
    10,
    () => {
      const a = mean(tot.slice(-5)),
        u = mean(tot.slice(0, -5)),
        d = a - u;
      return Math.abs(d) < 5
        ? `Last 5 dives: ${r0(a)} average, right in line with your usual ${r0(u)}.`
        : `Last 5 dives: ${r0(a)} average, ${upDown(d, '')} your usual ${r0(u)}.`;
    },
    true,
  );
  add(
    'run251',
    'form',
    N >= 7,
    7,
    () => {
      const l = longest(tot, (x) => x >= 251);
      let c = 0;
      for (let i = N - 1; i >= 0 && tot[i] >= 251; i--) c++;
      if (c >= 2)
        return c >= l
          ? `You're on a ${c}-dive run of Rare-or-deeper scores (251+), your longest yet.`
          : `You're on a ${c}-dive run of Rare-or-deeper scores (251+). Your longest is ${l}.`;
      return l >= 2 ? `Longest run of Rare-or-deeper days (251+): ${l}.` : '';
    },
    (() => N >= 2 && tot[N - 1] >= 251 && tot[N - 2] >= 251)(),
  );
  add('stretch', 'streak', N >= 5, 5, () => {
    const bw = (w) => {
      let b = -1,
        bi = 0;
      for (let i = w - 1; i < N; i++) {
        const a = mean(tot.slice(i - w + 1, i + 1));
        if (a > b) {
          b = a;
          bi = i;
        }
      }
      return `<b>${r0(b)}</b> average (${sRange(days[bi - w + 1].day, days[bi].day)})`;
    };
    return `Best 3 dives in a row: ${bw(3)}.${N >= 10 ? ` Best 7 in a row: ${bw(7)}.` : ''}`;
  });
  add('beat', 'form', N >= 7, 7, () => {
    const m = mean(tot),
      c = tot.filter((x) => x > m).length;
    return c ? `You beat your own average (${r0(m)}) on ${pc(c, N)} of your dives.` : '';
  });
  add(
    'selfpct',
    'form',
    N >= 10,
    10,
    () => {
      const t = last.total,
        o = tot.slice(0, -1),
        b = o.filter((x) => x < t).length;
      return b === o.length
        ? `Your latest dive (<b>${t}</b>, ${sDate(last.day)}) is your best yet.`
        : `Your latest dive (<b>${t}</b>, ${sDate(last.day)}) beats ${pc(b, o.length)} of your other dives.`;
    },
    true,
  );
  add('repeat', 'streak', N >= 10, 10, () => {
    const c = {};
    tot.forEach((x) => (c[x] = (c[x] || 0) + 1));
    const s = Object.entries(c)
      .filter(([, n]) => n >= 3)
      .sort((a, b) => b[1] - a[1] || b[0] - a[0])[0];
    return s ? `You've scored exactly ${s[0]} ${s[1]} times.` : '';
  });
  add('clean', 'streak', F >= 5, 5, () => {
    const c = full.filter((d) => d.rounds.every((r) => r.p >= 60)).map((d) => '#' + d.day);
    return c.length
      ? `Clean sheets (every round 60+): <b>${c.length}</b>, latest ${sDates(c.slice(-3))}.`
      : '';
  });
  add('r60', 'streak', F >= 3, 3, () => {
    const l = longest(
      R.map((r) => r.p),
      (x) => x >= 60,
    );
    return l >= 2 ? `Longest run of rounds at 60+: ${l} in a row (across days).` : '';
  });
  add('nomiss', 'streak', F >= 3, 3, () => {
    const l = longest(
      R.map((r) => r.p),
      (x) => x > 0,
    );
    return l >= 2 ? `Longest run of rounds without a miss: ${l}.` : '';
  });
  const az = [];
  R.forEach((r, i) => {
    if (r.p === 0 && R[i + 1] && R[i + 1].rnd !== 1) az.push(R[i + 1].p);
  });
  add(
    'tilt',
    'streak',
    F >= 14 && az.length >= 8,
    14,
    () =>
      `Tilt check: the round right after a miss averages ${r0(mean(az))}, against ${r0(avgAll)} overall (${az.length} cases).`,
  );
  add('swing', 'streak', N >= 7, 7, () => {
    const sw = [];
    for (let i = 1; i < N; i++)
      if (days[i].day - days[i - 1].day === 1) sw.push(Math.abs(tot[i] - tot[i - 1]));
    return sw.length >= 5
      ? `Your score swings ${r0(mean(sw))} points from one day to the next on average; biggest jump ${Math.max(...sw)}.`
      : '';
  });
  add('climb', 'streak', N >= 7, 7, () => {
    let b = 0,
      c = 0;
    for (let i = 1; i < N; i++) {
      c = tot[i] > tot[i - 1] ? c + 1 : 0;
      b = Math.max(b, c);
    }
    return b >= 2 ? `Longest climb: ${b} days in a row each beating the one before.` : '';
  });
  add('bounce', 'streak', N >= 14, 14, () => {
    const bad = mean(tot) - 60,
      nx = [];
    for (let i = 0; i < N - 1; i++)
      if (tot[i] < bad && days[i + 1].day === days[i].day + 1) nx.push(tot[i + 1]);
    return nx.length >= 4
      ? `Bounce-back: after one of your weaker days (under ${r0(bad)}), the next day averages ${r0(mean(nx))} (${nx.length} times).`
      : '';
  });
  // since you last checked: compares with what the app saw before your latest dives (kept in this browser)
  add(
    'lastcheck',
    'form',
    N >= 5,
    5,
    () => {
      const SK = KEY + '-snap',
        today = todayNum();
      let st = {};
      try {
        st = JSON.parse(localStorage.getItem(SK)) || {};
      } catch (e) {}
      const cats = {};
      CATS.forEach((c) => {
        const a = R.filter((r) => r.cat === c);
        if (a.length >= 5) cats[c] = mean(a.map((r) => r.p));
      });
      const now = { s: today, n: N, avg: mean(tot), cats };
      if (!st.cur) st.cur = now;
      else if (st.cur.n !== N) {
        if (st.cur.s !== today || !st.prev) st.prev = st.cur;
        st.cur = now;
      }
      try {
        localStorage.setItem(SK, JSON.stringify(st));
      } catch (e) {}
      const p = st.prev;
      if (!p || p.n >= N || !Number.isFinite(p.avg)) return '';
      const d = now.avg - p.avg;
      let s = `Since you last checked (${fmtDate(p.s)}): your average is ${Math.abs(d) < 0.5 ? `unchanged at ${r0(now.avg)}` : `${d > 0 ? 'up' : 'down'} ${r0(Math.abs(d))} to ${r0(now.avg)}`}.`;
      const ch = Object.keys(cats)
        .filter((c) => p.cats && p.cats[c] != null)
        .map((c) => ({ c, d: cats[c] - p.cats[c] }))
        .sort((a, b) => b.d - a.d);
      if (ch.length && r0(ch[0].d) >= 1)
        s += ` Biggest gain: ${esc(ch[0].c)} (${deltaTxt(ch[0].d)} per answer).`;
      if (ch.length > 1 && r0(ch.at(-1).d) <= -1)
        s += ` Biggest drop: ${esc(ch.at(-1).c)} (${deltaTxt(ch.at(-1).d)}).`;
      return s;
    },
    true,
  );

  // calendar
  const wdOf = (d) => dateOf(d.day).getUTCDay();
  add('weekend', 'cal', N >= 10, 10, () => {
    const we = days.filter((d) => [0, 6].includes(wdOf(d))).map((d) => d.total),
      wk = days.filter((d) => ![0, 6].includes(wdOf(d))).map((d) => d.total);
    return we.length >= 3 && wk.length >= 3
      ? `Weekends average ${r0(mean(we))}, weekdays ${r0(mean(wk))}.`
      : '';
  });
  add('weekday', 'cal', N >= 14, 14, () => {
    const v = [0, 1, 2, 3, 4, 5, 6]
      .map((i) => {
        const a = days.filter((d) => wdOf(d) === i).map((d) => d.total);
        return { i, n: a.length, v: mean(a) };
      })
      .filter((x) => x.n >= 2)
      .sort((a, b) => b.v - a.v);
    return v.length >= 4 && r0(v[0].v) > r0(v.at(-1).v)
      ? `${WD[v[0].i]} are your best day (${r0(v[0].v)} average), ${WD[v.at(-1).i]} your toughest (${r0(v.at(-1).v)}).`
      : '';
  });
  add('month', 'cal', N >= 10, 10, () => {
    const g = {};
    days.forEach((d) => (g[mKey(d.day)] = g[mKey(d.day)] || []).push(d));
    const ms = Object.entries(g)
      .filter(([, a]) => a.length >= 5)
      .map(([k, a]) => ({ k: +k, n: mName(a[0].day), v: mean(a.map((d) => d.total)) }));
    if (ms.length < 2) return '';
    const s = [...ms].sort((a, b) => b.v - a.v),
      b = s[0],
      w = s.at(-1),
      c = ms.find((m) => m.k === curM);
    if (c && c === b)
      return `${c.n} is your best month yet: ${r0(c.v)} average (next best: ${s[1].n}, ${r0(s[1].v)}).`;
    if (c && c === w)
      return `${c.n} is your toughest month so far: ${r0(c.v)} average. Your best is ${b.n} (${r0(b.v)}).`;
    return `Your best month so far: ${b.n}, ${r0(b.v)} average${c ? `. This month: ${r0(c.v)}` : ''}.`;
  });
  add(
    'thisweek',
    'cal',
    N >= 3,
    3,
    () => {
      const ws = TODAY - ((dateOf(TODAY).getUTCDay() + 6) % 7);
      const a = days.filter((d) => d.day >= ws).map((d) => d.total),
        b = days.filter((d) => d.day >= ws - 7 && d.day < ws).map((d) => d.total);
      if (!a.length || b.length < 2) return '';
      const d = mean(a) - mean(b);
      return `This week so far: ${r0(mean(a))} average, ${Math.abs(d) < 1 ? 'level with' : upDown(d, '')} last week (${r0(mean(b))}).`;
    },
    true,
  );
  add(
    'monthago',
    'cal',
    N >= 10,
    10,
    () => {
      const dt = dateOf(last.day),
        pv = Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth() - 1, dt.getUTCDate()),
        n = last.day - Math.round((dt - pv) / 864e5),
        o = days.find((d) => d.day === n);
      if (!o) return '';
      const d = last.total - o.total;
      return `A month ago, on ${sDate(o.day)}, you scored ${o.total}. Latest: ${last.total} (${d === 0 ? 'the same' : d > 0 ? `${d} higher` : `${-d} lower`}).`;
    },
    true,
  );

  // tiers
  add(
    'catch',
    'tier',
    F >= 1,
    1,
    () =>
      `Your catch so far: ${[100, 85, 60, 30, 10, 0]
        .filter((t) => R.some((r) => r.p === t))
        .map((t) => `${R.filter((r) => r.p === t).length}× ${TIER[t]}`)
        .join(', ')}.`,
  );
  add('deepday', 'tier', F >= 2, 2, () => {
    const t = full
      .map((d) => ({ d, c: d.rounds.filter((r) => r.p >= 85).length }))
      .sort((a, b) => b.c - a.c)[0];
    return t.c ? `Most deep cuts or better in one day: <b>${t.c}</b>, on ${sDate(t.d.day)}.` : '';
  });
  add('no10', 'tier', F >= 5, 5, () => {
    const c = full.filter((d) => d.rounds.every((r) => r.p > 10)).length;
    return c ? `Days with no round at 10 or below: ${c} of ${F}.` : '';
  });
  add('common', 'tier', F >= 3, 3, () => {
    const c = {};
    R.forEach((r) => (c[r.p] = (c[r.p] || 0) + 1));
    const t = +Object.keys(c).sort((a, b) => c[b] - c[a])[0];
    return `Your most common catch: ${TIER[t]} (${t} pts), ${pc(c[t], R.length)} of your answers.`;
  });
  add('krillion', 'tier', F >= 1, 1, () => {
    const h = R.filter((r) => r.p >= 100);
    if (!h.length) return '';
    if (h.length === 1)
      return `Your first one in a krillion: “${esc(h[0].a)}” on ${sDate(h[0].day)}.`;
    if (h.length <= 4)
      return `One in a krillion answers: ${h.map((r) => `${esc(r.a)} (${sDate(r.day)})`).join(', ')}.`;
    return `${h.length} one in a krillion answers so far. The first: “${esc(h[0].a)}” (${sDate(h[0].day)}); the latest: “${esc(h.at(-1).a)}” (${sDate(h.at(-1).day)}).`;
  });
  add('trend', 'tier', F >= 14, 14, () => {
    const g = {};
    R.forEach((r) => (g[mKey(r.day)] = g[mKey(r.day)] || []).push(r));
    let ks = Object.keys(g)
        .map(Number)
        .filter((k) => g[k].length >= 21)
        .sort((a, b) => a - b),
      A,
      B,
      la,
      lb;
    if (ks.length >= 2) {
      A = g[ks[0]];
      B = g[ks.at(-1)];
      la = 'in ' + mName(A[0].day);
      lb = 'in ' + mName(B[0].day);
    } else {
      const h = Math.floor(F / 2);
      A = allRounds(full.slice(0, h));
      B = allRounds(full.slice(h));
      la = `in your first ${h} days`;
      lb = `in the last ${F - h}`;
    }
    const ra = (x, t) => (x.filter((r) => r.p >= t).length / x.length) * 100,
      mv = (a, b) => (r0(b) > r0(a) ? 'went up' : r0(b) < r0(a) ? 'went down' : 'held');
    const a6 = ra(A, 60),
      b6 = ra(B, 60),
      a8 = ra(A, 85),
      b8 = ra(B, 85);
    return `Rare-or-better answers (60+) ${mv(a6, b6)}: ${r0(a6)}% ${la}, ${r0(b6)}% ${lb}. Deep cuts (85+) ${mv(a8, b8)}: ${r0(a8)}% to ${r0(b8)}%.`;
  });
  add('deepshare', 'tier', F >= 5, 5, () => {
    const c = full.filter((d) => d.rounds.some((r) => r.p >= 85)).length;
    return c ? `You landed at least one deep cut on ${c} of ${F} days (${pc(c, F)}).` : '';
  });
  add('deepfrom', 'tier', F >= 5, 5, () => {
    const d = R.filter((r) => r.p >= 85);
    if (d.length < 5) return '';
    const c = {};
    d.forEach((r) => (c[r.cat] = (c[r.cat] || 0) + 1));
    const s = Object.entries(c).sort((a, b) => b[1] - a[1]);
    if (s.length > 1 && s[0][1] === s[1][1]) return '';
    return `Your deep cuts come most often from ${esc(s[0][0])} (${s[0][1]} of ${d.length}).`;
  });

  // categories
  add('catmonth', 'cat', mR.length >= 21, null, () => {
    const by = CATS.map((c) =>
      stat(
        c,
        mR.filter((r) => r.cat === c),
      ),
    )
      .filter((x) => x.n >= 3)
      .sort((a, b) => b.avg - a.avg);
    if (by.length < 2 || r0(by[0].avg) === r0(by.at(-1).avg)) return '';
    return `${mName(TODAY)}'s best category so far: ${esc(by[0].c)} (${r0(by[0].avg)} avg). Toughest: ${esc(by.at(-1).c)} (${r0(by.at(-1).avg)}).`;
  });
  add('steady', 'cat', F >= 10, 10, () => {
    const by = CATS.map((c) => {
      const a = R.filter((r) => r.cat === c).map((r) => r.p);
      return { c, n: a.length, s: sd(a), avg: mean(a), lo: Math.min(...a), hi: Math.max(...a) };
    })
      .filter((x) => x.n >= 8)
      .sort((a, b) => a.s - b.s);
    if (by.length < 2) return '';
    const a = by[0],
      b = by.at(-1);
    return `Steadiest category: ${esc(a.c)}, where answers stay closest to the ${r0(a.avg)} average. Boom or bust: ${esc(b.c)}, anywhere from ${b.lo} to ${b.hi}.`;
  });
  add('asks', 'cat', F >= 5, 5, () => {
    const s = CATS.map((c) => [c, R.filter((r) => r.cat === c).length])
      .filter((x) => x[1])
      .sort((a, b) => b[1] - a[1]);
    return s.length >= 2 && s[0][1] > s.at(-1)[1]
      ? `Krillion has asked you ${s[0][1]} ${esc(s[0][0])} questions so far, the most of any category. Fewest: ${esc(s.at(-1)[0])} (${s.at(-1)[1]}).`
      : '';
  });
  add('no100', 'cat', F >= 10, 10, () => {
    const c = CATS.map((c) => {
      const a = R.filter((r) => r.cat === c);
      return { c, n: a.length, mx: a.length ? Math.max(...a.map((r) => r.p)) : 0 };
    }).filter((x) => x.n >= 8 && x.mx < 100 && x.mx > 0);
    if (!c.length) return '';
    const x = seededShuffle(c, P3)[0];
    return `No one in a krillion in ${esc(x.c)} yet. Your best there is ${x.mx} (${TIER[x.mx]}).`;
  });
  add('improved', 'cat', F >= 20, 20, () => {
    const h = Math.floor(F / 2),
      a = allRounds(full.slice(0, h)),
      b = allRounds(full.slice(h));
    const ch = CATS.map((c) => {
      const x = a.filter((r) => r.cat === c),
        y = b.filter((r) => r.cat === c);
      return {
        c,
        ok: x.length >= 6 && y.length >= 6,
        d: mean(y.map((r) => r.p)) - mean(x.map((r) => r.p)),
      };
    })
      .filter((x) => x.ok)
      .sort((p, q) => q.d - p.d);
    if (ch.length < 2) return '';
    const up = r0(ch[0].d) > 0 ? ch[0] : null,
      dn = r0(ch.at(-1).d) < 0 ? ch.at(-1) : null;
    if (up)
      return `Most improved category: ${esc(up.c)} (${deltaTxt(up.d)} pts per answer, first half to second)${dn ? `. Biggest drop: ${esc(dn.c)} (${deltaTxt(dn.d)})` : ''}.`;
    return dn
      ? `Biggest drop from your first half to your second: ${esc(dn.c)} (${deltaTxt(dn.d)} pts per answer).`
      : '';
  });
  add('nevermiss', 'cat', F >= 10, 10, () => {
    const ok = CATS.map((c) =>
      stat(
        c,
        R.filter((r) => r.cat === c),
      ),
    )
      .filter((x) => x.n >= 8 && x.z === 0)
      .sort((a, b) => b.n - a.n);
    return ok.length
      ? `Never missed: ${ok.map((x) => `${esc(x.c)} (${x.n} questions)`).join(', ')}. Every one got at least 10.`
      : '';
  });

  // questions and answers
  add('rematch', 'q', F >= 3, 3, () => {
    const g = Object.create(null);
    R.forEach((r) => {
      const k = r.q.trim().toLowerCase();
      (g[k] = g[k] || []).push(r);
    });
    const a = Object.values(g).filter((x) => x.length > 1);
    if (!a.length) return '';
    const x = seededShuffle(a, P3)[0],
      f = x[0].p,
      l = x.at(-1).p;
    return `Rematch: you've had “${esc(x[0].q)}” ${x.length} times. ${f} the first time, ${l} the latest${l > f ? ', an upgrade' : l < f ? ', a step down' : ''}.`;
  });
  add('fmtmonth', 'q', mR.length >= 21, null, () => {
    const fm = [
      ['questions with an example (“like X”)', (r) => /\(like |like the |like an? /i.test(r.q)],
      ['letter and word rules', (r) => LETTER.test(r.q)],
      ['questions with a number threshold', (r) => /\d/.test(r.q)],
    ]
      .map(([n, f]) => ({ n, a: mR.filter(f) }))
      .filter((x) => x.a.length >= 4)
      .map((x) => ({ n: x.n, v: mean(x.a.map((r) => r.p)) }))
      .sort((a, b) => b.v - a.v);
    return fm.length >= 2 && r0(fm[0].v) > r0(fm.at(-1).v)
      ? `This month you score best on ${fm[0].n} (${r0(fm[0].v)} avg) and lowest on ${fm.at(-1).n} (${r0(fm.at(-1).v)}).`
      : '';
  });
  add('reused', 'ans', F >= 3, 3, () => {
    const rep = Object.create(null);
    R.filter((r) => !r.un).forEach((r) => {
      const k3 = r.a.trim().toLowerCase();
      (rep[k3] = rep[k3] || []).push(r);
    });
    const a = Object.values(rep)
      .filter((x) => x.length > 1)
      .sort((x, y) => y.length - x.length);
    if (!a.length) return '';
    const pick =
      a.length > 4
        ? seededShuffle(a, P3)
            .slice(0, 4)
            .sort((x, y) => y.length - x.length)
        : a;
    return `Answers you've reused: ${a.length} different ones. For example ${pick.map((x) => `${esc(x[0].a)} ×${x.length} (${x.map((r) => r.p).join('/')})`).join(', ')}. <button class="lnk" data-go="reused">See all</button>`;
  });
  add('archive', 'ans', F >= 5, 5, () => {
    const d = R.filter((r) => r.p >= 85);
    if (d.length < 3) return '';
    const g = seededShuffle(d, P3)[0];
    return `From your archive: “${esc(g.a)}” for “${esc(g.q)}”, ${g.p} points on ${sDate(g.day)}. One of your ${d.length} deep cuts so far.`;
  });
  add('letters', 'ans', F >= 10, 10, () => {
    const c = {};
    R.filter((r) => !r.un).forEach((r) => {
      const l = r.a.trim()[0];
      if (l && /\p{L}/u.test(l)) {
        const k = l.toUpperCase();
        c[k] = (c[k] || 0) + 1;
      }
    });
    const s = Object.entries(c).sort((a, b) => b[1] - a[1]);
    return s.length >= 2
      ? `Your answers most often start with “${esc(s[0][0])}” (${s[0][1]} times), then “${esc(s[1][0])}”.`
      : '';
  });

  // Polish
  add(
    'plavg',
    'pl',
    R.filter((r) => r.pl).length >= 8 && R.filter((r) => !r.pl).length >= 8,
    null,
    () =>
      `Polish answers average ${r0(mean(R.filter((r) => r.pl).map((r) => r.p)))}, against ${r0(mean(R.filter((r) => !r.pl).map((r) => r.p)))} for the rest.`,
  );
  add(
    'pldeep',
    'pl',
    R.filter((r) => r.pl).length >= 5 && R.filter((r) => r.p >= 85).length >= 5,
    null,
    () => {
      const d = R.filter((r) => r.p >= 85),
        a = (R.filter((r) => r.pl).length / R.length) * 100,
        b = (d.filter((r) => r.pl).length / d.length) * 100;
      return `Polish answers are ${r0(a)}% of your answers ${r0(b) > r0(a) ? 'but' : 'and'} ${r0(b)}% of your deep cuts.`;
    },
  );

  // depth
  add('depth', 'depth', N >= 1, 1, () => {
    const m = sum * 10,
      per = mean(tot) * 10;
    if (!m) return '';
    const next = LANDMARKS.find((l) => l.m > m);
    let s = `Total depth of all your dives: ${fk(m)}, ${lmText(m)}.`;
    if (next && per > 0) {
      const d = Math.ceil((next.m - m) / per);
      s += ` Next landmark: ${lmChip(next)}, about ${d.toLocaleString('en')} more dive${d > 1 ? 's' : ''} at your average.`;
    }
    return s;
  });
  add('depthmonth', 'depth', mDays.length >= 3, null, () => {
    const m = mDays.reduce((a, d) => a + d.total, 0) * 10;
    return m ? `Your dives this month add up to ${fk(m)} of depth, ${lmText(m)}.` : '';
  });
  add('deepest', 'depth', N >= 3, 3, () =>
    best
      ? `Your deepest single dive (${sDate(bestDays.at(-1))}) went <b>${fk(best * 10)}</b>, ${lmText(best * 10)}.`
      : '',
  );

  // pick a set: new each day or after a new dive; prefer stats not seen lately, mix groups, favour latest-dive stats on dive day
  const SHOW = 6,
    seed = Math.floor(Date.now() / 864e5),
    SEEN = KEY + '-funseen',
    SETK = KEY + '-funset';
  const lsJ = (k, d) => {
      try {
        return JSON.parse(localStorage.getItem(k)) || d;
      } catch (e) {
        return d;
      }
    },
    lsW = (k, v) => {
      if (DEMO) return;
      try {
        localStorage.setItem(k, JSON.stringify(v));
      } catch (e) {}
    };
  const ids = fun.map((f) => f.id);
  let seen = lsJ(SEEN, []).filter((x) => x && ids.includes(x.id)),
    set = lsJ(SETK, null);
  const want = Math.min(SHOW, fun.length);
  const valid =
    !funNext &&
    set &&
    set.date === seed &&
    set.n === N &&
    Array.isArray(set.ids) &&
    set.ids.length === want &&
    set.ids.every((i) => ids.includes(i));
  if (!valid) {
    const prev = set && Array.isArray(set.ids) ? set.ids : [];
    seen = [
      ...seen.filter((x) => !prev.includes(x.id)),
      ...prev.filter((i) => ids.includes(i)).map((i) => ({ id: i, n: set.n })),
    ].slice(-Math.floor(fun.length / 2));
    const diveDay = last.day === todayNum(),
      sh = seededShuffle(fun, seed + (funNext ? Date.now() % 1e6 : 0));
    const rank = (f) => {
      const si = seen.findIndex((x) => x.id === f.id),
        s = seen[si];
      if (diveDay && f.fresh && !(s && s.n === N)) return 0;
      return si < 0 ? 1 : 2 + si / 1000;
    };
    let pool = sh
      .map((f, i) => ({ f, r: rank(f), i }))
      .sort((a, b) => a.r - b.r || a.i - b.i)
      .map((x) => x.f);
    if (funNext && fun.length - prev.length >= SHOW)
      pool = pool
        .filter((f) => !prev.includes(f.id))
        .concat(pool.filter((f) => prev.includes(f.id)));
    const out = [];
    for (const [lim, cap] of [
      [2, 1],
      [2, 2],
      [99, 1],
      [99, 2],
      [99, 99],
    ]) {
      const gc = {};
      out.forEach((f) => (gc[f.g] = (gc[f.g] || 0) + 1));
      for (const f of pool) {
        if (rank(f) >= lim) continue;
        if (out.length >= want) break;
        if (out.includes(f) || (gc[f.g] || 0) >= cap) continue;
        out.push(f);
        gc[f.g] = (gc[f.g] || 0) + 1;
      }
    }
    set = { date: seed, n: N, ids: out.map((f) => f.id) };
    lsW(SETK, set);
    lsW(SEEN, seen);
  }
  const setChanged = !valid;
  funNext = false;
  const shown = set.ids.map((i) => fun.find((f) => f.id === i));
  $('btnRotate').classList.toggle('hidden', fun.length <= SHOW);
  const nextNeed = locked.filter((n) => n > F).sort((a, b) => a - b)[0];
  const lockedCount = locked.length;
  $('curio').innerHTML =
    `<ul class="tight${setChanged ? ' swap' : ''}">${shown.map((x) => `<li>${x.t}</li>`).join('')}</ul>` +
    (lockedCount
      ? `<p class="muted" style="margin:10px 0 0">${lockedCount} more stat${lockedCount > 1 ? 's' : ''} to unlock${nextNeed ? `; the next one at ${nextNeed} days of answers` : ' as your history grows'}.</p>`
      : '') +
    (fun.length > SHOW
      ? `<p class="muted" style="margin:6px 0 0">${fun.length} stats in the pool. A new set comes each day and after each dive you add, starting with ones you haven't seen lately.</p>`
      : '');
  requestAnimationFrame(tableHints);
}
function barOpts(sub, grid, lab) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', axis: 'x', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (c) => `${c.raw} ${lab}` } },
    },
    scales: {
      x: { ticks: { color: sub }, grid: { display: false } },
      y: { beginAtZero: true, ticks: { color: sub }, grid: { color: grid } },
    },
  };
}
function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd'],
    v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
function median(a) {
  if (!a.length) return 0;
  const s = [...a].sort((x, y) => x - y),
    m = s.length >> 1;
  return s.length % 2 ? s[m] : r0((s[m - 1] + s[m]) / 2);
}
// small shares get decimals so they never show as 0%: 0.25%, 3%, 41%
function pctTxt(x) {
  if (!(x > 0)) return '0%';
  if (x >= 1) return r0(x) + '%';
  return (x >= 0.1 ? x.toFixed(1) : x.toPrecision(1)).replace(/\.?0+$/, '') + '%';
}
function pc(a, b) {
  return b ? pctTxt((a / b) * 100) : '–';
}
function deltaTxt(x) {
  x = r0(x);
  return (x >= 0 ? '+' : '') + x;
}
function bestOf(a) {
  return a.filter((x) => x.n >= 5).sort((x, y) => y.avg - x.avg)[0] || { c: '–', avg: 0 };
}
function worstOf(a) {
  return a.filter((x) => x.n >= 5).sort((x, y) => x.avg - y.avg)[0] || { c: '–', avg: 0 };
}
function longest(a, f) {
  let b = 0,
    c = 0;
  for (const x of a) {
    c = f(x) ? c + 1 : 0;
    b = Math.max(b, c);
  }
  return b;
}
function band(a, lo, hi) {
  return a.filter((x) => x >= lo && x <= hi).length;
}

/* ---------- add day ---------- */
let pending = [];
function roundRow(r, di, ri, prefix) {
  const cls = '';
  return `<tr><td class="n">${ri + 1}</td><td>${esc(r.q)}</td><td>${esc(r.a)}${r.un ? ' <span class="pill">no match</span>' : ''}${r.picks != null ? ` <span class="muted">· ${r.picks.toLocaleString('en')} picks</span>` : ''}</td><td class="n" style="color:var(--t${r.p},inherit);font-weight:600">${r.p}</td>
  <td><div class="catc">${r.chk ? `<button type="button" class="pill chkok" data-k="${prefix}" data-d="${di}" data-r="${ri}" title="Category is right: keep it">check · ✓ OK</button>` : ''}<select data-k="${prefix}" data-d="${di}" data-r="${ri}" data-f="cat">${CATS.map((c) => `<option${c === r.cat ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></div></td>
  <td><input type="checkbox" data-k="${prefix}" data-d="${di}" data-r="${ri}" data-f="pl"${r.pl ? ' checked' : ''} title="Polish answer">${r.plq ? `<button type="button" class="pill plq" data-k="${prefix}" data-d="${di}" data-r="${ri}" title="Looks Polish: ${tap} to tag it">Polish?</button>` : ''}</td></tr>`;
}
const roundCols =
  '<colgroup><col class="c1"><col class="c2"><col class="c3"><col class="c4"><col class="c5"><col class="c6"></colgroup>';
const roundHead =
  roundCols +
  `<tr><th class="n">#</th><th>Question</th><th>Answer</th><th class="n">Pts</th><th>Category</th><th>PL</th></tr>`;
$('btnParse').onclick = () => {
  showGains([]);
  pasteLen = $('paste').value.length;
  syncStore();
  const { days, problems } = parseText($('paste').value),
    found = {};
  problems.forEach((p) => {
    const m = p.match(/^Day #(\d+): found (\d) of 7/);
    if (m) found[m[1]] = +m[2];
  });
  const clash = clashes(days, (n) => found[n] ?? null),
    cutN = new Set(clash.filter((c) => c.why === 'cut').map((c) => c.day));
  for (let i = problems.length - 1; i >= 0; i--) {
    const m = problems[i].match(/^Day #(\d+): found/);
    if (m && cutN.has(+m[1])) problems.splice(i, 1);
  }
  pending = days;
  sampleMode = $('paste').value === SAMPLE_TXT;
  $('pasteHelp').innerHTML = '';
  if (!days.some((d) => d.rounds.length) && isBoard($('paste').value)) {
    const v = $('paste').value;
    pending = [];
    $('preview').innerHTML = '';
    alertMsg('parseMsg', 'That looks like the friends leaderboard, not your own results.', true);
    $('pasteHelp').innerHTML =
      '<button class="b" id="toFriends" style="margin-top:8px">Make a friends summary</button>';
    $('toFriends').onclick = () => {
      $('btnClear').click();
      openSummary(v);
    };
    return;
  }
  if (!days.length && problems.length) {
    alertMsg('parseMsg', problems.join('; ') + '.', true);
    $('preview').innerHTML = '';
    $('pasteHelp').innerHTML = pasteDiag($('paste').value);
    return;
  }
  if (!days.length) {
    const v = $('paste').value.trim();
    alertMsg(
      'parseMsg',
      isLink(v)
        ? 'That’s only a link, not the results text. On krillion.io, select the whole results text and share or copy that instead.'
        : 'No Krillion results found in the pasted text. Copy the whole results page, including the "KRILLION … Day #" header.',
      true,
    );
    $('preview').innerHTML = '';
    if (!isLink(v)) $('pasteHelp').innerHTML = pasteDiag($('paste').value);
    return;
  }
  const have = new Set(store.days.map((d) => d.day));
  const dup = days
    .filter((d) => have.has(d.day) && !clash.some((c) => c.day === d.day))
    .map((d) => '#' + d.day);
  let m = `Found ${days.length} day${days.length > 1 ? 's' : ''}.`;
  if (dup.length) m += ` Already saved (will be replaced): ${dup.join(', ')}.`;
  if (clash.length)
    m += ` ${clash.length === 1 ? 'One day clashes' : `${clash.length} days clash`} with what you’ve saved; compare them below.`;
  if (problems.length) m += ' Check: ' + problems.join('; ') + '.';
  const nchk = days.reduce((a, d) => a + d.rounds.filter((r) => r.chk).length, 0);
  if (nchk)
    m += ` ${nchk} question${nchk > 1 ? 's' : ''} matched no category keyword and got “Everyday & general”; they're marked “check” below.`;
  if (sampleMode) m = 'Found the practice dive. ' + m.replace(/^Found 1 day\.\s*/, '');
  alertMsg('parseMsg', m, problems.length + clash.length > 0);
  if (days.some((d) => !d.rounds.length)) $('pasteHelp').innerHTML = pasteDiag($('paste').value);
  if (tourStep === 'copy' || tourStep === 'paste') setTour('check');
  $('preview').innerHTML =
    `<div class="row savebar"><button class="b" id="btnSave">Save ${days.length} day${days.length > 1 ? 's' : ''}</button><button class="o" id="btnDiscard">Discard</button></div>${clashHtml(clash, 'this paste')}` +
    days
      .map(
        (
          d,
          di,
        ) => `<div style="margin-top:16px"><div class="row"><b>Day #${d.day}</b><span class="muted">${fmtDate(d.day)} · ${d.total} points${d.pct != null ? ` · better than ${d.pct}%` : ''}</span></div>
    <div class="tscroll">${d.rounds.length ? `<table class="pv" style="margin-top:6px">${roundHead}${d.rounds.map((r, ri) => roundRow(r, di, ri, 'p')).join('')}</table>` : '<p class="muted" style="margin:6px 0 0">Score only: the answers were incomplete.</p>'}</div></div>`,
      )
      .join('');
  const willSave = () => pending.filter((d) => pickOf(clash)(d.day) !== 'old');
  clashWire($('preview'), clash, () => {
    const n = willSave().length;
    $('btnSave').textContent = n ? `Save ${n} day${n > 1 ? 's' : ''}` : 'Keep what’s saved';
  });
  $('btnDiscard').onclick = () => $('btnClear').click();
  $('preview').scrollIntoView({ block: 'start', behavior: 'smooth' });
  $('btnSave').onclick = () => {
    if (sampleMode) {
      pending = [];
      $('preview').innerHTML = '';
      $('paste').value = '';
      pasteLen = 0;
      sampleMode = false;
      alertMsg(
        'parseMsg',
        'That was the practice dive, so it wasn’t saved. Your log is unchanged.',
        false,
      );
      if (tourStep) setTour('done', { sample: true });
      return;
    }
    const list = willSave(),
      n = list.length;
    if (!n) {
      $('btnClear').click();
      alertMsg('parseMsg', 'Nothing changed. The saved copy stays.', false);
      return;
    }
    const picked = pickOf(clash),
      first = !store.days.length,
      pre = badgeEval(sorted());
    commit(`Saved ${n} day${n > 1 ? 's' : ''}.`, () => {
      for (const d of list) {
        d.rounds.forEach((r) => delete r.plq);
        const old = store.days.find((x) => x.day === d.day);
        store.days = store.days.filter((x) => x.day !== d.day);
        store.days.push(mergeDay(old, d, picked(d.day)));
      }
    });
    if (IS_SITE) askPersist();
    alertMsg('parseMsg', `Saved ${n} day${n > 1 ? 's' : ''}.`, false);
    pending = [];
    $('preview').innerHTML = '';
    $('paste').value = '';
    prefillQuick();
    showGains(badgeGains(pre, badgeEval(sorted())));
    const svLast = Math.max(...list.map((d) => d.day)),
      svNewest = svLast >= Math.max(...store.days.map((d) => d.day));
    if (n === 1 && svNewest && !first && !tourStep && !DEMO) {
      $('savedNext').classList.add('hidden');
      setTimeout(() => {
        if (!$('v-add').classList.contains('hidden')) showView('dash');
      }, 350);
    } else {
      $('savedNext').classList.remove('hidden');
      replay($('savedNext'), 'savednext');
      $('goSavedDay').textContent = n > 1 ? `Open day #${svLast}` : 'Open the saved day';
      $('goSavedDay').onclick = () => openDay(svLast);
    }
    afterFirstSave(first);
  };
};
$('paste').addEventListener('paste', () =>
  setTimeout(() => {
    if ($('paste').value.trim()) $('btnParse').click();
  }, 0),
);
// keyboards like Gboard insert clipboard text without a paste event: read any big insert that looks like a results page
let pasteLen = 0;
$('paste').addEventListener('input', (e) => {
  const v = $('paste').value,
    grew = v.length - pasteLen;
  pasteLen = v.length;
  if (e.inputType === 'insertFromPaste') return;
  if (grew >= 40 && /KRILLION/i.test(v) && /(Day|Dive)\s*#\d+/i.test(v))
    setTimeout(() => $('btnParse').click(), 0);
});
$('btnClear').onclick = () => {
  showGains([]);
  $('paste').value = '';
  pasteLen = 0;
  $('preview').innerHTML = '';
  $('parseMsg').textContent = '';
  $('pasteHelp').innerHTML = '';
  pending = [];
  sampleMode = false;
};
document.addEventListener('change', (e) => {
  const t = e.target;
  if (!t.dataset || !t.dataset.k) return;
  if (t.dataset.k !== 'p') syncStore();
  const list = t.dataset.k === 'p' ? pending : null;
  const day = list ? list[+t.dataset.d] : store.days.find((d) => d.day === +t.dataset.d);
  if (!day) return;
  const r = day.rounds[+t.dataset.r];
  if (t.dataset.f === 'cat') {
    r.cat = t.value;
    clearChk(t, day, r);
  } else {
    r.pl = t.checked;
    delete r.plq;
    const q = t.parentNode.querySelector('.plq');
    if (q) q.remove();
  }
  if (!list) save();
});
function clearChk(el, day, r) {
  delete r.chk;
  const det = el.closest('details'),
    b = el.closest('td').querySelector('.chkok');
  if (b) b.remove();
  if (det && !day.rounds.some((x) => x.chk)) {
    const s = [...det.querySelectorAll('summary .pill')].find(
      (x) => x.textContent === 'category check',
    );
    if (s) s.remove();
  }
}
document.addEventListener('click', (e) => {
  const q = e.target.closest('.plq');
  if (!q) return;
  const day = pending[+q.dataset.d];
  if (!day) return;
  const r = day.rounds[+q.dataset.r];
  r.pl = true;
  delete r.plq;
  const cb = q.parentNode.querySelector('input[data-f="pl"]');
  if (cb) cb.checked = true;
  q.remove();
});
document.addEventListener('click', (e) => {
  const t = e.target.closest('.chkok');
  if (!t) return;
  if (t.dataset.k !== 'p') syncStore();
  const list = t.dataset.k === 'p' ? pending : null;
  const day = list ? list[+t.dataset.d] : store.days.find((d) => d.day === +t.dataset.d);
  if (!day) return;
  clearChk(t, day, day.rounds[+t.dataset.r]);
  if (!list) save();
});
function prefillQuick() {
  const d = sorted();
  const n = d.length ? d.at(-1).day + 1 : BASE_DAY;
  $('qDay').value = n;
  $('qDate').textContent = fmtDate(n);
}
$('qDay').oninput = () => {
  const n = +$('qDay').value;
  const ok = $('qDay').value !== '' && Number.isInteger(n) && n >= 1;
  $('qDate').textContent = ok ? fmtDate(n) : '';
  $('qDay').style.borderColor = ok || $('qDay').value === '' ? '' : 'var(--bad)';
};
$('qDay').onkeydown = (e) => {
  if (
    e.key === '-' ||
    e.key === 'e' ||
    e.key === 'E' ||
    e.key === '+' ||
    e.key === '.' ||
    e.key === ','
  )
    e.preventDefault();
};
$('btnQuick').onclick = () => {
  const n = Number($('qDay').value),
    s = Number($('qScore').value);
  if ($('qDay').value === '' || !Number.isInteger(n) || n < 1 || n > DAY_MAX) {
    alertMsg(
      'quickMsg',
      n > DAY_MAX ? 'That day number is too high.' : 'Enter a day number of 1 or higher.',
      true,
    );
    return;
  }
  if ($('qScore').value === '' || !Number.isInteger(s) || s < 0 || s > 700 || s % 5) {
    alertMsg('quickMsg', 'Enter a score between 0 and 700, in steps of 5.', true);
    return;
  }
  const ex = store.days.find((d) => d.day === n);
  if (ex && ex.rounds && ex.rounds.length) {
    alertMsg('quickMsg', `Day #${n} already has full answers saved; not overwritten.`, true);
    return;
  }
  const first = !store.days.length;
  commit(`Saved day #${n}.`, () => {
    store.days = store.days.filter((d) => d.day !== n);
    store.days.push({
      day: n,
      total: s,
      pct: null,
      rounds: [],
      ...(ex && ex.note ? { note: ex.note } : {}),
    });
  });
  alertMsg('quickMsg', `Saved day #${n}: ${s} points.`, false);
  $('qScore').value = '';
  prefillQuick();
  afterFirstSave(first);
};

/* ---------- history ---------- */
let histMode = 'list';
const HIST_STEP = 60;
let histMax = HIST_STEP;
const dayRows = (d) =>
  d.rounds && d.rounds.length
    ? `<div class="tscroll"><table class="pv" style="margin:8px 0">${roundHead}${d.rounds.map((r, ri) => roundRow(r, d.day, ri, 'h')).join('')}</table></div>`
    : '';
const noteHtml = (d) =>
  d.note ? `<div class="note" style="margin:8px 0">${esc(d.note)}</div>` : '';
const histBtns = (d) =>
  `<div class="row" style="margin:4px 0 8px"><button class="o" data-open="${d.day}">Open day view</button><button class="o danger" data-del="${d.day}">Delete day #${d.day}</button></div>`;
function renderHist() {
  if (histMode === 'cal') {
    const ds = sorted();
    if (ds.length) renderCal(ds);
    else {
      $('calTitle').textContent = '';
      $('calPrev').disabled = $('calNext').disabled = true;
      $('calGrid').innerHTML = '<p class="muted">No days logged yet. Add a day first.</p>';
    }
    return;
  }
  const q = $('search').value.trim().toLowerCase(),
    ft = $('fTier').value,
    fc = $('fCat').value,
    fp = $('fPl').checked,
    fk = $('fChk').checked;
  const filt = !!(q || ft !== '' || fc || fp || fk),
    onlyQ = !(ft !== '' || fc || fp || fk);
  const match = (r) =>
    (!q || (r.q + ' ' + r.a).toLowerCase().includes(q)) &&
    (ft === '' || r.p === +ft) &&
    (!fc || r.cat === fc) &&
    (!fp || r.pl) &&
    (!fk || r.chk);
  const noteHit = (d) => !!(q && onlyQ && d.note && d.note.toLowerCase().includes(q));
  const days = sorted()
    .reverse()
    .filter((d) => !filt || noteHit(d) || (d.rounds || []).some(match));
  const shown = days.slice(0, histMax);
  const nr = filt ? days.reduce((a, d) => a + (d.rounds || []).filter(match).length, 0) : 0,
    nn = filt ? days.filter(noteHit).length : 0;
  $('fCount').textContent = filt
    ? `${nr} answer${nr === 1 ? '' : 's'}${nn ? ` and ${nn} note${nn === 1 ? '' : 's'}` : ''} on ${days.length} day${days.length === 1 ? '' : 's'}`
    : '';
  // unfiltered: each day's table is built only when it is opened, so long histories stay quick
  $('histList').innerHTML = days.length
    ? shown
        .map(
          (
            d,
          ) => `<details data-day="${d.day}"${filt ? ' open' : ''}><summary><b style="min-width:60px">#${d.day}</b><span class="muted" style="min-width:110px">${fmtDate(d.day)}</span><b style="color:var(--t${bearing(d.total).t})">${d.total}</b>${d.pct != null ? `<span class="muted">better than ${d.pct}%</span>` : ''}${d.rounds && d.rounds.length ? '' : '<span class="pill">score only</span>'}${d.note ? '<span class="pill">note</span>' : ''}${(d.rounds || []).some((r) => r.chk) ? '<span class="pill">category check</span>' : ''}</summary>
    ${filt ? `${noteHtml(d)}${(d.rounds || []).some(match) ? `<div class="tscroll"><table class="pv" style="margin:8px 0">${roundHead}${d.rounds.map((r, ri) => (match(r) ? roundRow(r, d.day, ri, 'h') : '')).join('')}</table></div>` : ''}${histBtns(d)}` : ''}</details>`,
        )
        .join('') +
      (shown.length < days.length
        ? `<button class="o" id="histMore" style="margin-top:10px">Show ${Math.min(HIST_STEP, days.length - shown.length)} more of ${days.length - shown.length} days</button>`
        : '')
    : '<p class="muted">Nothing found.</p>';
  if ($('histMore'))
    $('histMore').onclick = () => {
      histMax += HIST_STEP;
      renderHist();
    };
}
$('histList').addEventListener(
  'toggle',
  (e) => {
    const det = e.target;
    if (!det.open || det.dataset.filled || det.querySelector('[data-open]')) return;
    const d = store.days.find((x) => x.day === +det.dataset.day);
    if (!d) return;
    det.dataset.filled = '1';
    det.insertAdjacentHTML('beforeend', noteHtml(d) + dayRows(d) + histBtns(d));
  },
  true,
);
$('fTier').innerHTML += [100, 85, 60, 30, 10, 0]
  .map((x) => `<option value="${x}">${TIER[x]} (${x})</option>`)
  .join('');
$('fCat').innerHTML += CATS.map((c) => `<option>${esc(c)}</option>`).join('');
const refilter = () => {
  histMax = HIST_STEP;
  renderHist();
};
['fTier', 'fCat', 'fPl', 'fChk'].forEach((id) => ($(id).onchange = refilter));
$('fReset').onclick = () => {
  $('search').value = '';
  $('fTier').value = '';
  $('fCat').value = '';
  $('fPl').checked = false;
  $('fChk').checked = false;
  refilter();
};
let searchT = null;
$('search').oninput = () => {
  clearTimeout(searchT);
  searchT = setTimeout(refilter, 150);
};
$('btnRotate').onclick = () => {
  funNext = true;
  renderDash();
};
function setHistMode(m) {
  histMode = m;
  $('histCalWrap').classList.toggle('hidden', m !== 'cal');
  $('histListWrap').classList.toggle('hidden', m === 'cal');
  $('histSeg')
    .querySelectorAll('button')
    .forEach((b) => {
      const on = b.dataset.hm === m;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
  renderHist();
}
$('histSeg').onclick = (e) => {
  const b = e.target.closest('button');
  if (b && b.dataset.hm !== histMode) {
    const m = b.dataset.hm;
    if (m === 'cal') calYM = null;
    histMode = m;
    segOn(b);
    morph($('histBody'), () => setHistMode(histMode));
  }
};
$('calPrev').onclick = () => {
  calYM--;
  renderCal(sorted());
};
$('calNext').onclick = () => {
  calYM++;
  renderCal(sorted());
};
$('calGrid').onclick = (e) => {
  const c = e.target.closest('[data-open]');
  if (c) openDay(+c.dataset.open);
};
$('calGrid').onkeydown = (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.open) {
    e.preventDefault();
    openDay(+e.target.dataset.open);
  }
};
$('histList').onclick = (e) => {
  const o = e.target.closest('[data-open]');
  if (o) {
    openDay(+o.dataset.open);
    return;
  }
  const b = e.target.closest('[data-del]');
  if (b && armDel(b)) deleteDay(+b.dataset.del);
};

/* ---------- edit, delete, undo ---------- */
let undoSnap = null,
  toastT = null;
// every change to saved days goes through here, so it can be undone from the toast
function commit(msg, fn, after) {
  if (DEMO) {
    showToast('This is the example dashboard, so nothing can be changed here.', null);
    return;
  }
  syncStore();
  const was = dayTexts();
  fn();
  save();
  renderAll();
  showToast(msg, dayDiff(was, dayTexts()), after);
}
// what a change did, day by day, so Undo puts back only those days and keeps anything saved since in another window
const dayTexts = () => new Map(store.days.map((d) => [d.day, JSON.stringify(d)]));
const dayDiff = (was, now) =>
  [...new Set([...was.keys(), ...now.keys()])]
    .filter((n) => was.get(n) !== now.get(n))
    .map((n) => [n, was.get(n) || null]);
function undoDays(diff) {
  syncStore();
  const m = new Map(store.days.map((d) => [d.day, d]));
  diff.forEach(([n, s]) => {
    const d = s && normDay(JSON.parse(s));
    if (d) m.set(n, d);
    else m.delete(n);
  });
  store.days = [...m.values()];
}
function showToast(msg, snap, after) {
  undoSnap = snap ? { snap, after } : null;
  $('toastTxt').textContent = msg;
  $('toastUndo').classList.toggle('hidden', !snap);
  const el = $('toast');
  el.classList.remove('hidden', 'fading');
  replay(el, 'viewin');
  clearTimeout(toastT);
  toastT = setTimeout(hideToast, snap ? 10000 : 2500);
}
function hideToast() {
  clearTimeout(toastT);
  undoSnap = null;
  fadeHide($('toast'));
}
$('toastUndo').onclick = () => {
  if (!undoSnap) return;
  showGains([]);
  if (undoSnap.fn) {
    const f = undoSnap.fn;
    undoSnap = null;
    f();
    showToast('Undone.', null);
    return;
  }
  const u = undoSnap;
  undoSnap = null;
  undoDays(u.snap);
  save();
  if (u.after) u.after();
  renderAll();
  prefillQuick();
  showToast('Undone.', null);
};
// delete asks first: the first tap turns the button into “Tap again to delete” for 4 seconds
function armDel(b) {
  if (b.dataset.armed === '1') return true;
  const was = b.textContent;
  b.dataset.armed = '1';
  b.textContent = `${Tap} again to delete`;
  b.classList.add('b');
  setTimeout(() => {
    if (b.isConnected) {
      b.dataset.armed = '';
      b.textContent = was;
      b.classList.remove('b');
    }
  }, 4000);
  return false;
}
function deleteDay(n) {
  const back = !$('v-day').classList.contains('hidden');
  commit(
    `Day #${n} deleted.`,
    () => {
      store.days = store.days.filter((d) => d.day !== n);
    },
    back
      ? () => {
          dayOpen = n;
          showView('day');
        }
      : null,
  );
  if (back) showView(lastView || 'dash');
}
/* ---------- weekly recap and records ---------- */
const weekStart = (n) => n - ((dateOf(n).getUTCDay() + 6) % 7);
const fmtShort = (n) =>
  dateOf(n).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
function renderRecap(days) {
  const tn = todayNum(),
    ref = tn != null ? tn : days.at(-1).day,
    lastMon = weekStart(ref) - 7;
  const inW = (m) => days.filter((d) => d.day >= m && d.day < m + 7),
    lw = inW(lastMon),
    pw = inW(lastMon - 7);
  $('gRecap').classList.toggle('hidden', !lw.length);
  if (!lw.length) {
    $('recap').innerHTML = '';
    return;
  }
  $('recapTitle').textContent = `Last week · ${fmtShort(lastMon)} – ${fmtShort(lastMon + 6)}`;
  const avg = mean(lw.map((d) => d.total)),
    top = Math.max(...lw.map((d) => d.total)),
    topD = lw.filter((d) => d.total === top).map((d) => '#' + d.day);
  const rr = allRounds(lw.filter((d) => d.rounds && d.rounds.length === 7));
  const li = [
    `Average <b>${r0(avg)}</b> per dive${pw.length ? ` (${deltaTxt(avg - mean(pw.map((d) => d.total)))} vs the week before)` : ''}`,
    `Best dive: <b>${top}</b> <span class="muted">(${sDates(topD)})</span>`,
  ];
  if (rr.length) {
    const mp = Math.max(...rr.map((r) => r.p));
    if (mp > 0) {
      const r = rr.find((x) => x.p === mp);
      li.push(
        `Best catch: <b>${esc(r.a)}</b> for “${esc(r.q)}” <span class="muted">(${mp}, ${TIER[mp]})</span>`,
      );
    }
    const by = CATS.map((c) => {
      const a = rr.filter((r) => r.cat === c);
      return { c, n: a.length, avg: mean(a.map((r) => r.p)) };
    })
      .filter((x) => x.n >= 2)
      .sort((a, b) => b.avg - a.avg);
    if (by.length >= 2)
      li.push(
        `Strongest: <b>${esc(by[0].c)}</b> (${r0(by[0].avg)} avg) · Toughest: <b>${esc(by.at(-1).c)}</b> (${r0(by.at(-1).avg)} avg)`,
      );
  }
  $('recap').innerHTML =
    `<ul class="tight" style="margin:0">${li.map((x) => `<li>${x}</li>`).join('')}</ul>`;
}
/* ---------- badges ---------- */
// pixel creatures, 16×16, one per badge level (own drawings)
const SPR = {
  Krill: [
    [
      '#ff4b5c',
      'M2 1h1v1h-1zM3 2h1v1h-1zM8 2h2v1h-2zM4 3h1v1h-1zM7 3h4v1h-4zM5 4h3v1h-3zM9 4h3v1h-3zM4 5h1v1h-1zM6 5h4v1h-4zM11 5h2v1h-2zM3 6h8v1h-8zM12 6h1v1h-1zM2 7h2v1h-2zM6 7h4v1h-4zM11 7h1v1h-1zM13 7h1v1h-1zM10 8h2v1h-2zM13 8h1v1h-1zM10 9h2v1h-2zM9 10h2v1h-2zM12 10h1v1h-1zM7 11h3v1h-3zM11 11h1v1h-1zM5 12h2v1h-2zM8 12h2v1h-2zM4 13h1v1h-1zM6 13h1v1h-1zM8 13h1v1h-1zM3 14h1v1h-1z',
    ],
    [
      '#b8283a',
      'M8 4h1v1h-1zM10 5h1v1h-1zM11 6h1v1h-1zM12 7h1v1h-1zM12 8h1v1h-1zM12 9h1v1h-1zM11 10h1v1h-1zM10 11h1v1h-1zM7 12h1v1h-1z',
    ],
    ['#10141c', 'M5 5h1v1h-1z'],
    ['#ff9aa5', 'M5 7h1v1h-1zM5 8h1v1h-1z'],
  ],
  Fish: [
    [
      '#45c8f0',
      'M6 4h4v1h-4zM4 5h8v1h-8zM3 6h1v1h-1zM5 6h8v1h-8zM2 7h1v1h-1zM5 7h8v1h-8zM2 8h1v1h-1zM5 8h8v1h-8zM2 9h1v1h-1zM6 9h6v1h-6zM3 10h1v1h-1zM7 10h5v1h-5zM4 11h7v1h-7z',
    ],
    [
      '#1f7fb8',
      'M14 5h1v1h-1zM13 6h2v1h-2zM13 7h2v1h-2zM13 8h2v1h-2zM12 9h3v1h-3zM13 10h2v1h-2zM14 11h1v1h-1zM6 12h3v1h-3z',
    ],
    ['#bff0ff', 'M4 6h1v1h-1zM4 7h1v1h-1zM3 8h2v1h-2zM3 9h3v1h-3zM4 10h3v1h-3z'],
    ['#10141c', 'M3 7h1v1h-1z'],
  ],
  Squid: [
    [
      '#ef3b4f',
      'M8 1h1v1h-1zM7 2h3v1h-3zM6 3h5v1h-5zM5 4h2v1h-2zM8 4h4v1h-4zM5 5h4v1h-4zM10 5h2v1h-2zM5 6h7v1h-7zM5 7h1v1h-1zM7 7h3v1h-3zM11 7h1v1h-1zM5 8h7v1h-7zM6 9h5v1h-5zM5 10h1v1h-1zM7 10h1v1h-1zM9 10h1v1h-1zM11 10h1v1h-1zM4 11h1v1h-1zM7 11h1v1h-1zM9 11h1v1h-1zM12 11h1v1h-1zM4 12h1v1h-1zM6 12h1v1h-1zM9 12h1v1h-1zM11 12h1v1h-1zM3 13h1v1h-1zM6 13h1v1h-1zM9 13h1v1h-1zM12 13h1v1h-1zM3 14h1v1h-1zM5 14h1v1h-1zM9 14h1v1h-1zM12 14h1v1h-1zM5 15h1v1h-1zM10 15h1v1h-1z',
    ],
    ['#8f1d2c', 'M7 4h1v1h-1zM9 5h1v1h-1z'],
    ['#10141c', 'M6 7h1v1h-1zM10 7h1v1h-1z'],
  ],
  Angler: [
    ['#ffe066', 'M5 2h1v1h-1zM4 3h1v1h-1z'],
    [
      '#6f86b3',
      'M6 3h1v1h-1zM7 4h1v1h-1zM5 5h6v1h-6zM3 6h10v1h-10zM2 7h3v1h-3zM6 7h7v1h-7zM1 8h11v1h-11zM2 9h1v1h-1zM4 9h1v1h-1zM6 9h1v1h-1zM8 9h4v1h-4zM3 10h1v1h-1zM5 10h1v1h-1zM7 10h5v1h-5zM3 11h10v1h-10zM4 12h8v1h-8z',
    ],
    ['#10141c', 'M5 7h1v1h-1z'],
    ['#41537d', 'M13 7h1v1h-1zM12 8h3v1h-3zM12 9h3v1h-3zM12 10h2v1h-2zM14 11h1v1h-1zM6 13h3v1h-3z'],
    [
      '#e9eef5',
      'M1 9h1v1h-1zM3 9h1v1h-1zM5 9h1v1h-1zM7 9h1v1h-1zM2 10h1v1h-1zM4 10h1v1h-1zM6 10h1v1h-1z',
    ],
  ],
  Mantis: [
    [
      '#3fd08a',
      'M2 2h1v1h-1zM3 3h1v1h-1zM9 3h2v1h-2zM4 4h1v1h-1zM7 4h2v1h-2zM10 4h2v1h-2zM5 5h6v1h-6zM12 5h1v1h-1zM4 6h1v1h-1zM6 6h2v1h-2zM11 6h2v1h-2zM4 7h9v1h-9zM3 8h2v1h-2zM6 8h2v1h-2zM12 8h2v1h-2zM3 9h1v1h-1zM6 9h1v1h-1zM10 9h3v1h-3zM14 9h1v1h-1zM10 10h3v1h-3zM9 11h3v1h-3zM7 12h3v1h-3zM11 12h1v1h-1zM5 13h2v1h-2zM8 13h2v1h-2zM4 14h1v1h-1zM6 14h1v1h-1zM8 14h1v1h-1z',
    ],
    [
      '#1d8a55',
      'M9 4h1v1h-1zM11 5h1v1h-1zM13 6h1v1h-1zM13 7h1v1h-1zM14 8h1v1h-1zM13 9h1v1h-1zM13 10h1v1h-1zM12 11h1v1h-1zM10 12h1v1h-1zM7 13h1v1h-1z',
    ],
    ['#10141c', 'M5 6h1v1h-1z'],
    ['#ffb347', 'M8 6h3v1h-3zM9 8h3v1h-3z'],
  ],
  Ammonite: [
    [
      '#8c6a43',
      'M6 3h5v1h-5zM4 4h2v1h-2zM10 4h3v1h-3zM3 5h1v1h-1zM7 5h3v1h-3zM13 5h1v1h-1zM3 6h1v1h-1zM6 6h1v1h-1zM11 6h1v1h-1zM14 6h1v1h-1zM2 7h1v1h-1zM5 7h1v1h-1zM8 7h1v1h-1zM10 7h1v1h-1zM14 7h1v1h-1zM2 8h1v1h-1zM5 8h1v1h-1zM8 8h1v1h-1zM11 8h1v1h-1zM14 8h1v1h-1zM2 9h1v1h-1zM5 9h1v1h-1zM10 9h1v1h-1zM14 9h1v1h-1zM3 10h1v1h-1zM6 10h5v1h-5zM13 10h1v1h-1zM3 11h1v1h-1zM12 11h1v1h-1zM4 12h2v1h-2zM10 12h2v1h-2zM6 13h4v1h-4z',
    ],
    [
      '#d9b98c',
      'M6 4h4v1h-4zM4 5h2v1h-2zM11 5h2v1h-2zM4 6h1v1h-1zM7 6h3v1h-3zM13 6h1v1h-1zM3 7h1v1h-1zM6 7h1v1h-1zM9 7h1v1h-1zM12 7h1v1h-1zM3 8h1v1h-1zM6 8h1v1h-1zM9 8h1v1h-1zM12 8h1v1h-1zM3 9h1v1h-1zM6 9h2v1h-2zM11 9h1v1h-1zM13 9h1v1h-1zM4 10h1v1h-1zM12 10h1v1h-1zM4 11h8v1h-8zM6 12h4v1h-4z',
    ],
  ],
  Crystal: [
    [
      '#c58cff',
      'M2 1h1v1h-1zM3 2h1v1h-1zM4 3h1v1h-1zM8 5h1v1h-1zM5 7h1v1h-1zM8 7h1v1h-1zM5 8h1v1h-1zM11 9h1v1h-1zM11 11h1v1h-1z',
    ],
    [
      '#f2f5ff',
      'M8 2h2v1h-2zM7 3h2v1h-2zM10 3h1v1h-1zM5 4h5v1h-5zM11 4h1v1h-1zM4 5h1v1h-1zM6 5h2v1h-2zM9 5h2v1h-2zM12 5h1v1h-1zM3 6h8v1h-8zM12 6h1v1h-1zM2 7h2v1h-2zM6 7h2v1h-2zM9 7h1v1h-1zM11 7h1v1h-1zM13 7h1v1h-1zM10 8h2v1h-2zM13 8h1v1h-1zM10 9h1v1h-1zM9 10h2v1h-2zM12 10h1v1h-1zM7 11h3v1h-3zM5 12h2v1h-2zM8 12h2v1h-2zM4 13h1v1h-1zM6 13h1v1h-1zM8 13h1v1h-1zM3 14h1v1h-1z',
    ],
    [
      '#b9c3e0',
      'M9 3h1v1h-1zM10 4h1v1h-1zM11 5h1v1h-1zM11 6h1v1h-1zM12 7h1v1h-1zM12 8h1v1h-1zM12 9h1v1h-1zM11 10h1v1h-1zM10 11h1v1h-1zM7 12h1v1h-1z',
    ],
    ['#ff5050', 'M5 5h1v1h-1z'],
  ],
  Leviathan: [
    [
      '#173d52',
      'M9 2h2v1h-2zM12 3h1v1h-1zM13 4h1v1h-1zM14 5h1v1h-1zM4 12h1v1h-1zM11 12h2v1h-2zM7 13h4v1h-4zM13 13h1v1h-1zM13 14h1v1h-1z',
    ],
    [
      '#2b6f8f',
      'M6 3h6v1h-6zM4 4h9v1h-9zM3 5h2v1h-2zM6 5h8v1h-8zM2 6h8v1h-8zM11 6h4v1h-4zM1 7h3v1h-3zM6 7h1v1h-1zM8 7h1v1h-1zM11 7h4v1h-4zM1 8h2v1h-2zM13 8h2v1h-2zM1 9h3v1h-3zM6 9h1v1h-1zM8 9h1v1h-1zM11 9h4v1h-4zM2 10h8v1h-8zM11 10h4v1h-4zM3 11h11v1h-11zM5 12h6v1h-6z',
    ],
    ['#10141c', 'M5 5h1v1h-1z'],
    ['#7fe0c8', 'M10 6h1v1h-1zM10 10h1v1h-1z'],
    ['#e9eef5', 'M5 7h1v1h-1zM7 7h1v1h-1zM9 7h1v1h-1zM5 9h1v1h-1zM7 9h1v1h-1zM9 9h1v1h-1z'],
  ],
};
// one icon per secret badge, 16×16 (own drawings)
Object.assign(SPR, {
  's:hattrick': [
    [
      '#ffffff',
      'M4 0h1v1h-1zM9 0h1v1h-1zM3 1h1v1h-1zM5 1h1v1h-1zM8 1h1v1h-1zM10 1h1v1h-1zM3 2h1v1h-1zM5 2h1v1h-1zM8 2h1v1h-1zM10 2h1v1h-1zM3 3h1v1h-1zM5 3h4v1h-4zM10 3h1v1h-1zM4 4h6v1h-6zM4 5h1v1h-1zM6 5h2v1h-2zM9 5h1v1h-1zM4 6h2v1h-2zM8 6h2v1h-2z',
    ],
    [
      '#ff9aa5',
      'M4 1h1v1h-1zM9 1h1v1h-1zM4 2h1v1h-1zM9 2h1v1h-1zM4 3h1v1h-1zM9 3h1v1h-1zM6 6h2v1h-2z',
    ],
    ['#10141c', 'M5 5h1v1h-1zM8 5h1v1h-1z'],
    ['#ffe066', 'M13 5h1v1h-1zM12 6h3v1h-3zM13 7h1v1h-1z'],
    ['#4d608a', 'M0 7h12v1h-12zM2 9h8v1h-8zM2 11h8v1h-8zM2 12h8v1h-8zM2 13h8v1h-8z'],
    [
      '#2c3957',
      'M0 8h12v1h-12zM10 9h1v1h-1zM10 11h1v1h-1zM10 12h1v1h-1zM10 13h1v1h-1zM2 14h9v1h-9z',
    ],
    ['#ff4b5c', 'M2 10h8v1h-8z'],
    ['#b8283a', 'M10 10h1v1h-1z'],
  ],
  's:top1': [
    ['#ff4b5c', 'M7 1h1v1h-1zM6 2h3v1h-3zM3 10h1v1h-1zM11 10h1v1h-1z'],
    [
      '#ffe066',
      'M7 3h1v1h-1zM7 4h1v1h-1zM1 5h1v1h-1zM6 5h3v1h-3zM13 5h1v1h-1zM1 6h2v1h-2zM6 6h3v1h-3zM12 6h2v1h-2zM1 7h3v1h-3zM5 7h5v1h-5zM11 7h3v1h-3zM1 8h13v1h-13zM1 9h13v1h-13zM1 10h2v1h-2zM4 10h3v1h-3zM8 10h3v1h-3zM12 10h2v1h-2zM1 11h13v1h-13zM1 13h13v1h-13z',
    ],
    ['#45c8f0', 'M1 4h1v1h-1zM13 4h1v1h-1zM7 10h1v1h-1z'],
    ['#c99a1e', 'M1 12h13v1h-13z'],
  ],
  's:twins': [
    ['#3fd08a', 'M9 1h3v1h-3zM7 2h3v1h-3zM11 2h2v1h-2zM7 3h2v1h-2zM10 3h2v1h-2z'],
    [
      '#1d8a55',
      'M10 2h1v1h-1zM6 3h1v1h-1zM9 3h1v1h-1zM6 4h1v1h-1zM8 4h2v1h-2zM5 5h1v1h-1zM9 5h1v1h-1zM4 6h1v1h-1zM10 6h1v1h-1zM4 7h1v1h-1zM10 7h1v1h-1zM4 8h1v1h-1zM10 8h1v1h-1z',
    ],
    [
      '#ff4b5c',
      'M2 8h2v1h-2zM5 8h2v1h-2zM9 8h1v1h-1zM11 8h2v1h-2zM1 9h6v1h-6zM8 9h5v1h-5zM1 10h1v1h-1zM4 10h3v1h-3zM8 10h1v1h-1zM11 10h2v1h-2zM1 11h1v1h-1zM3 11h4v1h-4zM8 11h1v1h-1zM10 11h3v1h-3zM1 12h6v1h-6zM8 12h5v1h-5zM1 13h5v1h-5zM8 13h4v1h-4zM2 14h3v1h-3zM9 14h2v1h-2z',
    ],
    [
      '#b8283a',
      'M7 9h1v1h-1zM13 9h1v1h-1zM7 10h1v1h-1zM13 10h1v1h-1zM7 11h1v1h-1zM13 11h1v1h-1zM7 12h1v1h-1zM13 12h1v1h-1zM6 13h2v1h-2zM12 13h2v1h-2zM5 14h2v1h-2zM11 14h2v1h-2z',
    ],
    ['#ffffff', 'M2 10h1v1h-1zM9 10h1v1h-1zM2 11h1v1h-1zM9 11h1v1h-1z'],
    ['#ff9aa5', 'M3 10h1v1h-1zM10 10h1v1h-1z'],
  ],
  's:fullhouse': [
    ['#ff4b5c', 'M7 1h2v1h-2zM6 2h4v1h-4zM5 3h6v1h-6zM4 4h8v1h-8zM3 5h10v1h-10zM2 6h12v1h-12z'],
    [
      '#8c6a43',
      'M11 1h2v1h-2zM11 2h2v1h-2zM11 3h2v1h-2zM12 4h1v1h-1zM7 10h2v1h-2zM7 11h2v1h-2zM7 12h1v1h-1zM7 13h2v1h-2z',
    ],
    ['#b8283a', 'M1 7h14v1h-14z'],
    [
      '#d9b98c',
      'M2 8h12v1h-12zM2 9h1v1h-1zM5 9h5v1h-5zM12 9h2v1h-2zM2 10h1v1h-1zM5 10h2v1h-2zM9 10h1v1h-1zM12 10h2v1h-2zM2 11h5v1h-5zM9 11h5v1h-5zM2 12h5v1h-5zM9 12h5v1h-5zM2 13h5v1h-5zM9 13h5v1h-5z',
    ],
    ['#ffe066', 'M3 9h2v1h-2zM10 9h2v1h-2zM3 10h2v1h-2zM10 10h2v1h-2zM8 12h1v1h-1z'],
    ['#1d8a55', 'M1 14h14v1h-14z'],
  ],
  's:comeback': [
    [
      '#ffb347',
      'M2 0h2v1h-2zM1 1h1v1h-1zM4 1h1v1h-1zM1 2h2v1h-2zM5 2h1v1h-1zM2 3h2v1h-2zM6 3h1v1h-1zM3 4h6v1h-6zM4 5h3v1h-3zM8 5h2v1h-2zM5 6h2v1h-2zM9 6h2v1h-2zM6 7h3v1h-3zM10 7h2v1h-2zM7 8h4v1h-4zM12 8h1v1h-1zM8 9h6v1h-6zM7 10h6v1h-6zM5 11h5v1h-5zM2 12h3v1h-3zM7 12h1v1h-1zM2 13h1v1h-1zM5 13h2v1h-2z',
    ],
    [
      '#bff0ff',
      'M9 0h1v1h-1zM10 1h1v1h-1zM11 2h1v1h-1zM11 3h1v1h-1zM11 4h1v1h-1zM1 11h1v1h-1zM11 13h1v1h-1zM10 14h1v1h-1z',
    ],
    ['#ffffff', 'M2 1h2v1h-2zM3 2h2v1h-2zM4 3h2v1h-2zM5 12h2v1h-2zM3 13h2v1h-2z'],
    [
      '#d9722b',
      'M1 3h1v1h-1zM2 4h1v1h-1zM3 5h1v1h-1zM4 6h1v1h-1zM5 7h1v1h-1zM6 8h1v1h-1zM7 9h1v1h-1zM6 10h1v1h-1zM13 10h1v1h-1zM4 11h1v1h-1zM10 11h2v1h-2zM8 12h2v1h-2zM7 13h1v1h-1zM3 14h4v1h-4z',
    ],
    ['#b8283a', 'M7 5h1v1h-1zM7 6h2v1h-2zM9 7h1v1h-1zM11 8h1v1h-1z'],
  ],
  's:escape': [
    [
      '#ffe066',
      'M4 1h4v1h-4zM3 2h6v1h-6zM2 3h2v1h-2zM8 3h2v1h-2zM2 4h2v1h-2zM8 4h2v1h-2zM2 5h2v1h-2zM8 5h2v1h-2zM2 6h2v1h-2zM8 6h2v1h-2zM3 7h7v1h-7zM4 8h7v1h-7zM8 9h3v1h-3zM9 10h3v1h-3zM9 11h4v1h-4zM8 12h2v1h-2zM11 12h3v1h-3zM9 13h2v1h-2zM12 13h2v1h-2zM10 14h1v1h-1z',
    ],
    ['#c99a1e', 'M4 3h1v1h-1zM7 3h1v1h-1zM4 6h1v1h-1zM7 6h1v1h-1zM6 9h1v1h-1z'],
  ],
  's:strong': [
    [
      '#8c6a43',
      'M2 1h1v1h-1zM2 2h1v1h-1zM2 3h1v1h-1zM2 4h1v1h-1zM2 5h1v1h-1zM2 6h1v1h-1zM2 7h1v1h-1zM2 8h1v1h-1zM2 9h1v1h-1zM2 10h1v1h-1zM2 11h1v1h-1zM2 12h1v1h-1zM2 13h1v1h-1zM1 14h2v1h-2z',
    ],
    ['#d9b98c', 'M3 1h1v1h-1zM3 10h1v1h-1zM3 11h1v1h-1zM3 12h1v1h-1zM3 13h1v1h-1zM3 14h2v1h-2z'],
    [
      '#ffffff',
      'M3 2h2v1h-2zM7 2h2v1h-2zM11 2h2v1h-2zM3 3h2v1h-2zM7 3h2v1h-2zM11 3h2v1h-2zM5 4h2v1h-2zM9 4h2v1h-2zM5 5h2v1h-2zM9 5h2v1h-2zM3 6h2v1h-2zM7 6h2v1h-2zM11 6h2v1h-2zM3 7h2v1h-2zM7 7h2v1h-2zM11 7h2v1h-2zM5 8h2v1h-2zM9 8h2v1h-2zM5 9h2v1h-2zM9 9h2v1h-2z',
    ],
    [
      '#10141c',
      'M5 2h2v1h-2zM9 2h2v1h-2zM5 3h2v1h-2zM9 3h2v1h-2zM3 4h2v1h-2zM7 4h2v1h-2zM11 4h2v1h-2zM3 5h2v1h-2zM7 5h2v1h-2zM11 5h2v1h-2zM5 6h2v1h-2zM9 6h2v1h-2zM5 7h2v1h-2zM9 7h2v1h-2zM3 8h2v1h-2zM7 8h2v1h-2zM11 8h2v1h-2zM3 9h2v1h-2zM7 9h2v1h-2zM11 9h2v1h-2z',
    ],
    [
      '#2c3957',
      'M13 2h1v1h-1zM13 3h1v1h-1zM13 4h1v1h-1zM13 5h1v1h-1zM13 6h1v1h-1zM13 7h1v1h-1zM13 8h1v1h-1zM13 9h1v1h-1z',
    ],
  ],
  's:flying': [
    [
      '#ff4b5c',
      'M11 0h4v1h-4zM11 1h4v1h-4zM12 2h3v1h-3zM13 3h2v1h-2zM2 5h2v1h-2zM1 6h3v1h-3zM1 7h2v1h-2zM1 8h1v1h-1zM8 11h3v1h-3zM8 12h3v1h-3zM8 13h2v1h-2zM8 14h1v1h-1z',
    ],
    [
      '#ffffff',
      'M9 1h2v1h-2zM8 2h4v1h-4zM7 3h6v1h-6zM6 4h3v1h-3zM11 4h3v1h-3zM5 5h3v1h-3zM12 5h2v1h-2zM4 6h4v1h-4zM12 6h1v1h-1zM3 7h6v1h-6zM11 7h2v1h-2zM3 8h9v1h-9zM4 9h7v1h-7zM5 10h5v1h-5zM6 11h2v1h-2z',
    ],
    ['#1f7fb8', 'M9 4h2v1h-2zM8 5h1v1h-1zM11 5h1v1h-1zM8 6h1v1h-1zM11 6h1v1h-1zM9 7h2v1h-2z'],
    ['#45c8f0', 'M9 5h2v1h-2zM9 6h2v1h-2z'],
    ['#9aa8bd', 'M3 9h1v1h-1zM4 10h1v1h-1zM5 11h1v1h-1zM6 12h1v1h-1z'],
    [
      '#ffb347',
      'M2 10h1v1h-1zM1 11h1v1h-1zM3 11h1v1h-1zM2 12h1v1h-1zM0 13h1v1h-1zM3 13h1v1h-1zM1 14h2v1h-2zM0 15h1v1h-1z',
    ],
    ['#ffe066', 'M2 11h1v1h-1zM1 12h1v1h-1zM3 12h1v1h-1zM1 13h2v1h-2z'],
  ],
  's:sandwich': [
    [
      '#d9b98c',
      'M4 2h8v1h-8zM2 3h2v1h-2zM5 3h2v1h-2zM8 3h2v1h-2zM11 3h3v1h-3zM1 4h14v1h-14zM1 5h14v1h-14zM1 11h14v1h-14zM2 12h12v1h-12z',
    ],
    ['#ffe066', 'M4 3h1v1h-1zM7 3h1v1h-1zM10 3h1v1h-1zM1 9h14v1h-14zM7 10h2v1h-2z'],
    [
      '#3fd08a',
      'M1 6h2v1h-2zM4 6h3v1h-3zM8 6h3v1h-3zM12 6h3v1h-3zM1 7h1v1h-1zM3 7h2v1h-2zM6 7h3v1h-3zM10 7h2v1h-2zM13 7h2v1h-2z',
    ],
    ['#1d8a55', 'M3 6h1v1h-1zM7 6h1v1h-1zM11 6h1v1h-1z'],
    ['#ff4b5c', 'M1 8h14v1h-14z'],
    ['#b8283a', 'M2 10h5v1h-5zM9 10h5v1h-5z'],
    ['#8c6a43', 'M1 12h1v1h-1zM14 12h1v1h-1zM2 13h12v1h-12z'],
  ],
  's:bell': [
    [
      '#c99a1e',
      'M7 1h1v1h-1zM6 2h1v1h-1zM8 2h1v1h-1zM10 4h1v1h-1zM10 5h1v1h-1zM10 6h1v1h-1zM10 7h1v1h-1zM10 8h1v1h-1zM11 9h1v1h-1zM11 10h1v1h-1zM12 11h1v1h-1zM2 12h11v1h-11z',
    ],
    [
      '#ffe066',
      'M7 2h1v1h-1zM5 3h5v1h-5zM4 4h1v1h-1zM6 4h4v1h-4zM4 5h1v1h-1zM6 5h4v1h-4zM4 6h1v1h-1zM6 6h4v1h-4zM4 7h1v1h-1zM6 7h4v1h-4zM4 8h6v1h-6zM3 9h8v1h-8zM3 10h8v1h-8zM2 11h10v1h-10z',
    ],
    ['#ffffff', 'M5 4h1v1h-1zM5 5h1v1h-1zM5 6h1v1h-1zM5 7h1v1h-1z'],
    ['#45c8f0', 'M0 6h1v1h-1zM14 6h1v1h-1zM1 7h1v1h-1zM13 7h1v1h-1zM0 8h1v1h-1zM14 8h1v1h-1z'],
    ['#d9722b', 'M6 13h3v1h-3zM7 14h1v1h-1z'],
  ],
  's:coaster': [
    ['#45c8f0', 'M10 0h2v1h-2zM8 1h2v1h-2zM12 1h2v1h-2zM8 2h6v1h-6z'],
    ['#ffe066', 'M10 1h2v1h-2z'],
    [
      '#ff4b5c',
      'M3 2h2v1h-2zM2 3h1v1h-1zM5 3h1v1h-1zM2 4h1v1h-1zM6 4h1v1h-1zM8 4h6v1h-6zM1 5h1v1h-1zM6 5h2v1h-2zM14 5h1v1h-1zM1 6h1v1h-1zM14 6h1v1h-1zM0 7h1v1h-1zM15 7h1v1h-1zM0 8h1v1h-1zM15 8h1v1h-1z',
    ],
    ['#ffb347', 'M9 3h2v1h-2zM12 3h2v1h-2z'],
    [
      '#9aa8bd',
      'M3 5h1v1h-1zM11 5h1v1h-1zM3 6h1v1h-1zM7 6h1v1h-1zM11 6h1v1h-1zM3 7h1v1h-1zM7 7h1v1h-1zM11 7h1v1h-1zM3 8h1v1h-1zM7 8h1v1h-1zM11 8h1v1h-1zM3 9h1v1h-1zM7 9h1v1h-1zM11 9h1v1h-1zM1 10h13v1h-13zM3 11h1v1h-1zM7 11h1v1h-1zM11 11h1v1h-1zM3 12h1v1h-1zM7 12h1v1h-1zM11 12h1v1h-1zM3 13h1v1h-1zM7 13h1v1h-1zM11 13h1v1h-1z',
    ],
    ['#5c6b84', 'M0 14h16v1h-16z'],
  ],
  's:stuck': [
    [
      '#5c6b84',
      'M5 0h6v1h-6zM3 1h2v1h-2zM11 1h2v1h-2zM2 2h1v1h-1zM13 2h1v1h-1zM2 3h1v1h-1zM13 3h1v1h-1zM1 4h1v1h-1zM14 4h1v1h-1zM0 5h1v1h-1zM15 5h1v1h-1zM0 6h1v1h-1zM15 6h1v1h-1zM0 7h1v1h-1zM15 7h1v1h-1zM0 8h1v1h-1zM15 8h1v1h-1zM0 9h1v1h-1zM15 9h1v1h-1zM0 10h1v1h-1zM15 10h1v1h-1zM1 11h1v1h-1zM14 11h1v1h-1zM2 12h1v1h-1zM13 12h1v1h-1zM2 13h1v1h-1zM13 13h1v1h-1zM3 14h2v1h-2zM11 14h2v1h-2zM5 15h6v1h-6z',
    ],
    [
      '#4d608a',
      'M5 1h6v1h-6zM3 2h2v1h-2zM11 2h2v1h-2zM3 3h1v1h-1zM5 3h6v1h-6zM12 3h1v1h-1zM2 4h1v1h-1zM4 4h1v1h-1zM11 4h1v1h-1zM13 4h1v1h-1zM1 5h1v1h-1zM3 5h1v1h-1zM12 5h1v1h-1zM14 5h1v1h-1zM1 6h1v1h-1zM3 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM1 7h1v1h-1zM3 7h1v1h-1zM12 7h1v1h-1zM14 7h1v1h-1zM1 8h1v1h-1zM3 8h1v1h-1zM12 8h1v1h-1zM14 8h1v1h-1zM1 9h1v1h-1zM3 9h1v1h-1zM12 9h1v1h-1zM14 9h1v1h-1zM1 10h1v1h-1zM3 10h1v1h-1zM12 10h1v1h-1zM14 10h1v1h-1zM2 11h1v1h-1zM4 11h1v1h-1zM11 11h1v1h-1zM13 11h1v1h-1zM3 12h1v1h-1zM5 12h6v1h-6zM12 12h1v1h-1zM3 13h2v1h-2zM11 13h2v1h-2zM5 14h6v1h-6z',
    ],
    [
      '#2c3957',
      'M5 2h6v1h-6zM4 3h1v1h-1zM11 3h1v1h-1zM3 4h1v1h-1zM5 4h6v1h-6zM12 4h1v1h-1zM2 5h1v1h-1zM4 5h2v1h-2zM10 5h2v1h-2zM13 5h1v1h-1zM2 6h1v1h-1zM4 6h1v1h-1zM11 6h1v1h-1zM13 6h1v1h-1zM2 7h1v1h-1zM4 7h1v1h-1zM11 7h1v1h-1zM13 7h1v1h-1zM2 8h1v1h-1zM4 8h1v1h-1zM11 8h1v1h-1zM13 8h1v1h-1zM2 9h1v1h-1zM4 9h1v1h-1zM11 9h1v1h-1zM13 9h1v1h-1zM2 10h1v1h-1zM4 10h2v1h-2zM10 10h2v1h-2zM13 10h1v1h-1zM3 11h1v1h-1zM5 11h6v1h-6zM12 11h1v1h-1zM4 12h1v1h-1zM11 12h1v1h-1zM5 13h6v1h-6z',
    ],
    [
      '#ff4b5c',
      'M6 5h4v1h-4zM5 6h6v1h-6zM5 7h2v1h-2zM9 7h2v1h-2zM5 8h2v1h-2zM9 8h2v1h-2zM5 9h6v1h-6zM6 10h4v1h-4z',
    ],
    ['#ffffff', 'M7 7h2v1h-2zM7 8h2v1h-2z'],
  ],
  's:snake': [
    [
      '#ffffff',
      'M0 1h8v1h-8zM0 2h8v1h-8zM0 3h8v1h-8zM0 4h3v1h-3zM5 4h3v1h-3zM0 5h3v1h-3zM5 5h3v1h-3zM0 6h14v1h-14zM0 7h14v1h-14zM5 8h9v1h-9zM5 9h9v1h-9zM5 10h4v1h-4zM11 10h3v1h-3zM5 11h4v1h-4zM11 11h3v1h-3zM5 12h9v1h-9zM5 13h9v1h-9z',
    ],
    [
      '#9aa8bd',
      'M8 2h1v1h-1zM8 3h1v1h-1zM8 4h1v1h-1zM8 5h1v1h-1zM14 7h1v1h-1zM1 8h4v1h-4zM14 8h1v1h-1zM14 9h1v1h-1zM14 10h1v1h-1zM14 11h1v1h-1zM14 12h1v1h-1zM14 13h1v1h-1zM6 14h9v1h-9z',
    ],
    ['#10141c', 'M3 4h2v1h-2zM3 5h2v1h-2zM9 10h2v1h-2zM9 11h2v1h-2z'],
  ],
  's:double': [
    [
      '#ff9aa5',
      'M7 0h3v1h-3zM5 1h7v1h-7zM4 2h2v1h-2zM7 2h6v1h-6zM4 3h9v1h-9zM4 4h7v1h-7zM12 4h1v1h-1z',
    ],
    ['#ffffff', 'M6 2h1v1h-1zM4 6h1v1h-1z'],
    ['#b8283a', 'M11 4h1v1h-1z'],
    ['#e9eef5', 'M3 5h10v1h-10zM2 6h2v1h-2zM5 6h9v1h-9zM2 7h9v1h-9zM12 7h2v1h-2zM2 8h11v1h-11z'],
    ['#8c6a43', 'M11 7h1v1h-1zM3 9h10v1h-10z'],
    ['#9aa8bd', 'M13 8h1v1h-1z'],
    [
      '#ffb347',
      'M4 10h1v1h-1zM6 10h2v1h-2zM9 10h2v1h-2zM4 11h3v1h-3zM8 11h2v1h-2zM11 11h1v1h-1zM6 12h2v1h-2zM9 12h2v1h-2zM6 13h1v1h-1zM8 13h2v1h-2zM7 14h1v1h-1z',
    ],
    [
      '#d9722b',
      'M5 10h1v1h-1zM8 10h1v1h-1zM11 10h1v1h-1zM7 11h1v1h-1zM10 11h1v1h-1zM5 12h1v1h-1zM8 12h1v1h-1zM7 13h1v1h-1zM8 14h1v1h-1zM8 15h1v1h-1z',
    ],
  ],
  's:phoenix': [
    [
      '#ff4b5c',
      'M7 0h1v1h-1zM6 1h2v1h-2zM0 2h1v1h-1zM6 2h1v1h-1zM8 2h1v1h-1zM14 2h1v1h-1zM0 3h2v1h-2zM5 3h1v1h-1zM13 3h2v1h-2zM0 4h3v1h-3zM5 4h1v1h-1zM9 4h1v1h-1zM12 4h3v1h-3zM0 5h1v1h-1zM2 5h2v1h-2zM5 5h1v1h-1zM11 5h2v1h-2zM14 5h1v1h-1zM0 6h1v1h-1zM3 6h2v1h-2zM11 6h1v1h-1zM14 6h1v1h-1zM1 7h1v1h-1zM5 7h1v1h-1zM9 7h2v1h-2zM14 7h1v1h-1zM1 8h1v1h-1zM13 8h1v1h-1zM2 9h1v1h-1zM13 9h1v1h-1zM3 10h1v1h-1zM12 10h1v1h-1zM4 11h1v1h-1zM11 11h1v1h-1zM5 12h1v1h-1zM9 12h1v1h-1zM4 13h2v1h-2zM10 13h1v1h-1zM3 14h2v1h-2zM7 14h1v1h-1zM11 14h1v1h-1zM6 15h1v1h-1zM9 15h1v1h-1z',
    ],
    [
      '#ffb347',
      'M7 2h1v1h-1zM6 3h3v1h-3zM6 4h1v1h-1zM8 4h1v1h-1zM1 5h1v1h-1zM8 5h1v1h-1zM13 5h1v1h-1zM1 6h2v1h-2zM6 6h1v1h-1zM9 6h1v1h-1zM12 6h2v1h-2zM2 7h1v1h-1zM4 7h1v1h-1zM6 7h3v1h-3zM11 7h1v1h-1zM13 7h1v1h-1zM2 8h2v1h-2zM5 8h5v1h-5zM11 8h2v1h-2zM3 9h2v1h-2zM6 9h1v1h-1zM9 9h1v1h-1zM11 9h2v1h-2zM4 10h2v1h-2zM10 10h2v1h-2zM5 11h2v1h-2zM9 11h2v1h-2zM6 12h3v1h-3zM7 13h2v1h-2zM8 14h1v1h-1z',
    ],
    [
      '#ffe066',
      'M7 4h1v1h-1zM7 5h1v1h-1zM7 6h2v1h-2zM3 7h1v1h-1zM12 7h1v1h-1zM4 8h1v1h-1zM10 8h1v1h-1zM5 9h1v1h-1zM7 9h2v1h-2zM10 9h1v1h-1zM6 10h4v1h-4zM7 11h2v1h-2z',
    ],
    ['#10141c', 'M6 5h1v1h-1z'],
  ],
  's:bullseye': [
    [
      '#ff4b5c',
      'M5 0h6v1h-6zM3 1h9v1h-9zM2 2h2v1h-2zM2 3h1v1h-1zM12 3h1v1h-1zM1 4h1v1h-1zM5 4h4v1h-4zM13 4h1v1h-1zM0 5h2v1h-2zM4 5h4v1h-4zM9 5h2v1h-2zM13 5h2v1h-2zM0 6h1v1h-1zM3 6h3v1h-3zM9 6h3v1h-3zM14 6h1v1h-1zM0 7h1v1h-1zM3 7h2v1h-2zM10 7h2v1h-2zM14 7h1v1h-1zM0 8h1v1h-1zM3 8h2v1h-2zM10 8h2v1h-2zM14 8h1v1h-1zM0 9h1v1h-1zM3 9h3v1h-3zM9 9h3v1h-3zM14 9h1v1h-1zM0 10h2v1h-2zM4 10h7v1h-7zM13 10h2v1h-2zM1 11h1v1h-1zM5 11h5v1h-5zM13 11h1v1h-1zM2 12h1v1h-1zM12 12h1v1h-1zM2 13h2v1h-2zM11 13h2v1h-2zM3 14h9v1h-9zM5 15h5v1h-5z',
    ],
    [
      '#45c8f0',
      'M13 0h1v1h-1zM12 1h2v1h-2zM11 2h1v1h-1zM13 2h2v1h-2zM10 3h1v1h-1zM13 3h1v1h-1zM9 4h1v1h-1zM8 5h1v1h-1zM7 6h1v1h-1z',
    ],
    ['#ffe066', 'M14 0h1v1h-1zM14 1h2v1h-2zM12 2h1v1h-1z'],
    [
      '#ffffff',
      'M4 2h7v1h-7zM3 3h7v1h-7zM11 3h1v1h-1zM2 4h3v1h-3zM10 4h3v1h-3zM2 5h2v1h-2zM11 5h2v1h-2zM1 6h2v1h-2zM6 6h1v1h-1zM8 6h1v1h-1zM12 6h2v1h-2zM1 7h2v1h-2zM5 7h5v1h-5zM12 7h2v1h-2zM1 8h2v1h-2zM5 8h5v1h-5zM12 8h2v1h-2zM1 9h2v1h-2zM6 9h3v1h-3zM12 9h2v1h-2zM2 10h2v1h-2zM11 10h2v1h-2zM2 11h3v1h-3zM10 11h3v1h-3zM3 12h9v1h-9zM4 13h7v1h-7z',
    ],
  ],
  's:friday': [
    [
      '#4d608a',
      'M13 0h1v1h-1zM0 1h1v1h-1zM5 1h1v1h-1zM13 1h2v1h-2zM0 2h2v1h-2zM4 2h2v1h-2zM14 2h1v1h-1zM0 3h6v1h-6zM14 3h1v1h-1zM0 4h1v1h-1zM2 4h2v1h-2zM5 4h1v1h-1zM13 4h2v1h-2zM0 5h1v1h-1zM2 5h2v1h-2zM5 5h1v1h-1zM12 5h2v1h-2zM0 6h2v1h-2zM4 6h2v1h-2zM11 6h2v1h-2zM1 7h4v1h-4zM6 7h7v1h-7zM2 8h10v1h-10zM2 9h10v1h-10zM2 10h10v1h-10zM2 11h2v1h-2zM5 11h4v1h-4zM10 11h2v1h-2zM2 12h2v1h-2zM5 12h1v1h-1zM8 12h1v1h-1zM10 12h2v1h-2zM2 13h2v1h-2zM5 13h1v1h-1zM8 13h1v1h-1zM10 13h2v1h-2z',
    ],
    ['#ffe066', 'M1 4h1v1h-1zM4 4h1v1h-1z'],
    ['#10141c', 'M1 5h1v1h-1zM4 5h1v1h-1z'],
    ['#ff9aa5', 'M2 6h2v1h-2z'],
    ['#2c3957', 'M2 14h2v1h-2zM5 14h1v1h-1zM8 14h1v1h-1zM10 14h2v1h-2z'],
  ],
  's:needle': [
    ['#bff0ff', 'M13 1h1v1h-1zM12 2h1v1h-1zM13 3h1v1h-1z'],
    [
      '#ffffff',
      'M14 1h1v1h-1zM14 2h1v1h-1zM12 3h1v1h-1zM11 4h1v1h-1zM10 5h1v1h-1zM9 6h1v1h-1zM8 7h1v1h-1zM7 8h1v1h-1zM6 9h1v1h-1zM5 10h1v1h-1zM4 11h1v1h-1zM3 12h1v1h-1z',
    ],
    [
      '#ffe066',
      'M6 5h1v1h-1zM4 6h2v1h-2zM7 6h1v1h-1zM10 6h1v1h-1zM3 7h1v1h-1zM5 7h3v1h-3zM9 7h1v1h-1zM11 7h1v1h-1zM3 8h2v1h-2zM6 8h1v1h-1zM8 8h4v1h-4zM2 9h1v1h-1zM4 9h2v1h-2zM7 9h2v1h-2zM10 9h2v1h-2zM2 10h3v1h-3zM6 10h1v1h-1zM8 10h5v1h-5zM1 11h1v1h-1zM3 11h1v1h-1zM5 11h4v1h-4zM10 11h1v1h-1zM12 11h2v1h-2zM1 12h2v1h-2zM4 12h1v1h-1zM6 12h1v1h-1zM8 12h4v1h-4zM13 12h1v1h-1zM2 13h4v1h-4zM7 13h3v1h-3zM11 13h2v1h-2z',
    ],
    [
      '#ffb347',
      'M6 6h1v1h-1zM4 7h1v1h-1zM10 7h1v1h-1zM5 8h1v1h-1zM3 9h1v1h-1zM9 9h1v1h-1zM12 9h1v1h-1zM7 10h1v1h-1zM2 11h1v1h-1zM9 11h1v1h-1zM11 11h1v1h-1zM5 12h1v1h-1zM7 12h1v1h-1zM12 12h1v1h-1z',
    ],
    ['#d9722b', 'M1 13h1v1h-1zM6 13h1v1h-1zM10 13h1v1h-1zM13 13h1v1h-1zM1 14h13v1h-13z'],
  ],
  's:mirror': [
    [
      '#c99a1e',
      'M5 0h5v1h-5zM3 1h2v1h-2zM10 1h2v1h-2zM2 2h1v1h-1zM12 2h1v1h-1zM2 3h1v1h-1zM12 3h1v1h-1zM1 4h1v1h-1zM13 4h1v1h-1zM1 5h1v1h-1zM13 5h1v1h-1zM1 6h1v1h-1zM13 6h1v1h-1zM1 7h1v1h-1zM13 7h1v1h-1zM2 8h1v1h-1zM12 8h1v1h-1zM2 9h1v1h-1zM12 9h1v1h-1zM3 10h2v1h-2zM10 10h2v1h-2zM5 11h5v1h-5zM6 12h1v1h-1zM8 12h1v1h-1zM6 13h1v1h-1zM8 13h1v1h-1zM6 14h1v1h-1zM8 14h1v1h-1zM7 15h1v1h-1z',
    ],
    [
      '#bff0ff',
      'M5 1h5v1h-5zM3 2h6v1h-6zM10 2h2v1h-2zM3 3h5v1h-5zM9 3h3v1h-3zM2 4h5v1h-5zM8 4h2v1h-2zM11 4h2v1h-2zM2 5h4v1h-4zM7 5h2v1h-2zM10 5h3v1h-3zM2 6h3v1h-3zM6 6h2v1h-2zM9 6h4v1h-4zM2 7h10v1h-10zM3 8h7v1h-7zM3 9h6v1h-6z',
    ],
    [
      '#ffffff',
      'M9 2h1v1h-1zM8 3h1v1h-1zM7 4h1v1h-1zM10 4h1v1h-1zM6 5h1v1h-1zM9 5h1v1h-1zM5 6h1v1h-1zM8 6h1v1h-1z',
    ],
    ['#45c8f0', 'M12 7h1v1h-1zM10 8h2v1h-2zM9 9h3v1h-3zM5 10h5v1h-5z'],
    ['#ffe066', 'M7 12h1v1h-1zM7 13h1v1h-1zM7 14h1v1h-1z'],
  ],
  's:stairs': [
    ['#ffe066', 'M13 0h1v1h-1zM12 1h3v1h-3zM11 2h5v1h-5zM13 3h1v1h-1zM13 4h1v1h-1z'],
    [
      '#45c8f0',
      'M12 5h4v1h-4zM12 6h1v1h-1zM9 7h4v1h-4zM9 8h1v1h-1zM6 9h4v1h-4zM6 10h1v1h-1zM3 11h4v1h-4zM3 12h1v1h-1zM0 13h4v1h-4zM0 14h1v1h-1z',
    ],
    [
      '#1f7fb8',
      'M13 6h3v1h-3zM13 7h3v1h-3zM10 8h6v1h-6zM10 9h6v1h-6zM7 10h9v1h-9zM7 11h9v1h-9zM4 12h12v1h-12zM4 13h12v1h-12zM1 14h15v1h-15z',
    ],
  ],
  's:anchor': [
    [
      '#e9eef5',
      'M6 0h3v1h-3zM5 1h1v1h-1zM9 1h1v1h-1zM5 2h1v1h-1zM9 2h1v1h-1zM6 3h3v1h-3zM7 4h1v1h-1zM4 5h7v1h-7zM7 6h1v1h-1zM7 7h1v1h-1zM7 8h1v1h-1zM1 9h1v1h-1zM7 9h1v1h-1zM13 9h1v1h-1zM0 10h3v1h-3zM7 10h1v1h-1zM12 10h3v1h-3zM1 11h2v1h-2zM7 11h1v1h-1zM12 11h2v1h-2zM2 12h2v1h-2zM7 12h1v1h-1zM11 12h2v1h-2zM3 13h10v1h-10zM6 14h3v1h-3z',
    ],
    ['#9aa8bd', 'M3 5h1v1h-1zM11 5h1v1h-1zM5 14h1v1h-1zM9 14h1v1h-1zM7 15h1v1h-1z'],
  ],
  's:bolt': [
    [
      '#ffe066',
      'M5 1h4v1h-4zM4 2h4v1h-4zM12 2h3v1h-3zM4 3h3v1h-3zM11 3h3v1h-3zM3 4h4v1h-4zM11 4h3v1h-3zM3 5h3v1h-3zM10 5h3v1h-3zM2 6h6v1h-6zM9 6h4v1h-4zM2 7h5v1h-5zM9 7h6v1h-6zM4 8h3v1h-3zM9 8h5v1h-5zM3 9h3v1h-3zM11 9h3v1h-3zM3 10h2v1h-2zM10 10h3v1h-3zM2 11h2v1h-2zM10 11h2v1h-2zM2 12h1v1h-1zM9 12h2v1h-2zM1 13h1v1h-1zM9 13h1v1h-1zM8 14h1v1h-1z',
    ],
  ],
  's:balance': [
    [
      '#ffe066',
      'M7 0h1v1h-1zM6 1h3v1h-3zM1 2h13v1h-13zM2 3h1v1h-1zM7 3h1v1h-1zM12 3h1v1h-1zM1 4h1v1h-1zM3 4h1v1h-1zM7 4h1v1h-1zM11 4h1v1h-1zM13 4h1v1h-1zM1 5h1v1h-1zM3 5h1v1h-1zM7 5h1v1h-1zM11 5h1v1h-1zM13 5h1v1h-1zM0 6h1v1h-1zM4 6h1v1h-1zM7 6h1v1h-1zM10 6h1v1h-1zM14 6h1v1h-1zM0 7h1v1h-1zM4 7h1v1h-1zM7 7h1v1h-1zM10 7h1v1h-1zM14 7h1v1h-1zM0 8h5v1h-5zM7 8h1v1h-1zM10 8h5v1h-5zM7 9h1v1h-1zM7 10h1v1h-1zM7 11h1v1h-1zM7 12h1v1h-1zM5 13h5v1h-5z',
    ],
    ['#c99a1e', 'M1 9h3v1h-3zM11 9h3v1h-3zM4 14h7v1h-7z'],
  ],
  's:ship': [
    [
      '#8c6a43',
      'M7 0h1v1h-1zM7 1h1v1h-1zM7 2h1v1h-1zM7 3h1v1h-1zM7 4h1v1h-1zM7 5h1v1h-1zM7 6h1v1h-1zM7 7h1v1h-1zM7 8h1v1h-1zM7 9h1v1h-1zM1 10h14v1h-14zM2 11h1v1h-1zM12 11h2v1h-2zM3 12h10v1h-10z',
    ],
    ['#ff4b5c', 'M8 1h2v1h-2z'],
    [
      '#ffffff',
      'M5 2h1v1h-1zM8 2h1v1h-1zM4 3h2v1h-2zM8 3h3v1h-3zM3 4h3v1h-3zM8 4h4v1h-4zM3 5h3v1h-3zM8 5h5v1h-5zM2 6h4v1h-4zM8 6h5v1h-5zM2 7h4v1h-4zM8 7h5v1h-5zM1 8h5v1h-5zM8 8h6v1h-6z',
    ],
    ['#d9b98c', 'M3 11h9v1h-9z'],
    [
      '#45c8f0',
      'M0 13h2v1h-2zM3 13h3v1h-3zM7 13h3v1h-3zM11 13h3v1h-3zM15 13h1v1h-1zM1 14h3v1h-3zM5 14h3v1h-3zM9 14h3v1h-3zM13 14h3v1h-3z',
    ],
    ['#bff0ff', 'M2 13h1v1h-1zM6 13h1v1h-1zM10 13h1v1h-1zM14 13h1v1h-1z'],
    [
      '#1f7fb8',
      'M0 14h1v1h-1zM4 14h1v1h-1zM8 14h1v1h-1zM12 14h1v1h-1zM1 15h2v1h-2zM5 15h3v1h-3zM10 15h3v1h-3zM15 15h1v1h-1z',
    ],
  ],
  's:pumpkin': [
    ['#1d8a55', 'M8 0h2v1h-2zM7 1h2v1h-2zM7 2h1v1h-1zM7 3h1v1h-1z'],
    [
      '#ffb347',
      'M3 3h3v1h-3zM9 3h3v1h-3zM2 4h3v1h-3zM6 4h3v1h-3zM10 4h3v1h-3zM1 5h3v1h-3zM5 5h5v1h-5zM11 5h3v1h-3zM1 6h2v1h-2zM4 6h7v1h-7zM12 6h2v1h-2zM1 7h1v1h-1zM5 7h5v1h-5zM13 7h1v1h-1zM1 8h3v1h-3zM5 8h5v1h-5zM11 8h3v1h-3zM1 9h3v1h-3zM5 9h2v1h-2zM8 9h2v1h-2zM11 9h3v1h-3zM1 10h1v1h-1zM3 10h1v1h-1zM5 10h5v1h-5zM11 10h1v1h-1zM13 10h1v1h-1zM1 11h1v1h-1zM13 11h1v1h-1zM2 12h1v1h-1zM12 12h1v1h-1zM2 13h3v1h-3zM6 13h3v1h-3zM10 13h3v1h-3zM3 14h3v1h-3zM7 14h1v1h-1zM9 14h3v1h-3z',
    ],
    [
      '#d9722b',
      'M6 3h1v1h-1zM8 3h1v1h-1zM5 4h1v1h-1zM9 4h1v1h-1zM4 5h1v1h-1zM10 5h1v1h-1zM4 8h1v1h-1zM10 8h1v1h-1zM4 9h1v1h-1zM10 9h1v1h-1zM4 10h1v1h-1zM10 10h1v1h-1zM5 13h1v1h-1zM9 13h1v1h-1zM6 14h1v1h-1zM8 14h1v1h-1z',
    ],
    [
      '#10141c',
      'M3 6h1v1h-1zM11 6h1v1h-1zM2 7h3v1h-3zM10 7h3v1h-3zM7 9h1v1h-1zM2 10h1v1h-1zM12 10h1v1h-1zM2 11h2v1h-2zM5 11h2v1h-2zM8 11h2v1h-2zM11 11h2v1h-2zM3 12h9v1h-9z',
    ],
    ['#ffe066', 'M4 11h1v1h-1zM7 11h1v1h-1zM10 11h1v1h-1z'],
  ],
  's:tree': [
    ['#ffe066', 'M7 0h1v1h-1zM6 1h3v1h-3zM7 2h1v1h-1zM8 8h1v1h-1zM4 12h1v1h-1z'],
    [
      '#3fd08a',
      'M6 3h3v1h-3zM5 4h2v1h-2zM8 4h2v1h-2zM4 5h7v1h-7zM6 6h3v1h-3zM5 7h1v1h-1zM7 7h3v1h-3zM4 8h4v1h-4zM9 8h2v1h-2zM3 9h9v1h-9zM5 10h5v1h-5zM4 11h4v1h-4zM9 11h2v1h-2zM3 12h1v1h-1zM5 12h7v1h-7zM2 13h5v1h-5zM8 13h5v1h-5z',
    ],
    ['#ff4b5c', 'M7 4h1v1h-1zM8 11h1v1h-1z'],
    ['#45c8f0', 'M6 7h1v1h-1zM7 13h1v1h-1z'],
    ['#8c6a43', 'M6 14h3v1h-3zM6 15h3v1h-3z'],
  ],
  's:pierogi': [
    [
      '#ffffff',
      'M5 1h1v1h-1zM10 1h1v1h-1zM4 2h1v1h-1zM9 2h1v1h-1zM5 3h1v1h-1zM10 3h1v1h-1zM4 8h1v1h-1zM2 12h12v1h-12z',
    ],
    [
      '#d9b98c',
      'M5 5h6v1h-6zM3 6h2v1h-2zM11 6h2v1h-2zM2 7h1v1h-1zM13 7h1v1h-1zM1 8h1v1h-1zM14 8h1v1h-1zM1 9h1v1h-1zM14 9h1v1h-1zM0 10h1v1h-1zM2 10h1v1h-1zM4 10h1v1h-1zM6 10h1v1h-1zM8 10h1v1h-1zM10 10h1v1h-1zM12 10h1v1h-1zM14 10h1v1h-1z',
    ],
    ['#ffe066', 'M5 6h6v1h-6zM3 7h10v1h-10zM2 8h2v1h-2zM5 8h9v1h-9zM2 9h12v1h-12z'],
    [
      '#8c6a43',
      'M1 10h1v1h-1zM3 10h1v1h-1zM5 10h1v1h-1zM7 10h1v1h-1zM9 10h1v1h-1zM11 10h1v1h-1zM13 10h1v1h-1zM15 10h1v1h-1z',
    ],
    ['#45c8f0', 'M1 11h14v1h-14z'],
    ['#9aa8bd', 'M4 13h8v1h-8z'],
  ],
  's:chest': [
    [
      '#ffe066',
      'M4 1h1v1h-1zM10 1h1v1h-1zM3 2h2v1h-2zM10 2h2v1h-2zM1 7h2v1h-2zM4 7h6v1h-6zM11 7h4v1h-4zM6 8h4v1h-4zM6 9h1v1h-1zM9 9h1v1h-1zM6 10h1v1h-1zM9 10h1v1h-1zM7 11h2v1h-2z',
    ],
    ['#bff0ff', 'M7 1h1v1h-1zM6 2h3v1h-3z'],
    ['#ff4b5c', 'M12 2h1v1h-1zM3 7h1v1h-1z'],
    [
      '#8c6a43',
      'M2 3h12v1h-12zM1 4h1v1h-1zM14 4h1v1h-1zM1 5h1v1h-1zM13 5h2v1h-2zM1 8h5v1h-5zM10 8h5v1h-5zM1 9h1v1h-1zM14 9h1v1h-1zM1 10h1v1h-1zM14 10h1v1h-1zM1 11h1v1h-1zM14 11h1v1h-1zM1 13h1v1h-1zM14 13h1v1h-1zM1 14h14v1h-14z',
    ],
    [
      '#d9b98c',
      'M2 4h12v1h-12zM2 5h11v1h-11zM2 9h4v1h-4zM10 9h4v1h-4zM2 10h4v1h-4zM10 10h4v1h-4zM2 11h5v1h-5zM9 11h5v1h-5zM2 13h12v1h-12z',
    ],
    ['#c99a1e', 'M1 6h14v1h-14zM1 12h14v1h-14z'],
    ['#45c8f0', 'M10 7h1v1h-1z'],
    ['#10141c', 'M7 9h2v1h-2zM7 10h2v1h-2z'],
  ],
});
const CRE = ['Krill', 'Fish', 'Squid', 'Angler', 'Mantis', 'Ammonite', 'Crystal', 'Leviathan'];
const sprSvg = (name, px, dark) =>
  `<svg class="spr" width="${px}" height="${px}" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${SPR[name].map(([c, d]) => `<path fill="${dark ? '#2c3d58' : c}" d="${d}"/>`).join('')}</svg>`;
const LV = [1, 3, 5, 10, 20, 35, 50, 75];
const pl = (n, w, ws) => `${n.toLocaleString('en')} ${n === 1 ? w : ws || w + 's'}`;
// v: the badge's value from the running totals s; f: how one level reads; vt: the current value, short
const BADGES = [
  {
    id: 'logbook',
    n: 'Logbook',
    d: 'Dives logged (not calendar days)',
    L: [10, 25, 50, 100, 200, 365, 500, 730],
    v: (s) => s.dives,
    f: (t) => pl(t, 'dive'),
  },
  {
    id: 'deep',
    n: 'Deep cutter',
    d: 'Answers worth 85 or 100, all time',
    L: [10, 25, 50, 100, 200, 350, 500, 750],
    v: (s) => s.deep,
    f: (t) => pl(t, 'deep cut'),
  },
  {
    id: 'rare',
    n: 'Rare finder',
    d: 'Answers worth 60 or more, all time',
    L: [50, 100, 200, 400, 700, 1000, 1500, 2500],
    v: (s) => s.rare,
    f: (t) => pl(t, 'answer') + ' of 60+',
  },
  {
    id: 'krill',
    n: 'Krill hunter',
    d: 'One in a krillion answers (100 points)',
    L: [1, 2, 3, 4, 5, 7, 10, 15],
    v: (s) => s.krill,
    f: (t) => pl(t, 'One in a krillion answer'),
  },
  {
    id: 'trench',
    n: 'Trench dweller',
    d: 'Dives of 450 or more',
    L: LV,
    v: (s) => s.trench,
    f: (t) => pl(t, 'dive') + ' of 450+',
  },
  {
    id: 'haul',
    n: 'Haul',
    d: 'Dives with 3 or more deep cuts',
    L: LV,
    v: (s) => s.haul,
    f: (t) => pl(t, 'dive') + ' with 3+ deep cuts',
  },
  {
    id: 'clean',
    n: 'Clean sheet',
    d: 'Dives where every round scored 60+',
    L: LV,
    v: (s) => s.clean,
    f: (t) => pl(t, 'clean sheet'),
  },
  {
    id: 'fry',
    n: 'No small fry',
    d: 'Dives where every round scored 30+',
    L: LV,
    v: (s) => s.fry,
    f: (t) => pl(t, 'dive') + ' with every round 30+',
  },
  {
    id: 'hands',
    n: 'Steady hands',
    d: 'Dives with no miss',
    L: [5, 10, 20, 35, 50, 100, 200, 365],
    v: (s) => s.nomiss,
    f: (t) => pl(t, 'dive') + ' with no miss',
  },
  {
    id: 'top10',
    n: 'Top 10%',
    d: 'Dives better than 90% of players',
    L: LV,
    v: (s) => s.top10,
    f: (t) => pl(t, 'dive') + ' better than 90%',
  },
  {
    id: 'most',
    n: 'Better than most',
    d: 'Dives better than 75% of players',
    L: LV,
    v: (s) => s.most,
    f: (t) => pl(t, 'dive') + ' better than 75%',
  },
  {
    id: 'current',
    n: 'Steady current',
    d: 'Longest run of logged dives scoring 251+ (Rare bearing or deeper)',
    L: [3, 5, 7, 10, 14, 21, 30, 45],
    v: (s) => s.bestRun,
    f: (t) => `${t} in a row`,
    vt: (v) => `best run ${v}`,
  },
  {
    id: 'bounce',
    n: 'Bounce back',
    d: 'Dives 100+ above your previous logged dive',
    L: LV,
    v: (s) => s.bounce,
    f: (t) => pl(t, 'bounce'),
  },
  {
    id: 'record',
    n: 'Record breaker',
    d: 'Dives that beat each of your previous 20 dives (counts from your 21st dive)',
    L: [1, 2, 3, 5, 8, 12, 16, 22],
    v: (s) => s.rec,
    f: (t) => pl(t, '20-dive high'),
  },
  {
    id: 'home',
    n: 'Home ground',
    d: 'Polish answers worth 85 or 100',
    L: [5, 10, 25, 50, 75, 100, 150, 200],
    v: (s) => s.home,
    f: (t) => pl(t, 'Polish deep cut'),
  },
  {
    id: 'depth',
    n: 'Depth',
    d: 'Total depth of all your dives',
    L: [100, 245.6, 400, 805, 1047, 1609, 2850, 4000],
    v: (s) => s.m / 1000,
    f: (t) => {
      const l = LANDMARKS.find((x) => x.m === Math.round(t * 1000));
      return `${t.toLocaleString('en')} km in total${l ? `, past ${l.n}` : ''}`;
    },
    vt: (v) => `${v.toLocaleString('en', { maximumFractionDigits: 1 })} km`,
  },
  {
    id: 'allround',
    n: 'All-rounder',
    d: 'Deep cuts in your weakest category',
    L: LV,
    v: (s) => Math.min(...CATS.map((c) => s.cat[c] || 0)),
    f: (t) => `${pl(t, 'deep cut')} in every category`,
  },
].concat(
  CATS.map((c) => ({
    id: 'c:' + c,
    n: c,
    cat: 1,
    d: `Deep cuts in ${c}`,
    L: LV,
    v: (s) => s.cat[c] || 0,
    f: (t) => pl(t, 'deep cut'),
  })),
);
const SECRETS = [
  {
    id: 'hattrick',
    n: 'Hat-trick',
    d: '3 deep cuts in a row in one dive',
    t: (d, P) =>
      !!P &&
      P.map((p) => (p >= 85 ? 1 : 0))
        .join('')
        .includes('111'),
  },
  {
    id: 'top1',
    n: 'Top 1%',
    d: 'A dive better than 99% of players',
    t: (d) => d.pct != null && d.pct >= 99,
  },
  {
    id: 'twins',
    n: 'Twins',
    d: 'The same score as your previous logged dive',
    t: (d, P, s) => s.prev != null && d.total === s.prev,
  },
  {
    id: 'fullhouse',
    n: 'Full house',
    d: 'All six tiers in one dive',
    t: (d, P) => P && new Set(P).size === 6,
  },
  {
    id: 'comeback',
    n: 'Comeback',
    d: 'A miss in rounds 1–3 and still 300+',
    t: (d, P) => P && P.slice(0, 3).includes(0) && d.total >= 300,
  },
  {
    id: 'escape',
    n: 'Great escape',
    d: 'A miss in rounds 1–3 and still 400+',
    t: (d, P) => P && P.slice(0, 3).includes(0) && d.total >= 400,
  },
  {
    id: 'strong',
    n: 'Strong finish',
    d: 'Rounds 6 and 7 both 85+',
    t: (d, P) => P && P[5] >= 85 && P[6] >= 85,
  },
  {
    id: 'flying',
    n: 'Flying start',
    d: 'Rounds 1–3 all 85+',
    t: (d, P) => P && P[0] >= 85 && P[1] >= 85 && P[2] >= 85,
  },
  {
    id: 'sandwich',
    n: 'Miss sandwich',
    d: 'A miss between two deep cuts',
    t: (d, P) => P && P.some((p, i) => p === 0 && P[i - 1] >= 85 && P[i + 1] >= 85),
  },
  {
    id: 'bell',
    n: 'Saved by the bell',
    d: 'The only deep cut came in round 7',
    t: (d, P) => P && P.findIndex((p) => p >= 85) === 6,
  },
  {
    id: 'coaster',
    n: 'Rollercoaster',
    d: 'Scores went up and down in turn, all 7 rounds',
    t: (d, P) => P && P.slice(2).every((p, i) => (P[i + 1] - P[i]) * (p - P[i + 1]) < 0),
  },
  {
    id: 'stuck',
    n: 'Broken record',
    d: 'The same points 5 rounds in a row',
    t: (d, P) => P && [0, 1, 2].some((i) => new Set(P.slice(i, i + 5)).size === 1),
  },
  {
    id: 'snake',
    n: 'Snake eyes',
    d: 'Two misses in a row',
    t: (d, P) => P && P.some((p, i) => p === 0 && P[i + 1] === 0),
  },
  {
    id: 'double',
    n: 'Double dip',
    d: 'At least twice the score of your previous logged dive',
    t: (d, P, s) => s.prev > 0 && d.total >= 2 * s.prev,
  },
  {
    id: 'phoenix',
    n: 'Phoenix',
    d: '400+ right after a dive below 200',
    t: (d, P, s) => s.prev != null && s.prev < 200 && d.total >= 400,
  },
  {
    id: 'bullseye',
    n: 'Bullseye',
    d: 'Exactly 300, 400 or 500 points',
    t: (d) => [300, 400, 500].includes(d.total),
  },
  {
    id: 'friday',
    n: 'Black cat',
    d: 'A dive on Friday the 13th',
    t: (d) => dateOf(d.day).getUTCDay() === 5 && dateOf(d.day).getUTCDate() === 13,
  },
  {
    id: 'needle',
    n: 'Needle in a haystack',
    d: 'A scoring answer with fewer than 100 picks',
    t: (d, P) => P && d.rounds.some((r) => r.p > 0 && r.picks != null && r.picks < 100),
  },
  {
    id: 'mirror',
    n: 'Mirror, mirror',
    d: 'Round scores that read the same both ways',
    t: (d, P) => P && P.every((p, i) => p === P[6 - i]),
  },
  {
    id: 'stairs',
    n: 'Stairway up',
    d: 'No round scored less than the one before',
    t: (d, P) => P && P.every((p, i) => !i || p >= P[i - 1]),
  },
  {
    id: 'anchor',
    n: 'Dropped anchor',
    d: 'No round scored more than the one before',
    t: (d, P) => P && P.every((p, i) => !i || p <= P[i - 1]),
  },
  {
    id: 'bolt',
    n: 'Lightning strikes twice',
    d: 'Two One in a krillion answers in one dive',
    t: (d, P) => P && P.filter((p) => p === 100).length >= 2,
  },
  {
    id: 'balance',
    n: 'Perfectly balanced',
    d: 'Better than exactly 50% of players',
    t: (d) => d.pct === 50,
  },
  {
    id: 'ship',
    n: 'Seven seas',
    d: 'Seven rounds from seven different categories',
    t: (d, P) => P && new Set(d.rounds.map((r) => r.cat)).size === 7,
  },
  {
    id: 'pumpkin',
    n: 'Trick or treat',
    d: 'A dive on Halloween',
    t: (d) => dateOf(d.day).getUTCMonth() === 9 && dateOf(d.day).getUTCDate() === 31,
  },
  {
    id: 'tree',
    n: 'Under the tree',
    d: 'A dive between 24 and 26 December',
    t: (d) =>
      dateOf(d.day).getUTCMonth() === 11 && [24, 25, 26].includes(dateOf(d.day).getUTCDate()),
  },
  {
    id: 'pierogi',
    n: 'Pierogi party',
    d: '3 Polish answers in one dive',
    t: (d, P) => P && d.rounds.filter((r) => r.pl).length >= 3,
  },
  {
    id: 'chest',
    n: 'Treasure chest',
    d: '4 deep cuts in one dive',
    t: (d, P) => P && P.filter((p) => p >= 85).length >= 4,
  },
];
// what in a dive earned a badge: r = the rounds that did it, t = a line for things that aren't answers; s has the dive before (pd) and the scores before (tot)
const ALL7 = [0, 1, 2, 3, 4, 5, 6],
  rIdx = (d, f) => (d.rounds || []).map((r, i) => (f(r, i) ? i : -1)).filter((i) => i >= 0),
  runOf = (P, ok, n) => {
    const o = [];
    for (let i = 0; i < P.length;) {
      let j = i;
      while (j < P.length && ok(P[j], P[i])) j++;
      if (j - i >= n) for (let k = i; k < j; k++) o.push(k);
      i = Math.max(j, i + 1);
    }
    return o;
  };
const SEC_WHY = {
  hattrick: (d, P) => ({ r: runOf(P, (p) => p >= 85, 3) }),
  top1: (d) => ({ t: `${d.total} points, better than ${d.pct}% of players` }),
  twins: (d, P, s) => ({ t: `${d.total} points, the same as on ${fmtDate(s.pd.day)}` }),
  fullhouse: () => ({ r: ALL7 }),
  comeback: (d, P) => ({
    r: rIdx(d, (r, i) => i < 3 && r.p === 0),
    t: `and still ${d.total} points`,
  }),
  escape: (d, P) => ({
    r: rIdx(d, (r, i) => i < 3 && r.p === 0),
    t: `and still ${d.total} points`,
  }),
  strong: () => ({ r: [5, 6] }),
  flying: () => ({ r: [0, 1, 2] }),
  sandwich: (d, P) => ({
    r: ALL7.filter((i) =>
      [i - 1, i, i + 1].some((m) => P[m] === 0 && P[m - 1] >= 85 && P[m + 1] >= 85),
    ),
  }),
  bell: () => ({ r: [6] }),
  coaster: () => ({ r: ALL7 }),
  stuck: (d, P) => ({ r: runOf(P, (p, q) => p === q, 5) }),
  snake: (d, P) => ({ r: runOf(P, (p) => p === 0, 2) }),
  double: (d, P, s) => ({ t: `${d.total} points, after ${s.prev} on ${fmtDate(s.pd.day)}` }),
  phoenix: (d, P, s) => ({ t: `${d.total} points, after ${s.prev} on ${fmtDate(s.pd.day)}` }),
  bullseye: (d) => ({ t: `Exactly ${d.total} points` }),
  friday: (d) => ({ t: `${d.total} points that day` }),
  needle: (d) => ({
    r: rIdx(d, (r) => r.p > 0 && r.picks != null && r.picks < 100),
    x: (r) => pl(r.picks, 'pick'),
  }),
  mirror: () => ({ r: ALL7 }),
  stairs: () => ({ r: ALL7 }),
  anchor: () => ({ r: ALL7 }),
  bolt: (d, P) => ({ r: rIdx(d, (r) => r.p === 100) }),
  balance: (d) => ({ t: `${d.total} points, better than ${d.pct}% of players` }),
  ship: () => ({ r: ALL7, x: (r) => r.cat }),
  pumpkin: (d) => ({ t: `${d.total} points that day` }),
  tree: (d) => ({ t: `${d.total} points that day` }),
  pierogi: (d) => ({ r: rIdx(d, (r) => r.pl) }),
  chest: (d) => ({ r: rIdx(d, (r) => r.p >= 85) }),
};
// badges with levels: null when the dive didn't count; logbook, depth and runs of dives have no answers to show
const some = (r) => (r.length ? { r } : null),
  BDG_WHY = {
    deep: (d) => some(rIdx(d, (r) => r.p >= 85)),
    rare: (d) => some(rIdx(d, (r) => r.p >= 60)),
    krill: (d) => some(rIdx(d, (r) => r.p === 100)),
    home: (d) => some(rIdx(d, (r) => r.pl && r.p >= 85)),
    trench: (d, P) => (d.total >= 450 ? { t: `${d.total} points`, r: P ? ALL7 : [] } : null),
    haul: (d, P) =>
      P && P.filter((p) => p >= 85).length >= 3 ? { r: rIdx(d, (r) => r.p >= 85) } : null,
    clean: (d, P) => (P && Math.min(...P) >= 60 ? { r: ALL7 } : null),
    fry: (d, P) => (P && Math.min(...P) >= 30 ? { r: ALL7 } : null),
    hands: (d, P) => (P && !P.includes(0) ? { r: ALL7 } : null),
    top10: (d) =>
      d.pct != null && d.pct >= 90
        ? { t: `${d.total} points, better than ${d.pct}% of players` }
        : null,
    most: (d) =>
      d.pct != null && d.pct >= 75
        ? { t: `${d.total} points, better than ${d.pct}% of players` }
        : null,
    bounce: (d, P, s) =>
      s.prev != null && d.total - s.prev >= 100
        ? { t: `${d.total} points, up ${d.total - s.prev} from ${s.prev} on ${fmtDate(s.pd.day)}` }
        : null,
    record: (d, P, s) =>
      s.tot.length >= 20 && d.total > Math.max(...s.tot.slice(-20))
        ? {
            t: `${d.total} points; the best of the 20 dives before was ${Math.max(...s.tot.slice(-20))}`,
          }
        : null,
  };
// every dive that earned it, oldest first
function badgeHits(id) {
  const sec = SECRETS.find((x) => x.id === id && BDG.sec[id]),
    cat = id.startsWith('c:') ? id.slice(2) : null,
    f = sec ? null : cat ? (d) => some(rIdx(d, (r) => r.cat === cat && r.p >= 85)) : BDG_WHY[id],
    out = [];
  if (!sec && !f) return out;
  const s = { prev: null, pd: null, tot: [] };
  for (const d of sorted()) {
    const P = full(d) ? d.rounds.map((r) => r.p) : null,
      h = sec
        ? sec.t(d, P, s)
          ? SEC_WHY[id](d, P, s)
          : null
        : cat || ['deep', 'rare', 'krill', 'home'].includes(id)
          ? P
            ? f(d, P, s)
            : null
          : f(d, P, s);
    if (h) out.push({ d, ...h });
    s.prev = d.total;
    s.pd = d;
    s.tot.push(d.total);
  }
  return out;
}
let bhL = [],
  bhI = 0;
const bhBody = () => {
  const h = bhL[bhI],
    d = h.d;
  return `<div class="bhd"><button class="lnk" data-day="${d.day}">${dayDate(d.day)}</button></div>${(
    h.r || []
  )
    .map((i) => {
      const r = d.rounds[i];
      return `<div class="bha"><span class="bhq">Round ${i + 1} · ${esc(r.q)}</span><span class="bhr">${tierDot(r.p)}<b>${esc(r.a) || 'No answer'}</b>${h.x ? `<span class="muted">${esc(h.x(r))}</span>` : ''}</span><span class="bhp">${r.p}</span></div>`;
    })
    .join('')}${h.t ? `<p style="margin:6px 0 0">${esc(h.t)}</p>` : ''}`;
};
const bhNav = () => {
  $('bhN').textContent = bhL.length > 1 ? `${bhL.length - bhI} of ${bhL.length}` : '';
  $('bhOld').disabled = bhI < 1;
  $('bhNew').disabled = bhI >= bhL.length - 1;
};
function bhBox(id, open) {
  bhL = badgeHits(id);
  bhI = bhL.length - 1;
  if (!bhL.length) return '';
  const ans = bhL.some((h) => h.r && h.r.length),
    nav = `<div class="row bhnav${bhL.length > 1 ? '' : ' hidden'}"><button class="o" id="bhOld" aria-label="Earlier dive">← Earlier</button><span class="muted" id="bhN" aria-live="polite"></span><button class="o" id="bhNew" aria-label="Later dive">Later →</button></div>`;
  return open
    ? `<div class="bhx"><h3 class="bh">What earned it</h3><div id="bhBody">${bhBody()}</div>${nav}</div>`
    : `<details class="bhx"><summary><b>${ans ? 'Answers that counted' : 'Dives that counted'}</b><span class="muted">${pl(bhL.length, 'dive')}</span></summary><div id="bhBody">${bhBody()}</div>${nav}</details>`;
}
const secIcon = (name) => {
  const s = SECRETS.find((x) => x.n === name);
  return s ? 's:' + s.id : null;
};
const BADGE_TOTAL = BADGES.length + SECRETS.length,
  LEVEL_TOTAL = BADGES.length * 8;
// walks the log in day order; for each level, the first dive that reached it
function badgeEval(days) {
  const s = {
    dives: 0,
    deep: 0,
    rare: 0,
    krill: 0,
    trench: 0,
    haul: 0,
    clean: 0,
    fry: 0,
    nomiss: 0,
    top10: 0,
    most: 0,
    run: 0,
    bestRun: 0,
    bounce: 0,
    rec: 0,
    home: 0,
    m: 0,
    cat: {},
    prev: null,
    tot: [],
  };
  const at = {},
    val = {},
    sec = {};
  BADGES.forEach((b) => (at[b.id] = []));
  for (const d of days) {
    const full = d.rounds && d.rounds.length === 7,
      P = full ? d.rounds.map((r) => r.p) : null;
    SECRETS.forEach((x) => {
      if (!sec[x.id] && x.t(d, P, s)) sec[x.id] = d.day;
    });
    s.dives++;
    s.m += d.total * 10;
    if (d.total >= 450) s.trench++;
    if (d.pct != null) {
      if (d.pct >= 90) s.top10++;
      if (d.pct >= 75) s.most++;
    }
    s.run = d.total >= 251 ? s.run + 1 : 0;
    s.bestRun = Math.max(s.bestRun, s.run);
    if (s.prev != null && d.total - s.prev >= 100) s.bounce++;
    if (s.tot.length >= 20 && d.total > Math.max(...s.tot.slice(-20))) s.rec++;
    if (full) {
      const dc = P.filter((p) => p >= 85).length;
      s.deep += dc;
      s.rare += P.filter((p) => p >= 60).length;
      s.krill += P.filter((p) => p === 100).length;
      if (dc >= 3) s.haul++;
      if (Math.min(...P) >= 60) s.clean++;
      if (Math.min(...P) >= 30) s.fry++;
      if (!P.includes(0)) s.nomiss++;
      d.rounds.forEach((r) => {
        if (r.p >= 85) {
          s.cat[r.cat] = (s.cat[r.cat] || 0) + 1;
          if (r.pl) s.home++;
        }
      });
    }
    s.prev = d.total;
    s.tot.push(d.total);
    BADGES.forEach((b) => {
      const v = b.v(s),
        a = at[b.id];
      while (a.length < 8 && v >= b.L[a.length]) a.push(d.day);
    });
  }
  BADGES.forEach((b) => (val[b.id] = b.v(s)));
  const list = BADGES.map((b) => ({ b, lvl: at[b.id].length, at: at[b.id], val: val[b.id] }));
  const lvls = list.reduce((a, x) => a + x.lvl, 0),
    got = list.filter((x) => x.lvl).length + Object.keys(sec).length;
  return { list, sec, got, lvls };
}
const bdgVal = (x, v) =>
  x.b.vt ? x.b.vt(v) : Number(v).toLocaleString('en', { maximumFractionDigits: 1 });
const nxVal = (x) => {
  const n = (v) => Number(v).toLocaleString('en', { maximumFractionDigits: 1 });
  return `${n(x.val)} / ${n(x.b.L[x.lvl])}${x.b.id === 'depth' ? ' km' : ''}`;
};
function bdgProg(x) {
  if (x.lvl >= 8) return 100;
  const lo = x.lvl ? x.b.L[x.lvl - 1] : 0,
    hi = x.b.L[x.lvl];
  return Math.max(0, Math.min(100, ((x.val - lo) / (hi - lo)) * 100));
}
function bdgRow(x) {
  const nx = x.lvl < 8;
  return `<button class="brow" data-b="${esc(x.b.id)}"><span class="bsq md">${sprSvg(CRE[Math.max(0, x.lvl - 1)], 32, !x.lvl)}</span><span class="bri"><span class="row" style="justify-content:space-between;gap:8px;flex-wrap:nowrap"><b>${esc(x.b.n)}</b><span class="muted" style="font-size:calc(12px*var(--fs,1));white-space:nowrap">${nx ? esc(nxVal(x)) : 'all 8 levels'}</span></span><span class="muted" style="font-size:calc(12px*var(--fs,1))">${x.lvl ? `${CRE[x.lvl - 1]} · level ${x.lvl} of 8` : 'No level yet'}${nx ? ` · next: ${esc(x.b.f(x.b.L[x.lvl]))}` : ''}</span>${nx ? `<span class="bar" style="max-width:none;margin:4px 0 0;height:4px"><i style="width:${r0(bdgProg(x))}%"></i></span>` : ''}</span></button>`;
}
let BDG = null;
const bdgCountTxt = (E) => `${E.got} of ${BADGE_TOTAL} badges · ${E.lvls} of ${LEVEL_TOTAL} levels`;
// dashboard: a short summary; the full list is on its own page
function renderBadges(days) {
  const E = badgeEval(days);
  BDG = E;
  $('bdgCount').textContent = '· ' + bdgCountTxt(E);
  const recent = [];
  E.list.forEach((x) => x.at.forEach((d, i) => recent.push({ x, i, d })));
  SECRETS.forEach((z) => {
    if (E.sec[z.id]) recent.push({ z, x: { b: { id: 's:' + z.id } }, i: 8, d: E.sec[z.id] });
  });
  recent.sort((a, b) => b.d - a.d || b.i - a.i);
  const seen = new Set(),
    last = recent.filter((r) => !seen.has(r.x.b.id) && seen.add(r.x.b.id)).slice(0, 3);
  const next = E.list
    .filter((x) => x.lvl < 8 && x.val > 0)
    .map((x) => ({ x, f: x.val / x.b.L[x.lvl] }))
    .sort((a, b) => b.f - a.f)
    .slice(0, 3);
  $('badges').innerHTML =
    `${last.length ? `<h3 class="bh" style="margin-top:0">Latest earned</h3>${last.map((r) => (r.z ? `<button class="brow" data-s="${r.z.id}"><span class="bsq md">${sprSvg('s:' + r.z.id, 32)}</span><span class="bri"><b>${esc(r.z.n)}</b><span class="muted" style="font-size:calc(12px*var(--fs,1))">Secret · ${esc(r.z.d)} · dive #${r.d}</span></span></button>` : `<button class="brow" data-b="${esc(r.x.b.id)}"><span class="bsq md">${sprSvg(CRE[r.i], 32)}</span><span class="bri"><b>${esc(r.x.b.n)}</b><span class="muted" style="font-size:calc(12px*var(--fs,1))">${CRE[r.i]} · ${esc(r.x.b.f(r.x.b.L[r.i]))} · dive #${r.d}</span></span></button>`)).join('')}` : '<p class="muted" style="margin:0">Your first badges come with your first dives.</p>'}
    ${next.length ? `<h3 class="bh">Next up</h3>${next.map(({ x }) => bdgRow(x)).join('')}` : ''}`;
}
function renderBadgePage() {
  const E = badgeEval(sorted());
  BDG = E;
  $('bdgCount2').textContent = bdgCountTxt(E);
  const main = E.list.filter((x) => !x.b.cat),
    cats = E.list.filter((x) => x.b.cat);
  $('bdgPage').innerHTML =
    `<p class="muted" style="margin:0 0 10px;font-size:calc(13px*var(--fs,1))">Each badge grows through 8 creatures. Your whole log counts. <span class="tw">Tap</span> a badge to see its levels.</p>
    <div class="ladder" aria-label="Badge levels">${CRE.map((c, i) => `<span>${sprSvg(c, 28)}${i + 1} ${c}</span>`).join('')}</div>
    <h3 class="bh">How you play</h3><div class="blist">${main.map(bdgRow).join('')}</div>
    <h3 class="bh">Deep cuts by category</h3><div class="blist">${cats.map(bdgRow).join('')}</div>
    <h3 class="bh">Secret <span style="font-weight:400">· ${Object.keys(E.sec).length} of ${SECRETS.length} found</span></h3><div class="sgrid">${SECRETS.filter(
      (s) => E.sec[s.id],
    )
      .map(
        (s) =>
          `<button class="stile got" data-s="${s.id}" title="${esc(s.d)}"><span class="bsq md">${sprSvg('s:' + s.id, 32)}</span><span>${esc(s.n)}</span></button>`,
      )
      .join('')}${SECRETS.filter((s) => !E.sec[s.id])
      .map(
        (s) =>
          `<button class="stile" data-s="${s.id}" aria-label="Hidden secret badge"><span class="bsq md">?</span></button>`,
      )
      .join('')}</div>`;
}
const bdgClick = (e) => {
  const t = e.target.closest('[data-b],[data-s]');
  if (!t || !BDG) return;
  if (t.dataset.b) openBadge(t.dataset.b);
  else openSecret(t.dataset.s);
};
$('badges').addEventListener('click', bdgClick);
$('bdgPage').addEventListener('click', bdgClick);
$('bdgAll').onclick = () => showView('badges');
$('bdgBack').onclick = () => showView('dash');
let bdgShareFn = null;
function openBadge(id) {
  const x = BDG.list.find((y) => y.b.id === id);
  if (!x) return;
  const b = x.b;
  $('bdgBody').innerHTML =
    `<div class="row" style="gap:14px;flex-wrap:nowrap;align-items:center"><span class="bsq">${sprSvg(CRE[Math.max(0, x.lvl - 1)], 48, !x.lvl)}</span><div><h2 id="bdgTitle" style="margin:0;font-size:calc(18px*var(--fs,1))">${esc(b.n)}</h2><div class="muted">${x.lvl ? `${CRE[x.lvl - 1]} · level ${x.lvl} of 8` : 'No level yet'}</div><div class="muted">${esc(b.d)}</div></div></div>
    ${bhBox(id, false)}<div style="margin-top:12px">${b.L.map((t, i) => `<div class="blv"><span class="bsq sm">${sprSvg(CRE[i], 24, i >= x.lvl)}</span><span><b>${CRE[i]}</b> · ${esc(b.f(t))}</span><span class="muted" style="white-space:nowrap">${i < x.lvl ? `<button class="lnk" data-day="${x.at[i]}">dive #${x.at[i]}</button>` : i === x.lvl ? esc(bdgVal(x, x.val)) + ' now' : ''}</span></div>`).join('')}</div>
    ${x.lvl < 8 ? `<div class="bar" style="max-width:none;margin:8px 0 4px"><i style="width:${r0(bdgProg(x))}%"></i></div>` : ''}`;
  if ($('bhN')) bhNav();
  bdgShareFn = x.lvl
    ? () =>
        openBadgeShare({
          n: b.n,
          c: CRE[x.lvl - 1],
          l: x.lvl,
          txt: b.f(b.L[x.lvl - 1]),
          day: x.at[x.lvl - 1],
        })
    : null;
  $('bdgShare').classList.toggle('hidden', !x.lvl);
  showModal('bdgModal');
}
function openSecret(id) {
  const s = SECRETS.find((y) => y.id === id),
    day = BDG.sec[id];
  $('bdgBody').innerHTML = day
    ? `<div class="row" style="gap:14px;flex-wrap:nowrap"><span class="bsq">${sprSvg('s:' + id, 48)}</span><div><h2 id="bdgTitle" style="margin:0;font-size:calc(18px*var(--fs,1))">${esc(s.n)}</h2><div class="muted">Secret badge · ${esc(s.d)}</div><div>First on <button class="lnk" data-day="${day}">dive #${day}</button></div></div></div>${bhBox(id, true)}`
    : `<h2 id="bdgTitle" style="margin:0 0 6px;font-size:calc(18px*var(--fs,1))">Secret badge</h2><p class="muted" style="margin:0">This one stays hidden until you earn it. Keep diving.</p>`;
  if (day && $('bhN')) bhNav();
  bdgShareFn = day ? () => openBadgeShare({ n: s.n, c: null, l: 0, txt: s.d, day }) : null;
  $('bdgShare').classList.toggle('hidden', !day);
  showModal('bdgModal');
}
$('bdgBody').addEventListener('click', (e) => {
  const mv = e.target.closest('#bhOld,#bhNew');
  if (mv) {
    bhI = Math.max(0, Math.min(bhL.length - 1, bhI + (mv.id === 'bhNew' ? 1 : -1)));
    bhNav();
    morph($('bhBody'), () => {
      $('bhBody').innerHTML = bhBody();
    });
    return;
  }
  const t = e.target.closest('[data-day]');
  if (!t) return;
  hideModal('bdgModal');
  openDay(+t.dataset.day);
});
$('bdgClose').onclick = () => hideModal('bdgModal');
$('bdgModal').addEventListener('click', (e) => {
  if (e.target.id === 'bdgModal') hideModal('bdgModal');
});
$('bdgShare').onclick = () => {
  const f = bdgShareFn;
  hideModal('bdgModal');
  if (f) f();
};
// levels and secrets that a save added, for the line under Save
function badgeGains(pre, post) {
  const out = [];
  post.list.forEach((x, i) => {
    const p = pre.list[i].lvl;
    if (x.lvl > p)
      out.push({
        k: 'b:' + x.b.id,
        n: x.b.n,
        c: CRE[x.lvl - 1],
        txt: `is now ${CRE[x.lvl - 1]} (level ${x.lvl}) · ${x.b.f(x.b.L[x.lvl - 1])}`,
      });
  });
  SECRETS.forEach((s) => {
    if (post.sec[s.id] && !pre.sec[s.id])
      out.push({
        k: 's:' + s.id,
        n: s.n,
        c: null,
        ic: 's:' + s.id,
        txt: `secret · ${s.d.charAt(0).toLowerCase() + s.d.slice(1)}`,
      });
  });
  return out;
}
// new badges after a save: pop-ups at the bottom, the next one half a second later above the last; they fade after a few seconds,
// hovering or focusing pauses the whole stack, a tap or click opens the badges page at that badge
let bpGen = 0,
  bpTimer = 0,
  bpLeft = 0,
  bpStart = 0,
  bpHold = false;
function showGains(g) {
  const box = $('bdgPop'),
    gen = ++bpGen;
  clearTimeout(bpTimer);
  bpHold = false;
  if (!g.length && box.children.length && !REDUCED()) {
    box.querySelectorAll('.bp').forEach((e) => e.classList.add('out'));
    setTimeout(() => {
      if (gen === bpGen) box.innerHTML = '';
    }, 420);
  } else box.innerHTML = '';
  $('newBadges').classList.add('hidden');
  if (!g.length) {
    $('savedNext').classList.add('hidden');
    return;
  }
  const MAX = 4,
    show = g.slice(0, MAX),
    more = g.length - show.length,
    gap = REDUCED() ? 0 : 500;
  const html = show.map(
    (x) =>
      `<button class="bp" type="button" data-k="${esc(x.k || '')}"><span class="bsq sm">${sprSvg(x.c || x.ic, 24)}</span><span><span class="bpt">${x.c ? 'New badge level' : 'Secret badge'}</span><b>${esc(x.n)}</b><span class="bps">${esc(x.txt)}</span></span></button>`,
  );
  if (more)
    html.push(
      `<button class="bp more" type="button" data-k="${esc(g.map((x) => x.k || '').join(' '))}">+${more} more new badge${more > 1 ? 's' : ''} · see all</button>`,
    );
  html.forEach((h, i) =>
    setTimeout(() => {
      if (gen === bpGen) box.insertAdjacentHTML('beforeend', h);
    }, i * gap),
  );
  bpLeft = 4500 + html.length * 1300 + (html.length - 1) * gap;
  bpStart = Date.now();
  bpTimer = setTimeout(() => bpEnd(gen), bpLeft);
}
function bpEnd(gen) {
  if (gen !== bpGen) return;
  const g2 = ++bpGen,
    box = $('bdgPop');
  clearTimeout(bpTimer);
  box.querySelectorAll('.bp').forEach((e) => e.classList.add('out'));
  setTimeout(
    () => {
      if (g2 === bpGen) box.innerHTML = '';
    },
    REDUCED() ? 0 : 420,
  );
}
function bpPause() {
  if (bpHold) return;
  bpHold = true;
  clearTimeout(bpTimer);
  bpLeft = Math.min(4000, Math.max(1500, bpLeft - (Date.now() - bpStart)));
}
function bpResume() {
  if (!bpHold) return;
  bpHold = false;
  bpStart = Date.now();
  const gen = bpGen;
  bpTimer = setTimeout(() => bpEnd(gen), bpLeft);
}
$('bdgPop').addEventListener('mouseenter', bpPause);
$('bdgPop').addEventListener('mouseleave', bpResume);
$('bdgPop').addEventListener('focusin', bpPause);
$('bdgPop').addEventListener('focusout', bpResume);
$('bdgPop').addEventListener('click', (e) => {
  const b = e.target.closest('.bp');
  if (!b) return;
  bpHold = false;
  bpEnd(bpGen);
  showView('badges');
  markBadges((b.dataset.k || '').split(' '));
});
// highlights badges on the badges page for a few seconds, with the first one in the middle of the screen; "+N more" marks everything the save earned
let hitTimer = 0;
function markBadges(keys) {
  clearTimeout(hitTimer);
  const L = [...document.querySelectorAll('#bdgPage [data-b],#bdgPage [data-s]')],
    H = L.filter((e) => keys.includes(e.dataset.b ? 'b:' + e.dataset.b : 's:' + e.dataset.s));
  L.forEach((e) => e.classList.remove('hit'));
  if (!H.length) return;
  H.forEach((e) => e.classList.add('hit'));
  const r = H[0].getBoundingClientRect();
  window.scrollTo(0, Math.max(0, scrollY + r.top + r.height / 2 - innerHeight / 2));
  H[0].focus({ preventScroll: true });
  hitTimer = setTimeout(() => H.forEach((e) => e.classList.remove('hit')), 6000);
}

/* ---------- goals (off until one is added; kept on this device) ---------- */
const GOAL_KEY = KEY + '-goals';
const GOAL_T = {
  avg: 'Average for a month',
  rate: 'Deep-cut rate for a month',
  dive: 'A dive of a set score',
  run: 'A run of Rare-or-deeper dives',
};
function goalsGet() {
  try {
    const g = JSON.parse(localStorage.getItem(GOAL_KEY));
    return Array.isArray(g)
      ? g.filter((x) => x && GOAL_T[x.t] && Number.isFinite(+x.v) && Number.isFinite(+x.s))
      : [];
  } catch (_) {
    return [];
  }
}
function goalsSet(g) {
  if (DEMO) return;
  try {
    localStorage.setItem(GOAL_KEY, JSON.stringify(g));
  } catch (_) {}
}
const monthName = (n) =>
  dateOf(n).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
function goalState(g, days) {
  const now = todayNum() ?? days.at(-1)?.day ?? g.s;
  if (g.t === 'avg' || g.t === 'rate') {
    const ym = ymOf(g.s),
      md = days.filter((d) => ymOf(d.day) === ym),
      over = ymOf(now) > ym;
    const title = g.t === 'avg' ? `Average ${g.v}+` : `Deep-cut rate ${g.v}%+`,
      when = ymOf(now) === ym ? 'this month' : `in ${monthName(g.s)}`;
    if (g.t === 'avg') {
      if (!md.length)
        return {
          title,
          when,
          cur: '–',
          pct: 0,
          ok: false,
          note: 'No dives logged this month yet.',
          over,
        };
      const c = mean(md.map((d) => d.total));
      return {
        title,
        when,
        cur: r0(c),
        pct: Math.min(100, (c / g.v) * 100),
        ok: c >= g.v,
        over,
        note:
          c >= g.v
            ? `${r0(c - g.v)} above your target ${over ? 'at the end' : 'so far'}.`
            : `${r0(g.v - c)} to go on your average${over ? ' when the month ended' : ''}.`,
      };
    }
    const R = md.filter((d) => d.rounds && d.rounds.length === 7).flatMap((d) => d.rounds);
    if (!R.length)
      return {
        title,
        when,
        cur: '–',
        pct: 0,
        ok: false,
        note: 'No answers logged this month yet.',
        over,
      };
    const dc = R.filter((r) => r.p >= 85).length,
      c = (dc / R.length) * 100;
    return {
      title,
      when,
      cur: r0(c) + '%',
      pct: Math.min(100, (c / g.v) * 100),
      ok: c >= g.v,
      over,
      note: `${dc} of ${R.length} answers scored 85+.`,
    };
  }
  const ds = days.filter((d) => d.day >= g.s);
  if (g.t === 'dive') {
    const hit = ds.find((d) => d.total >= g.v),
      b = ds.length ? Math.max(...ds.map((d) => d.total)) : 0;
    return {
      title: `A ${g.v}+ dive`,
      when: `since ${fmtShort(g.s)}`,
      cur: hit ? `#${hit.day} ✓` : ds.length ? `best ${b}` : '–',
      pct: hit ? 100 : Math.min(100, (b / g.v) * 100),
      ok: !!hit,
      note: hit
        ? `Done with ${hit.total} on dive #${hit.day}.`
        : ds.length
          ? `${g.v - b} points to go on your best since then.`
          : 'Counts dives from the day you set it.',
    };
  }
  let run = 0,
    best = 0,
    hitDay = null;
  ds.forEach((d) => {
    run = d.total >= 251 ? run + 1 : 0;
    if (run > best) best = run;
    if (!hitDay && run >= g.v) hitDay = d.day;
  });
  return {
    title: `${g.v} Rare-or-deeper dives in a row`,
    when: `since ${fmtShort(g.s)}`,
    cur: hitDay ? `#${hitDay} ✓` : `run ${run}`,
    pct: hitDay ? 100 : Math.min(100, (run / g.v) * 100),
    ok: !!hitDay,
    note: hitDay
      ? `Done on dive #${hitDay}.`
      : `Logged dives scoring 251+; your current run is ${run}${best > run ? `, best since then ${best}` : ''}.`,
  };
}
function renderGoals(days) {
  const G = goalsGet();
  $('goals').innerHTML = G.length
    ? G.map((g, i) => {
        const s = goalState(g, days);
        return `<div class="goal"><div class="row" style="justify-content:space-between;gap:8px;flex-wrap:nowrap"><span><b>${esc(s.title)}</b> ${esc(s.when)}</span><span style="white-space:nowrap;font-weight:600;color:${s.ok ? 'var(--good)' : 'var(--sub)'}">${esc(s.cur)}${s.ok && !/✓/.test(s.cur) ? ' ✓' : ''}</span></div>
    <div class="bar" style="max-width:none;margin:6px 0 4px;height:8px"><i style="width:${r0(s.pct)}%;${s.ok ? 'background:var(--good)' : ''}"></i></div>
    <div class="row" style="justify-content:space-between;gap:8px;flex-wrap:nowrap"><span class="muted" style="font-size:calc(12px*var(--fs,1))">${esc(s.note)}</span><button class="lnk" data-gdel="${i}" style="font-size:calc(12px*var(--fs,1));flex:none">Remove</button></div></div>`;
      }).join('')
    : `<p class="muted" style="margin:0">No goals yet. Add one to track a target of your own. Goals look at averages, rates and single dives, never at how many days you played.</p>`;
  $('goalAdd').classList.toggle(
    'hidden',
    G.length >= 4 || !$('goalForm').classList.contains('hidden'),
  );
}
function goalHint(t, days) {
  const tot = days.map((d) => d.total),
    best = tot.length ? Math.max(...tot) : 0,
    avg = tot.length ? mean(tot) : 300;
  return {
    avg: {
      v: Math.min(700, Math.ceil((avg + 20) / 10) * 10),
      min: 5,
      max: 700,
      step: 5,
      lab: 'Target average',
      suf: '',
    },
    rate: { v: 25, min: 1, max: 100, step: 1, lab: 'Target share of answers at 85+', suf: '%' },
    dive: {
      v: Math.min(700, Math.ceil((best + 5) / 10) * 10),
      min: 5,
      max: 700,
      step: 5,
      lab: 'Score to reach',
      suf: '',
    },
    run: { v: 5, min: 2, max: 60, step: 1, lab: 'Dives in a row', suf: '' },
  }[t];
}
function openGoalForm() {
  const days = sorted(),
    f = $('goalForm');
  f.classList.remove('hidden');
  $('goalAdd').classList.add('hidden');
  f.innerHTML = `<div class="gform"><label class="muted" style="font-size:calc(13px*var(--fs,1))">Goal<br><select id="gType">${Object.entries(
    GOAL_T,
  )
    .map(([k, v]) => `<option value="${k}">${esc(v)}</option>`)
    .join('')}</select></label>
    <label class="muted" style="font-size:calc(13px*var(--fs,1))"><span id="gLab"></span><br><input type="number" id="gVal" inputmode="numeric" style="width:110px"> <span id="gSuf"></span></label>
    <p class="muted" id="gHelp" style="margin:0;font-size:calc(12px*var(--fs,1))"></p><div class="row"><button class="b" id="gOk">Add goal</button><button class="o" id="gCancel">Cancel</button></div><div id="gMsg" class="msg" style="margin:0"></div></div>`;
  const upd = () => {
    const t = $('gType').value,
      h = goalHint(t, days);
    $('gLab').textContent = h.lab;
    $('gSuf').textContent = h.suf;
    Object.assign($('gVal'), { value: h.v, min: h.min, max: h.max, step: h.step });
    $('gHelp').textContent = {
      avg: `For ${monthName(todayNum() ?? days.at(-1)?.day ?? BASE_DAY)}.`,
      rate: `For ${monthName(todayNum() ?? days.at(-1)?.day ?? BASE_DAY)}.`,
      dive: 'Counts dives from today on.',
      run: 'Logged dives scoring 251 or more, from today on.',
    }[t];
    $('gMsg').textContent = '';
  };
  $('gType').onchange = upd;
  upd();
  $('gCancel').onclick = () => {
    f.classList.add('hidden');
    f.innerHTML = '';
    renderGoals(sorted());
  };
  $('gOk').onclick = () => {
    const t = $('gType').value,
      h = goalHint(t, days),
      v = Number($('gVal').value);
    if (!Number.isFinite(v) || v < h.min || v > h.max || (h.step > 1 && v % h.step)) {
      alertMsg(
        'gMsg',
        `Pick a whole number from ${h.min} to ${h.max}${h.step > 1 ? ` in steps of ${h.step}` : ''}.`,
        true,
      );
      return;
    }
    if (DEMO) {
      alertMsg('gMsg', 'This is the example dashboard, so nothing can be changed here.', true);
      return;
    }
    const G = goalsGet();
    G.push({ t, v, s: todayNum() ?? days.at(-1)?.day ?? BASE_DAY });
    goalsSet(G);
    f.classList.add('hidden');
    f.innerHTML = '';
    renderGoals(sorted());
  };
  setTimeout(() => $('gType').focus(), 30);
}
$('goalAdd').onclick = openGoalForm;
$('goals').addEventListener('click', (e) => {
  const b = e.target.closest('[data-gdel]');
  if (!b || DEMO) return;
  const i = +b.dataset.gdel,
    G = goalsGet(),
    gone = G.splice(i, 1);
  goalsSet(G);
  renderGoals(sorted());
  showToast('Goal removed.', 'goal');
  undoSnap = {
    fn: () => {
      const H = goalsGet();
      H.splice(i, 0, ...gone);
      goalsSet(H);
      renderGoals(sorted());
    },
  };
});

/* ---------- depth journey ---------- */
function renderDepth(days) {
  let m = 0;
  const passedAt = [];
  days.forEach((d) => {
    const b = m;
    m += d.total * 10;
    LANDMARKS.forEach((l, i) => {
      if (l.m > b && l.m <= m) passedAt[i] = d.day;
    });
  });
  const idx = LANDMARKS.findIndex((l) => l.m > m),
    n = idx < 0 ? LANDMARKS.length : idx,
    per = days.length ? m / days.length : 0;
  const km = (v) =>
    v >= 1000
      ? `${(v / 1000).toLocaleString('en', { maximumFractionDigits: v >= 1e5 ? 0 : 1 })} km`
      : `${v} m`;
  const row = (l, i, cls, sub) =>
    `<div class="lmr ${cls}"><i></i><span><span class="lmn">${esc(l.n.charAt(0).toUpperCase() + l.n.slice(1))}</span>${sub ? `<br><span class="muted" style="font-size:calc(12px*var(--fs,1))">${sub}</span>` : ''}</span><span class="muted" style="font-size:calc(13px*var(--fs,1));white-space:nowrap">${km(l.m)}</span></div>`;
  const all = LANDMARKS.map((l, i) =>
    i < n
      ? row(
          l,
          i,
          'done',
          `${esc(l.d)}${l.d ? ' · ' : ''}your total passed it on <button class="lnk" data-day="${passedAt[i]}">dive #${passedAt[i]}</button>`,
        )
      : row(l, i, 'todo', esc(l.d)),
  );
  const here = `<div class="lmr here"><i></i><span><span class="lmn">You are here</span><br><span class="muted" style="font-size:calc(12px*var(--fs,1))">after ${days.length} dive${days.length === 1 ? '' : 's'}</span></span><span class="muted" style="font-size:calc(13px*var(--fs,1));white-space:nowrap">${km(m)}</span></div>`;
  const nextSub =
    n < LANDMARKS.length && per > 0
      ? `Next: about ${Math.max(1, Math.ceil((LANDMARKS[n].m - m) / per)).toLocaleString('en')} more dive${Math.ceil((LANDMARKS[n].m - m) / per) <= 1 ? '' : 's'} at your average`
      : '';
  const win = [
    ...all.slice(Math.max(0, n - 3), n),
    here,
    ...(n < LANDMARKS.length ? [row(LANDMARKS[n], n, 'todo nextlm', nextSub)] : []),
    ...all.slice(n + 1, n + 3),
  ];
  $('depth').innerHTML =
    `<p class="muted" style="margin:-4px 0 12px;font-size:calc(13px*var(--fs,1))">Each dive’s score × 10 is its depth in metres. Total depth of all your dives: <b style="color:var(--ink)">${km(m)}</b>, past ${n} of ${LANDMARKS.length} landmarks.</p><div class="lms">${win.join('')}</div>
    <details class="lmall"><summary class="lnk">Show all ${LANDMARKS.length} landmarks</summary><div class="lms" style="margin-top:8px">${[...all.slice(0, n), here, ...all.slice(n)].join('')}</div></details>`;
}
$('depth').addEventListener('click', (e) => {
  const t = e.target.closest('[data-day]');
  if (t) openDay(+t.dataset.day);
});

/* ---------- personal records, top 3 each ---------- */
// competition places: equal values share a place (1st, 1st, 3rd); earlier dive first
function top3(items) {
  items = items.slice().sort((a, b) => b.v - a.v || a.o - b.o);
  return items.slice(0, 3).map((x) => ({ ...x, place: 1 + items.filter((y) => y.v > x.v).length }));
}
function recTop(days, full) {
  const out = [];
  out.push([
    'Best dive',
    top3(days.map((d) => ({ v: d.total, o: d.day, day: d.day, t: String(d.total) }))),
  ]);
  const cnt = (t) =>
    top3(
      full
        .map((d) => ({ v: d.rounds.filter((r) => r.p >= t).length, o: d.day, day: d.day }))
        .filter((x) => x.v > 0)
        .map((x) => ({ ...x, t: String(x.v) })),
    );
  const a = cnt(85);
  if (a.length) out.push(['Most Deep cuts or better in one dive', a]);
  const b = cnt(60);
  if (b.length) out.push(['Most Rare or better in one dive', b]);
  const runs = [];
  let run = 0;
  days.forEach((d, i) => {
    run = d.total >= 300 ? run + 1 : 0;
    const nx = days[i + 1];
    if (run >= 2 && !(nx && nx.total >= 300))
      runs.push({ v: run, o: d.day, day: d.day, t: `${run} dives`, pre: 'to ' });
  });
  if (runs.length) out.push(['Longest run of 300+ scores', top3(runs)]);
  const wk = new Map();
  days.forEach((d) => {
    const m = weekStart(d.day);
    if (!wk.has(m)) wk.set(m, []);
    wk.get(m).push(d.total);
  });
  const wks = [...wk]
    .filter(([, v]) => v.length >= 3)
    .map(([m, v]) => ({ v: mean(v), o: m, t: String(r0(mean(v))), lab: `week of ${fmtShort(m)}` }));
  if (wks.length) out.push(['Best week (average)', top3(wks)]);
  const pc = days
    .filter((d) => d.pct != null)
    .map((d) => ({ v: d.pct, o: d.day, day: d.day, t: d.pct + '%' }));
  if (pc.length) out.push(['Best “better than”', top3(pc)]);
  return out;
}
function renderRecords(days, full) {
  if (!gate('gRec', days.length, 5, 'Personal records')) return;
  $('records').innerHTML =
    recTop(days, full)
      .map(
        ([n, t]) =>
          `<div class="rec"><div class="muted" style="font-size:calc(13px*var(--fs,1));margin-bottom:4px">${esc(n)}</div><div class="r3">${t
            .map((x) => {
              const inner = `<small>${ordinal(x.place)}</small><b>${esc(x.t)}</b> ${x.day != null ? `<span class="rd">${x.pre || ''}#${x.day}</span>` : `<span class="rd">${esc(x.lab)}</span>`}`;
              return x.day != null
                ? `<button class="rc${x.place === 1 ? ' p1' : ''}" data-day="${x.day}">${inner}</button>`
                : `<span class="rc${x.place === 1 ? ' p1' : ''}">${inner}</span>`;
            })
            .join('')}</div></div>`,
      )
      .join('') +
    `<p class="muted" style="margin:8px 0 0;font-size:calc(12px*var(--fs,1))"><span class="tw">Tap</span> an entry to open that dive.</p>`;
}
$('records').addEventListener('click', (e) => {
  const t = e.target.closest('[data-day]');
  if (t) openDay(+t.dataset.day);
});
// place of one dive in a record's top 3, or 0
function recPlace(items, day) {
  const t = top3(items),
    x = t.find((y) => y.day === day);
  return x ? x.place : 0;
}

/* ---------- share card ---------- */
let shareFile = null,
  dlSoon = false;
function drawShare(d, c = $('shareCanvas')) {
  c.width = 1080;
  c.height = 1080;
  const x = c.getContext('2d'),
    W = 1080,
    H = 1080,
    b = bearing(d.total);
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#103a62');
  g.addColorStop(1, '#04101f');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  const F = (w, s) => `${w} ${s}px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`;
  x.textBaseline = 'alphabetic';
  x.textAlign = 'left';
  x.fillStyle = '#8fa6bd';
  x.font = F(700, 40);
  x.fillText('TRACKRILL', 80, 120);
  x.textAlign = 'right';
  x.font = F(600, 40);
  x.fillText(`Day #${d.day}`, W - 80, 120);
  x.font = F(400, 32);
  x.fillText(
    dateOf(d.day).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }),
    W - 80,
    166,
  );
  x.textAlign = 'center';
  x.fillStyle = '#ffffff';
  x.font = F(800, 230);
  x.fillText(String(d.total), W / 2, 450);
  x.fillStyle = '#b8c7d6';
  x.font = F(400, 38);
  x.fillText(`points · ${(d.total * 10).toLocaleString('en')} m deep`, W / 2, 515);
  x.fillStyle = TC[b.t];
  x.font = F(700, 66);
  x.fillText(b.n, W / 2, 610);
  x.fillStyle = '#b8c7d6';
  x.font = F(400, 34);
  x.fillText(b.txt, W / 2, 662);
  if (d.pct != null) {
    x.fillStyle = '#ffffff';
    x.font = F(600, 36);
    x.fillText(`Better than ${d.pct}% of players`, W / 2, 722);
  }
  if (d.rounds && d.rounds.length === 7) {
    const s = 112,
      gap = 20,
      x0 = (W - (7 * s + 6 * gap)) / 2,
      y0 = 790;
    d.rounds.forEach((r, i) => {
      const xx = x0 + i * (s + gap);
      x.fillStyle = TC[r.p];
      x.beginPath();
      if (x.roundRect) x.roundRect(xx, y0, s, s, 22);
      else x.rect(xx, y0, s, s);
      x.fill();
      x.fillStyle = r.p === 0 ? '#ffffff' : '#0b1a2b';
      x.font = F(800, 40);
      x.fillText(String(r.p), xx + s / 2, y0 + s / 2 + 14);
    });
  } else {
    x.fillStyle = '#8fa6bd';
    x.font = F(400, 34);
    x.fillText('Score only', W / 2, 850);
  }
  x.fillStyle = '#8fa6bd';
  x.font = F(400, 30);
  x.fillText('Krillion daily dive · tracked with Trackrill', W / 2, 1010);
}
// answers side: 1080×1350, each round with its points, question (up to 2 lines) and answer
function drawAnswers(d, c, sub, head) {
  c.width = 1080;
  c.height = 1410;
  const x = c.getContext('2d'),
    W = 1080,
    H = 1410;
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#103a62');
  g.addColorStop(1, '#04101f');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  const F = (w, s) => `${w} ${s}px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`;
  const fit = (s) => {
    if (x.measureText(s).width <= 800) return s;
    while (s && x.measureText(s + '…').width > 800) s = s.slice(0, -1);
    return s.trimEnd() + '…';
  };
  const wrap = (s) => {
    const w = String(s).split(/\s+/),
      L = [];
    let cur = '';
    for (const v of w) {
      const n = cur ? cur + ' ' + v : v;
      if (x.measureText(n).width <= 800 || !cur) cur = n;
      else {
        L.push(cur);
        cur = v;
      }
    }
    if (cur) L.push(cur);
    return L.length <= 2 ? L.map(fit) : [fit(L[0]), fit(L.slice(1).join(' '))];
  };
  x.textBaseline = 'alphabetic';
  x.textAlign = 'left';
  x.fillStyle = '#8fa6bd';
  x.font = F(700, 40);
  x.fillText('TRACKRILL', 80, 110);
  x.fillStyle = '#ffffff';
  x.font = F(700, 44);
  x.fillText(sub || 'Answers', 80, 168);
  x.textAlign = 'right';
  x.fillStyle = '#8fa6bd';
  x.font = F(600, 40);
  x.fillText(head ? head[0] : `Day #${d.day} · ${d.total}`, W - 80, 110);
  x.font = F(400, 32);
  x.fillText(
    head
      ? head[1]
      : dateOf(d.day).toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          timeZone: 'UTC',
        }),
    W - 80,
    168,
  );
  (d.rounds || []).slice(0, 7).forEach((r, i) => {
    const y = 200 + i * 160,
      s = 96;
    x.fillStyle = 'rgba(255,255,255,.08)';
    x.fillRect(80, y, W - 160, 1);
    x.fillStyle = TC[r.p];
    x.beginPath();
    if (x.roundRect) x.roundRect(80, y + 32, s, s, 20);
    else x.rect(80, y + 32, s, s);
    x.fill();
    x.textAlign = 'center';
    x.fillStyle = r.p === 0 ? '#ffffff' : '#0b1a2b';
    x.font = F(800, 38);
    x.fillText(String(r.p), 80 + s / 2, y + 32 + s / 2 + 13);
    x.textAlign = 'left';
    x.font = F(400, 30);
    const q = wrap(r.q || '');
    x.fillStyle = '#b8c7d6';
    q.forEach((l, j) => x.fillText(l, 200, y + 44 + j * 35));
    x.fillStyle = '#ffffff';
    x.font = F(700, 42);
    x.fillText(fit(r.a || '—'), 200, y + 44 + q.length * 35 + 40);
  });
  x.textAlign = 'center';
  x.fillStyle = '#8fa6bd';
  x.font = F(400, 30);
  x.fillText('Krillion daily dive · tracked with Trackrill', W / 2, 1378);
}
let shareSt = null;
// front: spoiler-free drawing; back: answers drawing (or null); link: promise of the answers link (or null)
function openShareWith(draw, name, text, back = null, link = null) {
  const st = (shareSt = { draw, back, name, text, link: null, side: 0 });
  $('shareSideRow').classList.toggle('hidden', !back);
  $('shareLinkRow').classList.add('hidden');
  $('shareCopy').classList.add('hidden');
  if (link)
    link
      .then((u) => {
        if (shareSt !== st || !u) return;
        st.link = u;
        $('shareLinkRow').classList.toggle('hidden', st.side !== 0);
        $('shareCopy').classList.remove('hidden');
      })
      .catch(() => {});
  $('shareMsg').textContent = '';
  shareSideSet(0);
  $('shareModal').classList.remove('hidden');
}
function shareSideSet(s) {
  const st = shareSt;
  if (!st) return;
  st.side = s;
  (s ? st.back : st.draw)();
  $('shareSide')
    .querySelectorAll('button')
    .forEach((b) => {
      const on = +b.dataset.s === s;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  $('shareNote').textContent = !st.back
    ? 'No questions or answers on the card, so it won’t spoil the day for anyone.'
    : s
      ? 'This side shows the questions and answers. Share it only with people who have already played.'
      : `No questions or answers on this side, so it won’t spoil the day. ${Tap} the card to see the side with answers.`;
  $('shareLinkRow').classList.toggle('hidden', s !== 0 || !st.link);
  shareFile = null;
  dlSoon = false;
  $('shareGo').classList.add('hidden');
  $('shareCanvas').toBlob((bl) => {
    if (!bl || shareSt !== st || st.side !== s) return;
    shareFile = new File([bl], s ? st.name.replace(/\.png$/, '-answers.png') : st.name, {
      type: 'image/png',
    });
    if (dlSoon) {
      dlSoon = false;
      $('shareDl').click();
    }
    try {
      if (navigator.canShare && navigator.canShare({ files: [shareFile] }))
        $('shareGo').classList.remove('hidden');
    } catch (_) {}
  }, 'image/png');
}
$('shareSide').onclick = (e) => {
  const b = e.target.closest('button');
  if (b && shareSt && shareSt.back) shareSideSet(+b.dataset.s);
};
$('shareCanvas').onclick = () => {
  if (shareSt && shareSt.back) shareSideSet(shareSt.side ? 0 : 1);
};
const shareText = () => {
  const st = shareSt;
  return (
    st.text +
    (st.side === 0 && st.link && $('shareLink').checked
      ? `\nAnswers (spoilers, ${tap} to show): ${st.link}`
      : '')
  );
};
$('shareGo').onclick = async () => {
  if (!shareFile) return;
  try {
    await navigator.share({ files: [shareFile], text: shareText() });
  } catch (e) {
    if (!e || e.name !== 'AbortError')
      alertMsg('shareMsg', 'Sharing didn’t work here. Use Download image instead.', true);
  }
};
$('shareDl').onclick = () => {
  if (!shareFile) {
    dlSoon = true;
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(shareFile);
  a.download = shareFile.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
$('shareCopy').onclick = async () => {
  if (!shareSt || !shareSt.link) return;
  try {
    await navigator.clipboard.writeText(shareSt.link);
    alertMsg(
      'shareMsg',
      'Link copied. It shows a spoiler-free card first; the answers appear only when tapped.',
      false,
    );
  } catch (_) {
    alertMsg('shareMsg', 'Copying didn’t work here.', true);
  }
};
const full = (d) => d && d.rounds && d.rounds.length === 7;
function openShare(d) {
  openShareWith(
    () => drawShare(d),
    `trackrill-day-${d.day}.png`,
    `Krillion Day #${d.day}: ${d.total} (${bearing(d.total).n})`,
    full(d) ? () => drawAnswers(d, $('shareCanvas')) : null,
    full(d) ? packSee(d) : null,
  );
}
function drawBadgeShare(o, c = $('shareCanvas')) {
  c.width = 1080;
  c.height = 1080;
  const x = c.getContext('2d'),
    W = 1080,
    H = 1080;
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#103a62');
  g.addColorStop(1, '#04101f');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  const F = (w, s) => `${w} ${s}px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`;
  x.textBaseline = 'alphabetic';
  x.textAlign = 'left';
  x.fillStyle = '#8fa6bd';
  x.font = F(700, 40);
  x.fillText('TRACKRILL', 80, 120);
  x.textAlign = 'right';
  x.font = F(600, 40);
  x.fillText(o.c ? 'Badge' : 'Secret badge', W - 80, 120);
  x.fillStyle = '#0e1622';
  x.beginPath();
  if (x.roundRect) x.roundRect(W / 2 - 230, 190, 460, 460, 40);
  else x.rect(W / 2 - 230, 190, 460, 460);
  x.fill();
  const ic = o.c || secIcon(o.n);
  if (ic) {
    const s = 24;
    x.save();
    x.translate(W / 2 - 8 * s, 228);
    x.scale(s, s);
    SPR[ic].forEach(([col, d]) => {
      x.fillStyle = col;
      x.fill(new Path2D(d));
    });
    x.restore();
  } else {
    x.textAlign = 'center';
    x.fillStyle = '#45c8f0';
    x.font = F(800, 260);
    x.fillText('✓', W / 2, 510);
  }
  x.textAlign = 'center';
  x.fillStyle = '#ffffff';
  x.font = F(800, 76);
  x.fillText(o.n, W / 2, 760);
  x.fillStyle = '#45c8f0';
  x.font = F(600, 44);
  x.fillText(o.c ? `${o.c} · level ${o.l} of 8` : 'Secret badge', W / 2, 830);
  x.fillStyle = '#b8c7d6';
  x.font = F(400, 38);
  x.fillText(o.txt, W / 2, 890);
  x.fillStyle = '#8fa6bd';
  x.font = F(400, 34);
  x.fillText(`Earned on dive #${o.day}`, W / 2, 945);
  x.font = F(400, 30);
  x.fillText('Krillion daily dive · tracked with Trackrill', W / 2, 1030);
}
function openBadgeShare(o) {
  const d = store.days.find((x) => x.day === o.day);
  openShareWith(
    () => drawBadgeShare(o),
    `trackrill-badge-${o.n.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`,
    `Trackrill badge: ${o.n}${o.c ? ` · ${o.c}, level ${o.l} of 8` : ''}`,
    full(d) ? () => drawAnswers(d, $('shareCanvas'), `Earned “${o.n}”`) : null,
    full(d) ? packSee(d, o) : null,
  );
}
$('shareClose').onclick = () => fadeHide($('shareModal'), 'closing');
$('shareModal').addEventListener('click', (e) => {
  if (e.target.id === 'shareModal') fadeHide($('shareModal'), 'closing');
});
$('latestShare').onclick = () => {
  const f = sorted().filter((x) => x.rounds && x.rounds.length === 7);
  if (f.length) openShare(f.at(-1));
};

/* ---------- day view ---------- */
let dayOpen = null,
  lastView = 'dash';
function openDay(n) {
  const cur = views.find((v) => !$('v-' + v).classList.contains('hidden'));
  if (cur && cur !== 'day') {
    lastView = cur;
    viewY[cur] = scrollY;
  }
  dayOpen = n;
  showView('day');
}
$('dayBack').onclick = () => {
  if (lastView === 'hist' && histMode === 'cal' && dayOpen != null) calYM = ymOf(dayOpen);
  if (['cat', 'explore', 'dash'].includes(lastView)) backTo(lastView);
  else showView(lastView || 'dash');
};
function stepDay(k) {
  const ds = sorted(),
    i = ds.findIndex((x) => x.day === dayOpen);
  if (i < 0) return;
  const j = i + k;
  if (j >= 0 && j < ds.length) {
    dayOpen = ds[j].day;
    renderDay();
    window.scrollTo(0, 0);
  }
}
$('dayPrev').onclick = () => stepDay(-1);
$('dayNext').onclick = () => stepDay(1);
$('latestOpen').onclick = () => {
  const f = sorted().filter((x) => x.rounds && x.rounds.length === 7);
  if (f.length) openDay(f.at(-1).day);
};
function renderDay() {
  const days = sorted(),
    i = days.findIndex((x) => x.day === dayOpen);
  $('dayPrev').disabled = i <= 0;
  $('dayNext').disabled = i < 0 || i >= days.length - 1;
  if (i < 0) {
    $('dayView').innerHTML = '<p class="muted">This day isn’t logged.</p>';
    return;
  }
  const d = days[i],
    b = bearing(d.total),
    N = days.length,
    others = days.filter((x) => x.day !== d.day).map((x) => x.total),
    prev = days[i - 1];
  const full = days.filter((x) => x.rounds && x.rounds.length === 7),
    R = allRounds(full),
    MINC = 4;
  const sign = (x) =>
    `<b style="color:${x > 0 ? 'var(--good)' : x < 0 ? 'var(--bad)' : 'var(--ink)'}">${deltaTxt(x)}</b>`;
  const chips = [];
  if (prev)
    chips.push(
      prev.day === d.day - 1
        ? d.total === prev.total
          ? 'same as the day before'
          : `${sign(d.total - prev.total)} vs the day before`
        : `${sign(d.total - prev.total)} vs your previous dive (#${prev.day})`,
    );
  if (others.length >= 2) chips.push(`${sign(d.total - mean(others))} vs your average`);
  if (others.length) {
    const rank = 1 + others.filter((x) => x > d.total).length,
      ties = others.some((x) => x === d.total);
    chips.push(
      rank === 1
        ? `<span class="pill">${ties ? 'Ties your best' : 'Your best day'}</span>`
        : `${ordinal(rank)} best of ${N}`,
    );
  }
  const pOthers = days.filter((x) => x.pct != null && x.day !== d.day).map((x) => x.pct);
  const before = days.slice(0, i).reduce((a, x) => a + x.total, 0) * 10,
    after = before + d.total * 10;
  const passed = LANDMARKS.filter((l) => l.m > before && l.m <= after).map(lmChip);
  const fk = (x) =>
    x >= 1000
      ? `${(x / 1000).toLocaleString('en', { maximumFractionDigits: 1 })} km`
      : `${r0(x)} m`;
  let h = `<div class="dv2"><div class="dvl"><div class="dv-head"><h2 style="font-size:calc(20px*var(--fs,1));margin:0">Day #${d.day}</h2><span class="row" style="gap:6px"><button class="o" id="dayShare" style="padding:4px 10px;font-size:calc(13px*var(--fs,1))">Share</button><button class="o" id="dayEdit" style="padding:4px 10px;font-size:calc(13px*var(--fs,1))">Edit</button><button class="o danger" id="dayDel" style="padding:4px 10px;font-size:calc(13px*var(--fs,1))">Delete</button></span><span class="muted">${dateOf(d.day).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}</span></div>
    <p style="margin:10px 0 4px"><b style="font-size:calc(34px*var(--fs,1))">${d.total}</b> <b style="color:var(--t${b.t});font-size:calc(18px*var(--fs,1))">${b.n}</b> <span class="muted">${esc(b.txt)}</span></p>
    ${d.pct != null ? `<p style="margin:0 0 6px">Better than <b>${d.pct}%</b> of that day’s players${pOthers.length >= 3 ? ` <span class="muted">(you usually beat ${r0(mean(pOthers))}%)</span>` : ''}</p>` : ''}
    ${chips.length ? `<p style="margin:0 0 6px">${chips.join(' <span class="muted">·</span> ')}</p>` : ''}
    <p class="muted" style="margin:0 0 12px">Total depth of all your dives after this one: ${fk(after)}${passed.length ? `. It passed ${passed.map(esc).join(', ')}` : ''}</p>
    <div id="noteBox">${d.note ? `<div class="note">${esc(d.note)}</div>` : ''}<button class="o" id="noteEdit" style="padding:4px 10px;font-size:calc(13px*var(--fs,1));margin:0 0 12px">${d.note ? 'Edit note' : 'Add a note'}</button></div>`;
  const wire = () => {
    $('dayShare').onclick = () => openShare(d);
    $('dayEdit').onclick = () => renderEdit(d);
    $('dayDel').onclick = (e) => {
      if (armDel(e.currentTarget)) deleteDay(d.day);
    };
    $('noteEdit').onclick = () => editNote(d);
  };
  if (!d.rounds || d.rounds.length !== 7) {
    $('dayView').innerHTML =
      h +
      '</div><div class="dvr"><p class="muted" style="margin-top:0">Only the score was logged for this day, so there are no answers to show.</p></div></div>';
    wire();
    return;
  }
  const rs = d.rounds,
    hasPicks = rs.some((r) => r.picks != null);
  const ca = {};
  CATS.forEach((c) => {
    const a = R.filter((r) => r.cat === c && r.day !== d.day);
    if (a.length >= MINC) ca[c] = mean(a.map((r) => r.p));
  });
  h += `<p style="margin:0 0 10px">${[100, 85, 60, 30, 10, 0]
    .filter((t) => rs.some((r) => r.p === t))
    .map((t) => `${tierDot(t)}${rs.filter((r) => r.p === t).length}× ${TIER[t]}`)
    .join(' &nbsp;')}</p>
    </div><div class="dvr"><div class="tscroll"><table class="rounds"><tr><th class="n">#</th><th>Question</th><th>Your answer</th><th class="n">Points</th><th>Category</th><th class="n">vs your usual</th>${hasPicks ? '<th class="n">Picked by</th>' : ''}</tr>
    ${rs
      .map((r, k) => {
        const dv = ca[r.cat] != null ? r.p - ca[r.cat] : null;
        const blank = r.un && (r.a === '—' || r.a === '-' || !r.a.trim());
        return `<tr><td class="n">${k + 1}</td><td>${esc(r.q)}</td><td>${blank ? '<span class="muted">nothing typed</span>' : esc(r.a) + (r.un ? ' <span class="pill">not accepted</span>' : '')}${r.pl ? ' <span class="pill">PL</span>' : ''}</td>
      <td class="n" style="white-space:nowrap"><b style="color:var(--t${r.p})">${r.p}</b> <span class="muted">${TIER[r.p]}</span></td><td>${esc(r.cat)}</td>
      <td class="n">${dv == null ? '<span class="muted">–</span>' : sign(r0(dv))}</td>${hasPicks ? `<td class="n">${r.picks != null ? r.picks.toLocaleString('en') : '–'}</td>` : ''}</tr>`;
      })
      .join('')}</table></div>
    <p class="muted" style="margin:8px 0 0;font-size:calc(13px*var(--fs,1))">“vs your usual” compares each answer with your average in that category on other days${Object.keys(ca).length < CATS.length ? '; – means too few questions in that category yet' : ''}.</p></div></div>`;
  $('dayView').innerHTML = h;
  wire();
}
function editNote(d) {
  $('noteBox').innerHTML =
    `<textarea id="noteText" maxlength="${NOTE_MAX}" style="min-height:70px;font:inherit" placeholder="A line of your own, e.g. played on the bus, knew it but timed out…">${esc(d.note || '')}</textarea>
    <div class="row" style="margin:6px 0 12px"><button class="b" id="noteSave">Save note</button><button class="o" id="noteCancel">Cancel</button><span class="muted" id="noteLeft"></span></div>`;
  const ta = $('noteText'),
    left = () => {
      $('noteLeft').textContent = `${NOTE_MAX - ta.value.length} characters left`;
    };
  left();
  ta.oninput = left;
  ta.focus();
  $('noteCancel').onclick = renderDay;
  $('noteSave').onclick = () => {
    const v = ta.value.trim().slice(0, NOTE_MAX),
      had = !!d.note;
    if (v === (d.note || '')) {
      renderDay();
      return;
    }
    commit(v ? (had ? 'Note updated.' : 'Note saved.') : 'Note removed.', () => {
      const x = store.days.find((y) => y.day === d.day);
      if (!x) return;
      if (v) x.note = v;
      else delete x.note;
    });
  };
}
// edit a saved day: day number, score or rounds, better-than %
function renderEdit(d) {
  const full = d.rounds && d.rounds.length === 7,
    P = [0, 10, 30, 60, 85, 100];
  let h = `<h2 style="font-size:calc(20px*var(--fs,1));margin:0 0 10px">Edit day #${d.day}</h2>
    <div class="row" style="margin-bottom:10px"><label>Day # <input id="eDay" type="number" min="1" step="1" value="${d.day}" style="width:90px"></label>
    ${full ? `<span>Score <b id="eSum">${d.total}</b> <span class="muted">(sum of the rounds)</span></span>` : `<label>Score <input id="eTotal" type="number" min="0" max="700" step="5" value="${d.total}" style="width:90px"></label>`}
    <label>Better than <input id="ePct" type="number" min="0" max="100" step="1" value="${d.pct ?? ''}" style="width:70px"> %</label></div>`;
  if (full)
    h += `<div class="tscroll"><table class="ed"><tr><th class="n">#</th><th>Question</th><th>Answer</th><th>Points</th><th>Category</th><th>Not accepted</th><th>PL</th></tr>${d.rounds
      .map(
        (r, i) => `<tr>
    <td class="n">${i + 1}</td><td><input type="text" data-e="q" data-i="${i}" value="${esc(r.q)}" aria-label="Question ${i + 1}"></td><td><input type="text" data-e="a" data-i="${i}" value="${esc(r.a)}" aria-label="Answer ${i + 1}"></td>
    <td><select data-e="p" data-i="${i}" aria-label="Points ${i + 1}">${P.map((x) => `<option value="${x}"${x === r.p ? ' selected' : ''}>${x} ${TIER[x]}</option>`).join('')}</select></td>
    <td><select data-e="cat" data-i="${i}" aria-label="Category ${i + 1}">${CATS.map((c) => `<option${c === r.cat ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></td>
    <td><label class="row" style="gap:4px;font-size:calc(13px*var(--fs,1))"><input type="checkbox" data-e="un" data-i="${i}"${r.un ? ' checked' : ''}> not accepted</label></td>
    <td><label class="row" style="gap:4px;font-size:calc(13px*var(--fs,1))"><input type="checkbox" data-e="pl" data-i="${i}"${r.pl ? ' checked' : ''}> PL</label></td></tr>`,
      )
      .join('')}</table></div>
    <p class="muted" style="margin:6px 0 0;font-size:calc(13px*var(--fs,1))">Leave the answer empty if nothing was typed.</p>`;
  h += `<div class="row" style="margin-top:12px"><button class="b" id="eSave">Save changes</button><button class="o" id="eCancel">Cancel</button></div><div id="eMsg" class="msg"></div>`;
  $('dayView').innerHTML = h;
  window.scrollTo(0, 0);
  const sel = (k) => [...$('dayView').querySelectorAll(`[data-e="${k}"]`)];
  if (full)
    sel('p').forEach(
      (s) =>
        (s.onchange = () => {
          $('eSum').textContent = sel('p').reduce((a, x) => a + +x.value, 0);
        }),
    );
  $('eCancel').onclick = renderDay;
  $('eSave').onclick = () => {
    const n = Number($('eDay').value),
      pv = $('ePct').value.trim(),
      pct = pv === '' ? null : Number(pv);
    if ($('eDay').value === '' || !Number.isInteger(n) || n < 1 || n > DAY_MAX)
      return alertMsg(
        'eMsg',
        n > DAY_MAX ? 'That day number is too high.' : 'Enter a day number of 1 or higher.',
        true,
      );
    if (n !== d.day && store.days.some((x) => x.day === n))
      return alertMsg(
        'eMsg',
        `Day #${n} is already saved. Delete that day first, or pick another number.`,
        true,
      );
    if (pct != null && (!Number.isInteger(pct) || pct < 0 || pct > 100))
      return alertMsg(
        'eMsg',
        '“Better than” must be a whole number from 0 to 100, or empty.',
        true,
      );
    let total = d.total,
      rounds = d.rounds;
    if (full) {
      rounds = d.rounds.map((r, i) => {
        const a = sel('a')[i].value.trim(),
          un = sel('un')[i].checked || !a,
          q = sel('q')[i].value.trim() || r.q,
          cat = sel('cat')[i].value;
        const o = {
          ...r,
          q,
          a: a || '—',
          p: un ? 0 : +sel('p')[i].value,
          un,
          cat,
          pl: !un && sel('pl')[i].checked,
        };
        if (cat !== r.cat || q !== r.q) delete o.chk;
        return o;
      });
      total = rounds.reduce((a, r) => a + r.p, 0);
    } else {
      const s = Number($('eTotal').value);
      if ($('eTotal').value === '' || !Number.isInteger(s) || s < 0 || s > 700 || s % 5)
        return alertMsg('eMsg', 'Enter a score between 0 and 700, in steps of 5.', true);
      total = s;
    }
    const old = d.day;
    dayOpen = n;
    commit(
      `Day #${n} updated.`,
      () => {
        const x = store.days.find((y) => y.day === old);
        if (!x) return;
        Object.assign(x, { day: n, total, pct, rounds });
      },
      () => {
        dayOpen = old;
      },
    );
    window.scrollTo(0, 0);
  };
}

/* ---------- backup ---------- */
// besides dives, a backup carries goals and how the dashboard is set up
const LOOK = { open: KEY + '-open', cards: KEY + '-cards', text: 'trackrill-text' };
const GOAL_R = { avg: [5, 700], rate: [1, 100], dive: [5, 700], run: [2, 60] };
const goalKey = (g) => [g.t, g.v, g.s].join();
const lookGet = () =>
  Object.fromEntries(
    Object.entries(LOOK)
      .map(([k, x]) => [k, lsGet(x)])
      .filter(([, v]) => v != null),
  );
function lookPut(o) {
  for (const k in LOOK) {
    if (o[k] == null)
      try {
        localStorage.removeItem(LOOK[k]);
      } catch (_) {}
    else lsSet(LOOK[k], o[k]);
  }
  lookApply();
}
function lookApply() {
  cardOpen = openGet();
  applyFold();
  cardPrefs = cardsLoad();
  applyCards();
  applyText(true);
}
function backupExtra() {
  const g = goalsGet(),
    l = lookGet();
  return { ...(g.length ? { goals: g } : {}), ...(Object.keys(l).length ? { look: l } : {}) };
}
// goals already here and settings already chosen on this device are left as they are
function extraIn(t) {
  let d;
  try {
    d = JSON.parse(t);
  } catch (_) {
    return null;
  }
  if (!d || typeof d !== 'object') return null;
  const have = new Set(goalsGet().map(goalKey)),
    goals = (Array.isArray(d.goals) ? d.goals : [])
      .slice(0, 50)
      .filter(
        (g) =>
          g &&
          typeof g.t === 'string' &&
          Object.hasOwn(GOAL_R, g.t) &&
          Number.isInteger(g.v) &&
          g.v >= GOAL_R[g.t][0] &&
          g.v <= GOAL_R[g.t][1] &&
          Number.isInteger(g.s) &&
          g.s >= 1 &&
          g.s <= 999999,
      )
      .map(({ t, v, s }) => ({ t, v, s }))
      .filter((g) => {
        const k = goalKey(g);
        return !have.has(k) && have.add(k);
      })
      .slice(0, 12);
  const look = {};
  if (d.look && typeof d.look === 'object')
    for (const k in LOOK)
      if (typeof d.look[k] === 'string' && d.look[k].length < 2000 && lsGet(LOOK[k]) == null)
        look[k] = d.look[k];
  return goals.length || Object.keys(look).length ? { goals, look } : null;
}
function extraAdd(x) {
  goalsSet([...goalsGet(), ...x.goals]);
  if (Object.keys(x.look).length) lookPut({ ...lookGet(), ...x.look });
}
const goalsTxt = (x) =>
  x && x.goals.length ? `${x.goals.length} goal${x.goals.length > 1 ? 's' : ''}` : '';
// puts goals and settings back as they are now
function extraSnap() {
  const g = goalsGet(),
    l = lookGet();
  return () => {
    goalsSet(g);
    lookPut(l);
  };
}
const BK_KEY = KEY + '-lastbackup';
function lastBackup() {
  try {
    const v = +localStorage.getItem(BK_KEY);
    return v > 0 ? v : null;
  } catch (_) {
    return null;
  }
}
function agoTxt(ms) {
  const a = new Date(ms),
    b = new Date(),
    n = Math.round(
      (new Date(b.getFullYear(), b.getMonth(), b.getDate()) -
        new Date(a.getFullYear(), a.getMonth(), a.getDate())) /
        864e5,
    );
  return n <= 0 ? 'today' : n === 1 ? 'yesterday' : n + ' days ago';
}
const bkDate = (ms) =>
  new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
function renderBackupInfo() {
  const t = lastBackup();
  $('backupInfo').textContent = t
    ? `Last backup: ${agoTxt(t)} (${bkDate(t)}).`
    : 'No backup made in this browser yet.';
}
function markBackup() {
  try {
    localStorage.setItem(BK_KEY, String(Date.now()));
  } catch (_) {}
  renderBackupInfo();
  $('bkReminder').innerHTML = '';
}
function renderBkReminder(days) {
  const el = $('bkReminder'),
    t = lastBackup(),
    due = !DEMO && days.length >= 10 && (!t || Date.now() - t > 14 * 864e5);
  el.innerHTML = due
    ? `<div class="banner"><span>${t ? `Your last backup was ${agoTxt(t)}.` : 'You haven’t made a backup yet.'} A backup keeps your dives safe if this browser’s data is cleared.</span><button class="o" id="goBackup" style="padding:4px 10px">Back up now</button></div>`
    : '';
  if (due)
    $('goBackup').onclick = () => {
      if (!DEMO && bkFile('{}')) $('btnShareBackup').click();
      else showView('data');
    };
}
const bkName = () => `krillion-backup-${new Date().toISOString().slice(0, 10)}.json`;
function bkFile(txt = backupText()) {
  for (const type of ['application/json', 'text/plain']) {
    try {
      const f = new File([txt], bkName(), { type });
      if (navigator.canShare && navigator.canShare({ files: [f] })) return f;
    } catch (_) {}
  }
  return null;
}
if (bkFile('{}')) {
  $('btnShareBackup').classList.remove('hidden');
  $('shareBkHint').classList.remove('hidden');
  $('btnExport').classList.replace('b', 'o');
}
$('btnShareBackup').onclick = async () => {
  const f = bkFile();
  if (!f) return;
  try {
    await navigator.share({ files: [f], title: 'Trackrill backup' });
    markBackup();
    alertMsg(
      'dataMsg',
      'Backup sent. To restore it, share the file to Trackrill or use Import backup on the other device.',
      false,
    );
  } catch (e) {
    if (e && e.name === 'AbortError') return;
    alertMsg('dataMsg', 'Sharing didn’t work here. Use Download backup file instead.', true);
  }
};
async function askPersist() {
  try {
    if (navigator.storage && navigator.storage.persist && !(await navigator.storage.persisted()))
      await navigator.storage.persist();
  } catch (_) {}
}

let DL = null;
try {
  if (window.claude && typeof window.claude.use === 'function')
    window.claude
      .use('downloads')
      .then((x) => {
        DL = x;
      })
      .catch(() => {});
} catch (_) {}
function download(name, text, type) {
  if (DL) {
    DL.save({ filename: name, data: text }).catch(() =>
      alertMsg(
        'dataMsg',
        'The download was cancelled or blocked. Try again, or use Send backup if you see it.',
        true,
      ),
    );
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
$('btnExport').onclick = () => {
  download(bkName(), backupText(), 'application/json');
  markBackup();
  alertMsg(
    'dataMsg',
    'Backup file saved, usually in Downloads. To restore it, use Import backup.',
    false,
  );
};
$('btnPasteRestore').onclick = () => {
  try {
    const d = JSON.parse($('restoreText').value);
    if (!Array.isArray(d.days)) throw 0;
    const fr = backupFriends($('restoreText').value),
      ex = extraIn($('restoreText').value);
    const ok = migrate({ v: d.v, days: d.days.map(normDay).filter(Boolean) }).days;
    syncStore();
    if (clashes(ok).length) {
      const v = $('restoreText').value;
      $('restoreText').value = '';
      takeText(v, 'text');
      return;
    }
    if (!ok.length && !fr) throw 0;
    const got = [
      ok.length ? `${ok.length} day${ok.length === 1 ? '' : 's'}` : '',
      fr ? friendsNote(fr) : '',
      goalsTxt(ex),
    ]
      .filter(Boolean)
      .join(', ');
    mergeIn(ok, `Restored ${got}.`, fr, ex);
    $('restoreText').value = '';
    alertMsg('dataMsg', `Restored ${got}, merged with what was here.`, false);
  } catch (_) {
    alertMsg('dataMsg', 'That text is not a Krillion tracker backup.', true);
  }
};
// plain numbers are left alone; anything else starting like a formula gets a leading apostrophe
const csvText = (v) =>
  typeof v === 'string' && /^\s*[=+\-@＝＋－＠]./.test(v) && !/^[+\-]?[\d.,]+$/.test(v)
    ? "'" + v
    : v;
$('btnCsv').onclick = () => {
  const rows = [
    [
      'day',
      'date',
      'round',
      'question',
      'answer',
      'points',
      'category',
      'polish',
      'no_match',
      'picks',
    ],
  ];
  for (const d of sorted())
    (d.rounds || []).forEach((r, i) =>
      rows.push([
        d.day,
        dateOf(d.day).toISOString().slice(0, 10),
        i + 1,
        csvText(r.q),
        csvText(r.a),
        r.p,
        r.cat,
        r.pl ? 1 : 0,
        r.un ? 1 : 0,
        r.picks ?? '',
      ]),
    );
  download(
    'krillion-answers.csv',
    '﻿' + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n'),
    'text/csv',
  );
};
// one day from two copies: a copy with all 7 answers beats one without; your note, and figures the new copy lacks, are kept
// clashes: a copy without the answers a saved day has, one with other answers or points, or one with another note
function clashes(list, got) {
  const m = new Map(store.days.map((d) => [d.day, d])),
    C = [];
  list.forEach((nu) => {
    const old = m.get(nu.day);
    if (!old) return;
    const F = fullDay(old),
      G = fullDay(nu),
      rows =
        F && G
          ? old.rounds
              .map((r, i) => [i, r, nu.rounds[i]])
              .filter(
                ([, a, b]) => a.p !== b.p || a.a.trim().toLowerCase() !== b.a.trim().toLowerCase(),
              )
          : [];
    const why =
      F && !G
        ? 'cut'
        : rows.length
          ? 'diff'
          : !F && !G && old.total !== nu.total
            ? 'score'
            : old.note && nu.note && old.note !== nu.note
              ? 'note'
              : '';
    if (why)
      C.push({ day: nu.day, old, nu, why, rows, got: got ? got(nu.day) : null, pick: 'old' });
  });
  return C;
}
const clashWhy = (c) =>
  c.why === 'cut'
    ? c.got != null
      ? `this copy has only ${c.got} of 7 answers`
      : 'this copy has only the score'
    : c.why === 'diff'
      ? `${c.rows.length} answer${c.rows.length > 1 ? 's are' : ' is'} different`
      : c.why === 'score'
        ? 'the score is different'
        : 'the note is different';
// what each choice does, said before it's made
const clashDoes = (c, p) =>
  p === 'old'
    ? 'Nothing changes.'
    : (c.why === 'cut'
        ? 'Your 7 saved answers are deleted and only the score is kept'
        : c.why === 'note'
          ? 'The rest of the day comes from it too'
          : 'The saved copy is replaced') +
      (c.old.note
        ? c.nu.note && c.nu.note !== c.old.note
          ? ', and your note is replaced.'
          : ', but your note stays.'
        : '.');
function clashHtml(C, src) {
  if (!C.length) return '';
  const S = 30,
    cell = (d) =>
      `${d.total} points<br>${fullDay(d) ? '7 answers' : 'score only'}${d.note ? `<br>note: “${esc(d.note)}”` : ''}`,
    an = (r) =>
      `${r.un && (r.a === '—' || r.a === '-' || !r.a.trim()) ? 'nothing typed' : esc(r.a)} (${r.p})`;
  const opt = (c, i, p, t) =>
    `<label class="cfo"><input type="radio" name="cf${i}" data-cf="${i}" value="${p}"${c.pick === p ? ' checked' : ''}><span><b>${t}</b><br><span class="muted">${clashDoes(c, p)}</span></span></label>`;
  return `<div class="cfb"><b>${C.length === 1 ? 'One day clashes' : `${C.length} days clash`} with what you’ve saved</b><p class="muted" style="margin:2px 0 6px">${Tap} a day to compare and choose. Until you do, the saved copy stays.</p>${C.length > 1 ? `<div class="row" style="margin-bottom:6px"><button type="button" class="o" data-cfall="old">Keep all saved</button><button type="button" class="o" data-cfall="new">Use all from ${src}</button></div>` : ''}
  ${C.slice(0, S)
    .map(
      (
        c,
        i,
      ) => `<details class="cf"${C.length === 1 ? ' open' : ''}><summary><span><b>${dayDate(c.day)}</b> · dive #${c.day}<br><span class="muted">${clashWhy(c)}</span></span><span class="pill" data-cfs="${i}">${c.pick === 'old' ? 'keep saved' : 'use new'}</span></summary>
    <table><tr><th></th><th>Saved now</th><th>From ${src}</th></tr><tr><td class="muted">All</td><td>${cell(c.old)}</td><td>${c.got != null && c.why === 'cut' ? `${c.nu.total} points<br>${c.got} of 7 answers` : cell(c.nu)}</td></tr>${c.rows.map(([k, a, b]) => `<tr><td class="muted">R${k + 1}</td><td>${an(a)}</td><td>${an(b)}</td></tr>`).join('')}</table>
    ${opt(c, i, 'old', 'Keep the saved copy')}${opt(c, i, 'new', `Use the copy from ${src}`)}</details>`,
    )
    .join(
      '',
    )}${C.length > S ? `<p class="muted" style="margin:6px 0 0">${C.length - S} more days clash. They follow “Keep all saved” or “Use all from ${src}”.</p>` : ''}</div>`;
}
function clashWire(box, C, done) {
  const show = () => {
    C.forEach((c, i) => {
      const s = box.querySelector(`[data-cfs="${i}"]`);
      if (!s) return;
      s.textContent = c.pick === 'old' ? 'keep saved' : 'use new';
      box.querySelectorAll(`[data-cf="${i}"]`).forEach((r) => {
        r.checked = r.value === c.pick;
      });
    });
    if (done) done();
  };
  box.querySelectorAll('[data-cf]').forEach(
    (r) =>
      (r.onchange = () => {
        C[+r.dataset.cf].pick = r.value;
        show();
      }),
  );
  box.querySelectorAll('[data-cfall]').forEach(
    (b) =>
      (b.onclick = () => {
        C.forEach((c) => {
          c.pick = b.dataset.cfall;
        });
        show();
      }),
  );
  show();
}
const pickOf = (C) => {
  const m = new Map(C.map((c) => [c.day, c.pick]));
  return (n) => m.get(n);
};
const fullDay = (d) => !!(d && d.rounds && d.rounds.length === 7);
function mergeDay(old, nu, pick) {
  if (!old) return nu;
  if (pick === 'new')
    return { ...nu, ...(nu.note || old.note ? { note: nu.note || old.note } : {}) };
  if (pick === 'old') return old;
  const keep = fullDay(old) && !fullDay(nu),
    d = { ...(keep ? old : nu) },
    o = keep ? nu : old;
  if (d.pct == null && o.pct != null && o.total === d.total) d.pct = o.pct;
  if (!keep && fullDay(old))
    d.rounds = d.rounds.map((r, i) =>
      r.picks == null &&
      old.rounds[i].picks != null &&
      old.rounds[i].q === r.q &&
      old.rounds[i].a === r.a
        ? { ...r, picks: old.rounds[i].picks }
        : r,
    );
  const note = old.note || nu.note;
  if (note) d.note = note;
  return d;
}
function mergeIn(list, msg, fr, ex, pick) {
  const b1 = fr ? friendsSnap() : null,
    b2 = ex ? extraSnap() : null,
    back =
      b1 || b2
        ? () => {
            if (b1) b1();
            if (b2) b2();
          }
        : null;
  commit(
    msg,
    () => {
      if (fr) addFriends(fr);
      if (ex) extraAdd(ex);
      const map = new Map(store.days.map((x) => [x.day, x]));
      list.forEach((x) => map.set(x.day, mergeDay(map.get(x.day), x, pick && pick(x.day))));
      store.days = [...map.values()];
    },
    back || undefined,
  );
}
$('fileImport').onchange = (e) => {
  const f = e.target.files[0];
  if (!f) return;
  if (f.size > FILE_MAX) {
    e.target.value = '';
    hideModal('mgModal');
    badImport('That file is too big to be a Trackrill backup, so nothing was added.');
    return;
  }
  const rd = new FileReader();
  rd.onload = () => {
    e.target.value = '';
    hideModal('mgModal');
    takeText(String(rd.result || ''), 'file');
  };
  rd.onerror = () => {
    e.target.value = '';
    alertMsg('dataMsg', 'That file couldn’t be read. Try saving it again.', true);
  };
  rd.readAsText(f);
};
// a backup (JSON), a move link, or neither, found in a file or shared text
function backupDays(t) {
  try {
    const d = JSON.parse(t);
    if (!d || !Array.isArray(d.days)) return null;
    const ok = migrate({ v: d.v, days: d.days.map(normDay).filter(Boolean) }).days;
    return ok.length ? ok : null;
  } catch (_) {
    return null;
  }
}
function findMove(t) {
  const m = String(t).match(/#move=([A-Za-z0-9_.\-]+)/);
  return m ? m[1] : null;
}
// decide what came in and ask before adding anything; returns false if it is not a backup or move link
function takeText(t, from) {
  const days = backupDays(t.trim()),
    bf = backupFriends(t.trim());
  if (days || bf) {
    askImport(days || [], from, bf, extraIn(t.trim()));
    return true;
  }
  const mv = findMove(t);
  if (mv) {
    openMove(mv);
    return true;
  }
  const fr = findFriend(t);
  if (fr) {
    openFriend(fr);
    return true;
  }
  if (from === 'file') {
    badImport(
      'That file isn’t a Trackrill backup, so nothing was added. On the other device, use <b>Send backup</b> or <b>Download backup file</b> and send the file it makes.',
    );
    return true;
  }
  return false;
}
function badImport(html) {
  $('moveTitle').textContent = 'Nothing added';
  $('moveTxt').innerHTML = html;
  $('moveGo').classList.add('hidden');
  $('moveNo').textContent = 'OK';
  showModal('moveModal');
}
function askImport(days, from, fr, ex) {
  const s = [...days].sort((a, b) => a.day - b.day),
    have = new Set(store.days.map((d) => d.day)),
    both = s.filter((d) => have.has(d.day)).length,
    clash = clashes(s),
    same = both - clash.length,
    fresh = s.length - both,
    kept = store.days.filter((d) => !s.some((x) => x.day === d.day)).length;
  const what = from === 'link' ? 'This link carries' : 'This backup has',
    n = (x) => `${x} dive${x === 1 ? '' : 's'}`;
  $('moveTitle').textContent =
    from === 'link'
      ? 'Add dives from another device?'
      : s.length
        ? 'Add dives from this backup?'
        : 'Add friends from this backup?';
  let h = s.length
    ? `${what} <b>${n(s.length)}</b> (#${s[0].day}–#${s.at(-1).day}).`
    : `${what} no dives.`;
  if (!s.length);
  else if (!store.days.length) h += ` They’ll be added to Trackrill on this device.`;
  else {
    h += fresh
      ? ` ${fresh === s.length ? 'All of them are' : fresh + ' of them ' + (fresh > 1 ? 'are' : 'is')} new and will be added.`
      : '';
    h += same
      ? ` ${same} ${same > 1 ? 'are' : 'is'} already here and will be replaced by the ${from === 'link' ? 'link' : 'file'}’s version.`
      : '';
    h += kept ? ` Your other ${n(kept)} on this device stay as they are.` : '';
  }
  if (goalsTxt(ex)) h += ` It also brings ${goalsTxt(ex)}.`;
  if (fr)
    h += `<label class="fsr"><input type="checkbox" id="impFr" checked> <span>Also add ${friendsNote(fr)}</span></label>`;
  h += ' You can undo it right after.';
  $('moveTxt').innerHTML = h + clashHtml(clash, from === 'link' ? 'the link' : 'the backup');
  clashWire($('moveTxt'), clash);
  $('moveGo').classList.remove('hidden');
  $('moveGo').textContent = 'Add them';
  $('moveNo').textContent = 'Cancel';
  $('moveGo').onclick = () => {
    if (tourStep) endTour();
    if (DEMO) exitDemo(true);
    hideModal('mgModal');
    const F = fr && $('impFr').checked ? fr : null;
    hideModal('moveModal');
    if (!s.length && !F) return;
    mergeIn(
      s,
      `Added ${[s.length ? n(s.length) : '', F ? (F.list.length ? 'friends' : 'your card name') : ''].filter(Boolean).join(' and ')} from the ${from === 'link' ? 'link' : 'backup'}.`,
      F,
      ex,
      pickOf(clash),
    );
    showView(s.length ? 'dash' : 'friends');
  };
  showModal('moveModal');
}
$('btnReset').onclick = (e) => {
  const b = e.target;
  if (b.dataset.armed !== '1') {
    b.dataset.armed = '1';
    b.textContent = `${Tap} again to reset`;
    setTimeout(() => {
      b.dataset.armed = '';
      b.textContent = 'Delete all data';
    }, 4000);
    return;
  }
  const b1 = friendsSnap(),
    b2 = extraSnap();
  commit(
    'All data deleted.',
    () => {
      store = { v: DATA_V, days: seed() };
      if (!store.days.length) {
        friendsClear();
        goalsSet([]);
      }
    },
    () => {
      b1();
      b2();
    },
  );
  b.dataset.armed = '';
  b.textContent = 'Delete all data';
  alertMsg('dataMsg', 'All data deleted.', false);
};

/* ---------- 1.7: look back (Explore tab, category pages, month recap, score spread, score chart options) ---------- */
const isFull = (d) => !!(d.rounds && d.rounds.length === 7);
const isBlank = (r) => r.un && (r.a === '—' || r.a === '-' || !r.a.trim());
// a dive's date in lists: short, with the year only when it isn't this year; the full date and dive number on hover
// (formatters are kept, since making a new one per date is slow in long lists)
const DF_S = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }),
  DF_L = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
const dShort = (n) => {
  const d = dateOf(n),
    y = d.getUTCFullYear();
  return DF_S.format(d) + (y === new Date().getFullYear() ? '' : ` ${String(y).slice(2)}`);
};
const dLong = (n) => `${DF_L.format(dateOf(n))} · dive #${n}`;
const dLink = (n, cls = '') =>
  `<button class="lnk dl ${cls}" data-day="${n}" title="${dLong(n)}">${dShort(n)}</button>`;
const monYear = (k) => `${MONTHS[k % 12]} ${Math.floor(k / 12)}`;
const MONTH_MIN = 5; // a month needs this many dives before it gets its own stats
function monthsOf(days) {
  const by = new Map();
  days.forEach((d) => {
    const k = ymOf(d.day);
    if (!by.has(k)) by.set(k, []);
    by.get(k).push(d);
  });
  return by;
}
const goodMonths = (by) =>
  [...by.keys()].filter((k) => by.get(k).length >= MONTH_MIN).sort((a, b) => b - a);
const opts = (list, sel) =>
  list
    .map(
      ([v, t]) =>
        `<option value="${esc(v)}"${String(v) === String(sel) ? ' selected' : ''}>${esc(t)}</option>`,
    )
    .join('');
const FMTS = [
  ['ex', 'With an example (“like X”)', (q) => /\(like |like the |like an? /i.test(q)],
  ['let', 'Letter and word rules', (q) => LETTER.test(q)],
  ['num', 'With a number threshold', (q) => /\d/.test(q)],
];
const NOFMT = 'No special format';
const fmtsOf = (q) => {
  const o = FMTS.filter((f) => f[2](q)).map((f) => f[1]);
  return o.length ? o : [NOFMT];
};
const answerHtml = (r) =>
  isBlank(r)
    ? '<span class="muted">nothing typed</span>'
    : r.un
      ? `<span class="muted">typed “${esc(r.a)}”, not accepted</span>`
      : `<b>${esc(r.a)}</b>${r.pl ? ' <span class="pill">PL</span>' : ''}`;
const qRow = (r, cat) =>
  `<div class="qr"><div class="qq">${esc(r.q)}${cat ? ` <span class="muted">· ${esc(r.cat)}</span>` : ''}</div><div class="qa">${answerHtml(r)}</div><div class="qp" style="color:var(--t${r.p})">${r.p} <span class="muted">${TIER[r.p]}</span></div>${dLink(r.day, 'qd')}</div>`;

/* numbers for a set of dives, and a table that puts two sets side by side */
function setStats(list) {
  const tt = list.map((d) => d.total),
    R = allRounds(list.filter(isFull)),
    pcts = list.filter((d) => d.pct != null).map((d) => d.pct),
    share = (f) => (R.length ? (R.filter(f).length / R.length) * 100 : null);
  const cats = CATS.map((c) => {
      const a = R.filter((r) => r.cat === c);
      return { c, n: a.length, avg: mean(a.map((r) => r.p)) };
    }),
    ranked = cats.filter((x) => x.n >= 4).sort((a, b) => b.avg - a.avg);
  return {
    n: list.length,
    avg: mean(tt),
    best: tt.length ? Math.max(...tt) : 0,
    dc: share((r) => r.p >= 85),
    miss: share((r) => r.p === 0),
    pct: pcts.length >= 3 ? mean(pcts) : null,
    m: tt.reduce((x, y) => x + y, 0) * 10,
    R,
    cats,
    top: ranked[0],
    low: ranked.length > 1 ? ranked.at(-1) : null,
  };
}
const chgTxt = (x, y, inv) =>
  x == null || y == null
    ? ''
    : (() => {
        const v = r0(x - y);
        return v === 0
          ? '<span class="muted">same</span>'
          : `<b style="color:${v > 0 !== !!inv ? 'var(--good)' : 'var(--bad)'}">${v > 0 ? '+' : ''}${v}</b>`;
      })();
function cmpTable(nA, a, nB, b, more) {
  const ch = chgTxt,
    pct = (x) => (x == null ? '–' : r0(x) + '%');
  const rows = [
    [more ? 'Dives' : 'Days logged', b.n, a.n, ''],
    ['Average', r0(b.avg), r0(a.avg), ch(a.avg, b.avg)],
    ['Best day', b.best, a.best, ch(a.best, b.best)],
    ['Deep cuts or better', pct(b.dc), pct(a.dc), ch(a.dc, b.dc)],
    ['Misses', pct(b.miss), pct(a.miss), ch(a.miss, b.miss, true)],
    ...(more && (a.pct != null || b.pct != null)
      ? [['Better than (avg)', pct(b.pct), pct(a.pct), ch(a.pct, b.pct)]]
      : []),
    ['Best category', b.top ? esc(b.top.c) : '–', a.top ? esc(a.top.c) : '–', ''],
    ['Weakest category', b.low ? esc(b.low.c) : '–', a.low ? esc(a.low.c) : '–', ''],
  ];
  return `<table class="mt"><tr><th></th><th class="n">${esc(nB)}</th><th class="n">${esc(nA)}</th><th class="n">Change</th></tr>${rows.map((r) => `<tr><td>${r[0]}</td><td class="n">${r[1]}</td><td class="n">${r[2]}</td><td class="n">${r[3]}</td></tr>`).join('')}</table>`;
}

/* ---------- month vs month, any pair ---------- */
let mvA = null,
  mvB = null;
function renderMonth(days) {
  const by = monthsOf(days),
    ks = goodMonths(by),
    el = $('gMonth'),
    pick = $('monthPick');
  const pair = ks.find((k) => by.has(k - 1) && by.get(k - 1).length >= MONTH_MIN);
  let A = pair ?? null,
    B = pair != null ? pair - 1 : null;
  if (A == null && ks.length >= 2) {
    A = ks[0];
    B = ks[1];
  }
  if (A == null) {
    $('monthTitle').textContent = 'Month vs month';
    pick.classList.add('hidden');
    el.querySelector('.gbody').classList.add('hidden');
    const cur = by.get(ymOf(days.at(-1).day)) || [];
    el.querySelector('.glock').innerHTML =
      `<div class="lock"><b>Needs two months with ${MONTH_MIN}+ days each</b><br>This month has ${cur.length} so far.<div class="bar"><i style="width:${Math.min(100, r0((cur.length / MONTH_MIN) * 100))}%"></i></div></div>`;
    return;
  }
  if (ks.includes(mvA) && ks.includes(mvB) && mvA !== mvB) {
    A = mvA;
    B = mvB;
  } else mvA = mvB = null;
  el.querySelector('.gbody').classList.remove('hidden');
  el.querySelector('.glock').innerHTML = '';
  const yr = Math.floor(A / 12) !== Math.floor(B / 12) && Math.abs(A - B) > 1,
    nm = (k) => (yr ? monYear(k) : MONTHS[k % 12]),
    sh = (k) => MONTHS[k % 12].slice(0, 3) + (yr ? ` ${Math.floor(k / 12)}` : '');
  $('monthTitle').textContent = `${nm(A)} vs ${nm(B)}`;
  pick.classList.toggle('hidden', ks.length < 3);
  if (ks.length >= 3) {
    const o = ks.map((k) => [k, monYear(k)]);
    $('mvB').innerHTML = opts(o, B);
    $('mvA').innerHTML = opts(o, A);
  }
  $('monthBody').innerHTML = cmpTable(sh(A), setStats(by.get(A)), sh(B), setStats(by.get(B)));
}
// picking the month that's already on the other side swaps the two
$('mvA').onchange = $('mvB').onchange = (e) => {
  const a = +$('mvA').value,
    b = +$('mvB').value,
    oldA = mvA,
    oldB = mvB,
    by = monthsOf(sorted()),
    ks = goodMonths(by);
  const pr = ks.find((k) => ks.includes(k - 1)),
    wasA = oldA ?? pr ?? ks[0],
    wasB = oldB ?? (pr != null ? pr - 1 : ks[1]);
  mvA = a;
  mvB = b;
  if (a === b) {
    if (e.target.id === 'mvA') mvB = wasA;
    else mvA = wasB;
  }
  renderMonth(sorted());
  tableHints();
};

/* ---------- month recap ---------- */
let mrM = null;
function recapData(k, by) {
  const list = by.get(k),
    s = setStats(list),
    tn = todayNum(),
    cur = tn != null && k >= ymOf(tn),
    prev = by.get(k - 1),
    bestDays = list.filter((d) => d.total === s.best).map((d) => d.day);
  const mp = s.R.length ? Math.max(...s.R.map((r) => r.p)) : 0;
  return {
    k,
    list,
    s,
    cur,
    prev: prev && prev.length >= MONTH_MIN ? setStats(prev) : null,
    bestDays,
    mp,
    tops: mp > 0 ? s.R.filter((r) => r.p === mp) : [],
    tiers: [100, 85, 60, 30, 10, 0].map((t) => [t, s.R.filter((r) => r.p === t).length]),
  };
}
// one Recap card: last week or a month. It opens on the month in the first week after one ends, or when there's no last week
let rcMode = null;
function renderMonthRecap(days) {
  const by = monthsOf(days),
    ks = goodMonths(by),
    card = $('gRecap'),
    week = !card.classList.contains('hidden'),
    tn = todayNum(),
    now = tn != null ? ymOf(tn) : Infinity,
    done = ks.find((k) => k < now);
  const fresh = done === now - 1 && dateOf(tn).getUTCDate() <= 7,
    m = ks.length && (!week || (rcMode ? rcMode === 'm' : fresh));
  card.classList.toggle('hidden', !week && !ks.length);
  $('rcSeg').classList.toggle('hidden', !week || !ks.length);
  $('rcSeg')
    .querySelectorAll('button')
    .forEach((b) => {
      const on = (b.dataset.r === 'm') === !!m;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
  $('rcWeek').classList.toggle('hidden', !!m);
  $('rcMonth').classList.toggle('hidden', !m);
  if (!m) return;
  const k = ks.includes(mrM) ? mrM : (done ?? ks[0]),
    x = recapData(k, by),
    s = x.s;
  const label = (m) => monYear(m) + (m >= now ? ' so far' : '');
  $('mrTitle').textContent = ks.length < 2 ? label(k) : '';
  const sel = $('mrPick');
  sel.classList.toggle('hidden', ks.length < 2);
  sel.innerHTML = opts(
    ks.map((m) => [m, label(m)]),
    k,
  );
  const li = [
    `Average <b>${r0(s.avg)}</b> per dive${x.prev ? ` (${deltaTxt(s.avg - x.prev.avg)} vs ${MONTHS[(k - 1) % 12]})` : ''}`,
    `Best dive: <b>${s.best}</b> <span class="muted">(${x.bestDays
      .slice(-3)
      .map((d) => dLink(d))
      .join(', ')})</span>`,
  ];
  if (x.tops.length)
    li.push(
      x.tops.length === 1
        ? `Best catch: <b>${esc(x.tops[0].a)}</b> for “${esc(x.tops[0].q)}” <span class="muted">(${x.mp}, ${TIER[x.mp]})</span>`
        : `Best catches: <b>${x.tops.length}</b> at ${x.mp} points <span class="muted">(${TIER[x.mp]})</span>, for example <b>${esc(x.tops.at(-1).a)}</b>`,
    );
  if (s.top)
    li.push(
      `Strongest: <b>${esc(s.top.c)}</b> (${r0(s.top.avg)} avg)${s.low ? ` · Toughest: <b>${esc(s.low.c)}</b> (${r0(s.low.avg)} avg)` : ''}`,
    );
  li.push(`Depth: <b>${kmTxt(s.m)}</b>`);
  $('mrBody').innerHTML =
    `<ul class="tight" style="margin:0">${li.map((t) => `<li>${t}</li>`).join('')}</ul>${
      s.R.length
        ? `<p style="margin:10px 0 0;font-size:calc(14px*var(--fs,1))">${x.tiers
            .filter((t) => t[1])
            .map(([t, n]) => `${tierDot(t)}${n}× ${TIER[t]}`)
            .join(' &nbsp;')}</p>`
        : ''
    }`;
  // other side of the card: the month's 7 best catches, rarest first when points are equal
  const top7 = s.R.filter((r) => r.p > 0)
    .sort((a, b) => b.p - a.p || (a.picks ?? 1e9) - (b.picks ?? 1e9))
    .slice(0, 7);
  $('mrShare').onclick = () =>
    openShareWith(
      () => drawRecap(x),
      `trackrill-${MONTHS[k % 12].toLowerCase()}-${Math.floor(k / 12)}.png`,
      `My ${monYear(k)}${x.cur ? ' so far' : ''} in Krillion: ${r0(s.avg)} on average, best ${s.best}`,
      top7.length === 7
        ? () =>
            drawAnswers({ rounds: top7 }, $('shareCanvas'), 'Best catches', [
              label(k),
              `${r0(s.avg)} per dive`,
            ])
        : null,
    );
}
const kmTxt = (m) =>
  m >= 1000
    ? `${(m / 1000).toLocaleString('en', { maximumFractionDigits: m >= 1e5 ? 0 : 1 })} km`
    : `${r0(m)} m`;
$('rcSeg').onclick = (e) => {
  const b = e.target.closest('button');
  if (b && !b.classList.contains('on')) {
    rcMode = b.dataset.r;
    segOn(b);
    morph($('rcBody'), () => {
      renderRecap(sorted());
      renderMonthRecap(sorted());
    });
  }
};
$('mrPick').onchange = () => {
  mrM = +$('mrPick').value;
  morph($('mrBody'), () => {
    renderRecap(sorted());
    renderMonthRecap(sorted());
  });
};
$('mrBody').addEventListener('click', (e) => {
  const t = e.target.closest('[data-day]');
  if (t) openDay(+t.dataset.day);
});
function drawRecap(o) {
  const c = $('shareCanvas'),
    x = c.getContext('2d'),
    W = 1080,
    H = 1080,
    s = o.s,
    b = bearing(r0(s.avg));
  c.width = W;
  c.height = H;
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#103a62');
  g.addColorStop(1, '#04101f');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  const F = (w, z) => `${w} ${z}px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`;
  const box = (X, Y, w, h, r) => {
    x.beginPath();
    if (x.roundRect) x.roundRect(X, Y, w, h, r);
    else x.rect(X, Y, w, h);
    x.fill();
  };
  const fit = (t, w, z, max) => {
    do x.font = F(w, z);
    while (x.measureText(t).width > max && --z > 18);
  };
  x.textBaseline = 'alphabetic';
  x.textAlign = 'left';
  x.fillStyle = '#8fa6bd';
  x.font = F(700, 40);
  x.fillText('TRACKRILL', 80, 120);
  x.textAlign = 'right';
  x.font = F(600, 40);
  x.fillText(`${monYear(o.k)}${o.cur ? ' so far' : ''}`, W - 80, 120);
  x.textAlign = 'center';
  x.fillStyle = '#ffffff';
  x.font = F(800, 220);
  x.fillText(String(r0(s.avg)), W / 2, 380);
  x.fillStyle = '#b8c7d6';
  x.font = F(400, 38);
  x.fillText('points per dive on average', W / 2, 442);
  x.fillStyle = TC[b.t];
  x.font = F(700, 56);
  x.fillText(b.n, W / 2, 522);
  const T = [
    ['Best dive', String(s.best)],
    ['Depth', kmTxt(s.m)],
  ];
  if (o.mp) T.push(['Best catch', TIER[o.mp] + (o.tops.length > 1 ? ` ×${o.tops.length}` : '')]);
  if (s.top) T.push(['Strongest category', s.top.c]);
  T.forEach(([l, v], i) => {
    const X = 80 + (i % 2) * 470,
      Y = 580 + Math.floor(i / 2) * 150;
    x.fillStyle = '#ffffff14';
    box(X, Y, 450, 130, 22);
    x.textAlign = 'left';
    x.fillStyle = '#8fa6bd';
    x.font = F(400, 28);
    x.fillText(l, X + 28, Y + 46);
    x.fillStyle = '#ffffff';
    fit(v, 700, 44, 394);
    x.fillText(v, X + 28, Y + 100);
  });
  const tot = o.tiers.reduce((a, t) => a + t[1], 0);
  if (tot) {
    let X = 80;
    const wAll = 920;
    o.tiers
      .filter((t) => t[1])
      .forEach(([t, n]) => {
        const w = (n / tot) * wAll;
        x.fillStyle = TC[t];
        x.fillRect(X, 900, Math.max(2, w - 4), 44);
        if (w >= 54) {
          x.textAlign = 'center';
          x.fillStyle = t === 0 ? '#ffffff' : '#0b1a2b';
          x.font = F(700, 26);
          x.fillText(pctTxt((n / tot) * 100), X + (w - 4) / 2, 931);
        }
        X += w;
      });
    // names under the bar, spread evenly so short segments stay readable
    x.font = F(400, 24);
    const L = o.tiers.filter((t) => t[1]),
      ws = L.map(([t]) => x.measureText(TIER[t]).width + 26),
      gap = (920 - ws.reduce((a, w) => a + w, 0)) / Math.max(1, L.length - 1),
      gp = Math.min(gap, 46);
    let lx = 80;
    x.textAlign = 'left';
    L.forEach(([t], i) => {
      x.fillStyle = TC[t];
      x.beginPath();
      x.arc(lx + 8, 974, 8, 0, 7);
      x.fill();
      x.fillStyle = '#b8c7d6';
      x.fillText(TIER[t], lx + 22, 982);
      lx += ws[i] + gp;
    });
  }
  x.textAlign = 'center';
  x.fillStyle = '#8fa6bd';
  x.font = F(400, 30);
  x.fillText('Krillion daily dive · tracked with Trackrill', W / 2, 1045);
}

/* ---------- daily score chart: lines to show, drag to zoom ---------- */
const TR_KEY = KEY + '-trend',
  LONG = 30,
  LONG_GATE = 45;
let trOn = (() => {
  const d = { d: 1, a7: 1, a30: 0, avg: 0 };
  try {
    const s = JSON.parse(localStorage.getItem(TR_KEY));
    if (s && typeof s === 'object') for (const k in d) if (k in s) d[k] = s[k] ? 1 : 0;
  } catch (_) {}
  return d;
})();
// trHist: the ranges you zoomed in from, so Zoom out goes back one step
let trTools = false,
  trZoom = null,
  trHist = [],
  trSel = null,
  trDays = [];
function trGo(z) {
  if (z) trHist.push(trZoom);
  else trHist = [];
  trZoom = z;
  renderTrend(sorted());
}
function trBack() {
  trZoom = trHist.pop() || null;
  if (!trZoom) trHist = [];
  renderTrend(sorted());
}
function renderTrend(days) {
  const N = days.length,
    T = $('trendTools'),
    O = $('trOpt');
  if (!gate('gTrend', N, GATE.trend, 'The score trend')) {
    [T, O, $('trInfo'), $('trOut')].forEach((e) => e.classList.add('hidden'));
    $('trendSub').textContent = '';
    if (charts.cTrend) {
      charts.cTrend.destroy();
      delete charts.cTrend;
    }
    return;
  }
  const tot = days.map((d) => d.total),
    sub = css('--sub'),
    grid = css('--line'),
    acc = css('--acc'),
    acc2 = css('--acc2'),
    avgC = css('--good');
  let sum = 0;
  const avail = { d: 1, a7: N >= GATE.avg7, a30: N >= LONG_GATE, avg: N >= GATE.avg7 },
    on = (k) => avail[k] && trOn[k];
  const L = {
    d: {
      label: 'Daily score',
      data: tot,
      borderColor: acc,
      backgroundColor: acc,
      borderWidth: 1.5,
      tension: 0,
    },
    a7: {
      label: '7-day average',
      data: tot.map((_, i) => r0(mean(tot.slice(Math.max(0, i - 6), i + 1)))),
      borderColor: acc2,
      backgroundColor: acc2,
      borderWidth: 2.5,
      pointRadius: 0,
      borderDash: [6, 4],
      tension: 0.3,
    },
    a30: {
      label: `${LONG}-dive average`,
      data: tot.map((_, i) => (i < LONG - 1 ? null : r0(mean(tot.slice(i - LONG + 1, i + 1))))),
      borderColor: '#9877ff',
      backgroundColor: '#9877ff',
      borderWidth: 2.5,
      pointRadius: 0,
      tension: 0.3,
    },
    avg: {
      label: 'Average so far',
      data: tot.map((t, i) => {
        sum += t;
        return r0(sum / (i + 1));
      }),
      borderColor: avgC,
      backgroundColor: avgC,
      borderWidth: 2,
      pointRadius: 0,
      borderDash: [2, 3],
      tension: 0.3,
    },
  };
  let show = Object.keys(L).filter(on);
  if (!show.length) show = ['d'];
  let lo = 0,
    hi = N - 1;
  if (trZoom) {
    lo = days.findIndex((d) => d.day >= trZoom[0]);
    hi = days.findLastIndex
      ? days.findLastIndex((d) => d.day <= trZoom[1])
      : days.reduce((a, d, i) => (d.day <= trZoom[1] ? i : a), -1);
    if (lo < 0 || hi - lo < 2) {
      trZoom = null;
      trHist = [];
      lo = 0;
      hi = N - 1;
    }
  }
  const vis = (trDays = days.slice(lo, hi + 1));
  $('trendSub').textContent =
    show.length === 1
      ? show[0] === 'd'
        ? ''
        : `: ${L[show[0]].label}`
      : show[0] === 'd' && show.length === 2
        ? ` and ${L[show[1]].label}`
        : '';
  O.classList.toggle('hidden', N < GATE.avg7);
  T.classList.toggle('hidden', N < GATE.avg7 || !trTools);
  O.setAttribute('aria-expanded', trTools);
  $('trInfo').classList.toggle('hidden', !!trZoom || !trTools);
  $('trOut').classList.toggle('hidden', !trZoom);
  $('trLines').innerHTML = Object.keys(L)
    .filter((k) => avail[k])
    .map(
      (k) =>
        `<button class="tg${show.includes(k) ? ' on' : ''}" data-l="${k}" aria-pressed="${show.includes(k)}"><i style="background:${L[k].borderColor}"></i>${L[k].label}</button>`,
    )
    .join('');
  const Z = [
      [30, 'Last 30'],
      [90, 'Last 90'],
    ].filter(([n]) => N > n),
    cur = !trZoom
      ? 'all'
      : hi === N - 1 && Z.some(([n]) => n === vis.length)
        ? String(vis.length)
        : '';
  $('trZoom').innerHTML = Z.length
    ? [['all', 'All'], ...Z.map(([n, t]) => [String(n), t]).reverse()]
        .map(
          ([v, t]) =>
            `<button data-z="${v}" class="${v === cur ? 'on' : ''}" aria-pressed="${v === cur}">${t}</button>`,
        )
        .join('')
    : '';
  $('trZoom').classList.toggle('hidden', !Z.length);
  $('trInfo').textContent = `Drag ${TOUCH ? 'sideways ' : ''}across the chart to zoom in.`;
  $('trOut').innerHTML = trZoom
    ? `<div class="t"><span>${dShort(vis[0].day)} – ${dShort(vis.at(-1).day)}</span>, <span>average <b>${r0(mean(vis.map((d) => d.total)))}</b></span></div>${trHist.some(Boolean) ? '<button class="o" data-z="out">Zoom out</button>' : ''}<button class="b" data-z="all">Show all</button>`
    : '';
  const ds = show.map((k) => ({
      ...L[k],
      data: L[k].data.slice(lo, hi + 1),
      ...(k === 'd' ? { pointRadius: vis.length > 60 ? 1.5 : 2.5 } : {}),
    })),
    W = $('cTrend').parentNode.clientWidth;
  const bands = {
    id: 'bands',
    beforeDatasetsDraw(c) {
      const {
        ctx,
        chartArea: a,
        scales: { y },
      } = c;
      ctx.save();
      BEAR.forEach((b) => {
        const y1 = y.getPixelForValue(Math.min(b.hi + 1, 700)),
          y0 = y.getPixelForValue(b.lo);
        ctx.fillStyle = TC[b.t] + '14';
        ctx.fillRect(a.left, y1, a.right - a.left, y0 - y1);
        ctx.fillStyle = css('--t' + b.t);
        ctx.font = `${fsz(11)}px system-ui`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          b.n === 'One in a krillion' ? '1 in a krillion' : b.n,
          a.right + 6,
          (y0 + Math.max(y1, a.top)) / 2,
        );
        ctx.globalAlpha = 1;
      });
      ctx.restore();
    },
    afterDraw(c) {
      if (!trSel || Math.abs(trSel[1] - trSel[0]) < 4) return;
      const { ctx, chartArea: a } = c,
        x0 = Math.max(a.left, Math.min(...trSel)),
        x1 = Math.min(a.right, Math.max(...trSel));
      ctx.save();
      ctx.fillStyle = acc + '33';
      ctx.strokeStyle = acc;
      ctx.fillRect(x0, a.top, x1 - x0, a.bottom - a.top);
      ctx.strokeRect(x0, a.top, x1 - x0, a.bottom - a.top);
      ctx.restore();
    },
  };
  chart('cTrend', {
    type: 'line',
    plugins: [bands],
    data: { labels: vis.map((d) => dShort(d.day)), datasets: ds },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      layout: { padding: { right: 92, top: trZoom ? 50 : 0 } },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            title: (it) => {
              const d = vis[it[0].dataIndex];
              return `Day #${d.day} · ${fmtDate(d.day)}`;
            },
            afterTitle: (it) => bearing(vis[it[0].dataIndex].total).n,
          },
        },
      },
      scales: {
        x: { ticks: { color: sub, maxTicksLimit: W < 480 ? 6 : 14 }, grid: { display: false } },
        y: { min: 0, max: 700, ticks: { color: sub, stepSize: 100 }, grid: { color: grid } },
      },
    },
  });
}
$('trLines').onclick = (e) => {
  const b = e.target.closest('[data-l]');
  if (!b) return;
  const k = b.dataset.l,
    live = [...$('trLines').children].filter((x) => x.classList.contains('on'));
  if (b.classList.contains('on') && live.length === 1) return; // one line always stays
  trOn[k] = b.classList.contains('on') ? 0 : 1;
  if (!DEMO) lsSet(TR_KEY, JSON.stringify(trOn));
  renderTrend(sorted());
  $('trLines').querySelector(`[data-l="${k}"]`).focus();
};
$('trOpt').onclick = () => {
  trTools = !trTools;
  renderTrend(sorted());
};
$('gTrend').addEventListener('click', (e) => {
  const b = e.target.closest('[data-z]');
  if (!b) return;
  const ds = sorted(),
    z = b.dataset.z;
  if (z === 'out') trBack();
  else trGo(z === 'all' ? null : [ds.at(-+z).day, ds.at(-1).day]);
});
if (!TOUCH)
  $('cTrend').addEventListener('dblclick', () => {
    if (trZoom) trGo(null);
  });
{
  const cv = $('cTrend'),
    X = (e) => e.clientX - cv.getBoundingClientRect().left;
  cv.style.touchAction = 'pan-y';
  let pid = null;
  const stop = () => {
    pid = null;
    trSel = null;
    if (charts.cTrend) charts.cTrend.draw();
  };
  cv.addEventListener('pointerdown', (e) => {
    if (e.button || !charts.cTrend || trDays.length < 4) return;
    pid = e.pointerId;
    trSel = [X(e), X(e)];
    try {
      cv.setPointerCapture(pid);
    } catch (_) {}
  });
  cv.addEventListener('pointermove', (e) => {
    if (pid !== e.pointerId || !trSel) return;
    trSel[1] = X(e);
    if (charts.cTrend) charts.cTrend.draw();
  });
  cv.addEventListener('pointercancel', stop);
  cv.addEventListener('pointerup', (e) => {
    if (pid !== e.pointerId || !trSel) return;
    const [a, b] = [Math.min(...trSel), Math.max(...trSel)],
      c = charts.cTrend;
    stop();
    if (b - a < 16 || !c) return;
    const at = (v) =>
        Math.max(
          0,
          Math.min(
            trDays.length - 1,
            c.scales.x.getValueForPixel(Math.max(c.chartArea.left, Math.min(c.chartArea.right, v))),
          ),
        ),
      i = at(a),
      j = at(b);
    if (j - i < 2) return;
    trGo([trDays[i].day, trDays[j].day]);
  });
}

/* ---------- Explore tab ---------- */
let exTab = 'q',
  exF = { q: '', tier: '', cat: '', fmt: '', pl: false, sort: 'new' },
  exOpen = new Set(),
  exMax = {};
const EX = [
    ['q', 'Questions'],
    ['range', 'Compare periods'],
    ['build', 'Stat builder'],
    ['reused', 'Reused answers'],
  ],
  EX_STEP = 60;
$('exSeg').innerHTML = EX.map(([k, t]) => `<button data-x="${k}">${t}</button>`).join('');
$('exSeg').onclick = (e) => {
  const b = e.target.closest('button');
  if (b && b.dataset.x !== exTab) {
    exTab = b.dataset.x;
    segOn(b);
    morph($('exBody'), renderExplore);
  }
};
function openExplore(tab) {
  exTab = tab;
  showView('explore');
}
function renderExplore() {
  const days = sorted(),
    full = days.filter(isFull);
  $('exSeg')
    .querySelectorAll('button')
    .forEach((b) => {
      const on = b.dataset.x === exTab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
  EX.forEach(([k]) => $('ex-' + k).classList.toggle('hidden', k !== exTab || !full.length));
  $('exEmpty').classList.toggle('hidden', !!full.length);
  if (!full.length) return;
  ({ q: exQuestions, range: exRange, build: exBuild, reused: exReused })[exTab](days, full);
  requestAnimationFrame(tableHints);
}

// every question, grouped by category
$('xTier').innerHTML += [100, 85, 60, 30, 10, 0]
  .map((x) => `<option value="${x}">${TIER[x]} (${x})</option>`)
  .join('');
$('xCat').innerHTML += CATS.map((c) => `<option>${esc(c)}</option>`).join('');
$('xFmt').innerHTML += [...FMTS.map((f) => f[1]), NOFMT]
  .map((t) => `<option>${esc(t)}</option>`)
  .join('');
const exSorted = (a) =>
  exF.sort === 'hi'
    ? a.sort((x, y) => y.p - x.p || y.day - x.day)
    : exF.sort === 'lo'
      ? a.sort((x, y) => x.p - y.p || y.day - x.day)
      : a.reverse();
let exGroups = {};
const exRows = (c) => {
  const a = exGroups[c],
    m = exMax[c] || EX_STEP;
  return (
    a
      .slice(0, m)
      .map((r) => qRow(r))
      .join('') +
    (a.length > m
      ? `<button class="o" data-more="${esc(c)}" style="margin-top:8px">Show ${Math.min(EX_STEP, a.length - m)} more of ${a.length - m}</button>`
      : '') +
    `<p style="margin:10px 0 4px"><button class="lnk" data-cat="${esc(c)}">${esc(c)} page</button></p>`
  );
};
function exQuestions(days, full) {
  const f = exF,
    q = f.q.trim().toLowerCase(),
    R = allRounds(full),
    active = !!(q || f.tier !== '' || f.cat || f.fmt || f.pl);
  $('xSearch').value !== f.q && ($('xSearch').value = f.q);
  $('xTier').value = f.tier;
  $('xCat').value = f.cat;
  $('xFmt').value = f.fmt;
  $('xPl').checked = f.pl;
  $('xSort').value = f.sort;
  $('xReset').classList.toggle('hidden', !active);
  const hit = R.filter(
    (r) =>
      (!q || (r.q + ' ' + r.a).toLowerCase().includes(q)) &&
      (f.tier === '' || r.p === +f.tier) &&
      (!f.cat || r.cat === f.cat) &&
      (!f.fmt || fmtsOf(r.q).includes(f.fmt)) &&
      (!f.pl || r.pl),
  );
  exGroups = {};
  CATS.forEach((c) => {
    const a = hit.filter((r) => r.cat === c);
    if (a.length) exGroups[c] = exSorted(a);
  });
  $('xCount').textContent = active
    ? `${hit.length} of ${R.length} questions${hit.length ? `, ${r0(mean(hit.map((r) => r.p)))} points on average` : ''}`
    : `${R.length} questions, ${r0(mean(R.map((r) => r.p)))} points on average`;
  const auto = (active && hit.length <= 40) || !!f.cat;
  $('xList').innerHTML = hit.length
    ? Object.entries(exGroups)
        .map(([c, a]) => {
          const o = auto || exOpen.has(c);
          return `<details data-c="${esc(c)}"${o ? ' open' : ''}><summary><b>${esc(c)}</b><span class="muted" style="margin-left:auto;white-space:nowrap">${a.length} · ${r0(mean(a.map((r) => r.p)))} avg</span></summary><div class="xb">${o ? exRows(c) : ''}</div></details>`;
        })
        .join('')
    : '<p class="muted">No questions match these filters.</p>';
}
$('xList').addEventListener(
  'toggle',
  (e) => {
    const d = e.target,
      c = d.dataset && d.dataset.c;
    if (!c || !exGroups[c]) return;
    const b = d.querySelector('.xb');
    if (d.open) {
      exOpen.add(c);
      if (!b.innerHTML) b.innerHTML = exRows(c);
    } else exOpen.delete(c);
  },
  true,
);
const exChange = () => {
  exF = {
    q: $('xSearch').value,
    tier: $('xTier').value,
    cat: $('xCat').value,
    fmt: $('xFmt').value,
    pl: $('xPl').checked,
    sort: $('xSort').value,
  };
  exMax = {};
  renderExplore();
};
['xTier', 'xCat', 'xFmt', 'xPl', 'xSort'].forEach((id) => ($(id).onchange = exChange));
let exT = null;
$('xSearch').oninput = () => {
  clearTimeout(exT);
  exT = setTimeout(exChange, 150);
};
$('xReset').onclick = () => {
  clearTimeout(exT);
  exF = { q: '', tier: '', cat: '', fmt: '', pl: false, sort: exF.sort };
  exOpen.clear();
  exMax = {};
  renderExplore();
};
$('v-explore').addEventListener('click', (e) => {
  const d = e.target.closest('[data-day]');
  if (d) return openDay(+d.dataset.day);
  const c = e.target.closest('[data-cat]');
  if (c) return openCat(c.dataset.cat);
  const m = e.target.closest('[data-more]');
  if (m) {
    const k = m.dataset.more;
    exMax[k] = (exMax[k] || EX_STEP) + EX_STEP;
    m.closest('.xb').innerHTML = exRows(k);
  }
});

// periods, shared by Compare periods and the stat builder: the last 7, 30 or 90 dives, all time, or two dates
const PERS = [
    ['7', 'Last 7'],
    ['30', 'Last 30'],
    ['90', 'Last 90'],
    ['all', 'All time'],
    ['custom', 'From–to'],
  ],
  perOk = (v, N) => !(+v >= N);
function perDraw(id, cur, N) {
  const had = $(id).contains(document.activeElement);
  $(id).innerHTML = PERS.map(
    ([v, t]) =>
      `<button class="tg${v === cur ? ' on' : ''}" data-p="${v}" aria-pressed="${v === cur}"${perOk(v, N) ? '' : ` disabled title="Opens after more than ${v} dives"`}>${t}</button>`,
  ).join('');
  if (had) $(id).querySelector('.on').focus({ preventScroll: true });
}
// the dives of a period; o holds the two dates, k and c name the date boxes, def is the range they start on
function perPick(v, o, days, k, c, def) {
  const cust = v === 'custom',
    F = $(k + 'From' + c),
    L = $(k + 'To' + c);
  $(k + 'Dates' + c).classList.toggle('hidden', !cust);
  if (!cust) return { list: v === 'all' ? days : days.slice(-v), msg: '' };
  if (!o.from) o.from = isoOf(def[0].day);
  if (!o.to) o.to = isoOf(def.at(-1).day);
  [
    [F, o.from],
    [L, o.to],
  ].forEach(([e, x]) => {
    e.min = isoOf(days[0].day);
    e.max = isoOf(days.at(-1).day);
    if (e.value !== x) e.value = x;
  });
  const f = dayOfIso(o.from),
    l = dayOfIso(o.to),
    msg =
      f == null || l == null
        ? 'Pick both dates.'
        : f > l
          ? 'The first date is after the second one.'
          : '',
    list = msg ? [] : days.filter((d) => d.day >= f && d.day <= l);
  return { list, msg: msg || (list.length ? '' : 'No dives logged between these dates.') };
}
const isoOf = (n) => dateOf(n).toISOString().slice(0, 10),
  dayOfIso = (s) => {
    const t = Date.parse(s + 'T00:00:00Z');
    return Number.isFinite(t) ? BASE_DAY + Math.round((t - BASE_DATE) / 864e5) : null;
  };

// one period next to another
let rg = { a: '30', b: 'before', A: {}, B: {} };
const RG_MIN = 10;
function exRange(days) {
  const N = days.length,
    ok = N >= RG_MIN;
  $('rgBody').classList.toggle('hidden', !ok);
  $('rgLock').innerHTML = ok ? '' : lockHtml(N, RG_MIN, 'Comparing periods');
  if (!ok) return;
  if (!perOk(rg.a, N)) rg.a = '7';
  const all = rg.a === 'all';
  perDraw('rgA', rg.a, N);
  const pa = perPick(rg.a, rg.A, days, 'rg', '', days.slice(-14)),
    list = pa.list,
    at = list.length ? days.indexOf(list[0]) : 0,
    prev = days.slice(Math.max(0, at - list.length), at),
    early = days.slice(0, at);
  // what it can be compared with: the dives right before it, every dive before it (when that is more), or two dates; never a set that has the period inside
  if (rg.b === 'early' && early.length === prev.length) rg.b = 'before';
  const B = [
      ...(prev.length
        ? [['before', prev.length === 1 ? 'The dive before' : `The ${prev.length} dives before`]]
        : []),
      ...(early.length > prev.length ? [['early', `All ${early.length} dives before`]] : []),
      ['custom', 'From–to'],
    ],
    had = $('rgB').contains(document.activeElement);
  $('rgB').innerHTML = B.map(
    ([v, x]) =>
      `<button class="tg${v === rg.b ? ' on' : ''}" data-p="${v}" aria-pressed="${v === rg.b}">${x}</button>`,
  ).join('');
  if (had) {
    const o = $('rgB').querySelector('.on');
    if (o) o.focus({ preventScroll: true });
  }
  $('rgWith').classList.toggle('hidden', all || !!pa.msg);
  const cust = !all && !pa.msg && rg.b === 'custom',
    pb = cust
      ? perPick('custom', rg.B, days, 'rg', '2', prev.length ? prev : days)
      : (perPick('all', rg.B, days, 'rg', '2'),
        { list: all ? [] : rg.b === 'early' ? early : prev, msg: '' });
  const msg = pa.msg || (pb.msg && `Compared with: ${pb.msg}`),
    other = pb.list,
    nameA = rg.a === 'custom' ? 'These dates' : PERS.find((p) => p[0] === rg.a)[1];
  const kill = () =>
    ['cRgSpread', 'cRgCatch'].forEach((id) => {
      if (charts[id]) {
        charts[id].destroy();
        delete charts[id];
      }
    });
  $('rgOut').classList.toggle('hidden', !!msg);
  $('rgMsg').textContent = msg;
  if (msg) {
    kill();
    return;
  }
  const a = setStats(list),
    none = !other.length,
    b = setStats(other),
    nameB = cust ? 'Other dates' : 'Before',
    GREY = '#9aa8bd',
    nd = (n) => (n === 1 ? 'dive' : `${n} dives`);
  const fd = (x) =>
      `${fmtDate(x[0].day)} – ${fmtDate(x.at(-1).day)} (#${x[0].day}–#${x.at(-1).day})`,
    sw = (c) => `<span class="swt" style="background:${c}"></span>`;
  // the answer first: how the average moved, then the categories that moved most
  const what = all
      ? `all ${N} dives`
      : rg.a === 'custom'
        ? `the ${nd(a.n)} between these dates`
        : `your last ${a.n} dives`,
    df = r0(a.avg) - r0(b.avg),
    than = cust ? `the ${nd(b.n)} you compare with` : `the ${nd(b.n)} before`;
  const CR = a.cats
    .map((x, i) => {
      const y = b.cats[i],
        p = x.n >= 4 ? x.avg : null,
        q = y.n >= 4 ? y.avg : null;
      return { c: x.c, p, q, d: p != null && q != null ? r0(p - q) : null };
    })
    .sort((x, y) =>
      none ? (y.p ?? -1) - (x.p ?? -1) : (y.d ?? -999) - (x.d ?? -999) || (y.p ?? -1) - (x.p ?? -1),
    );
  const mv = CR.filter((x) => x.d != null),
    up = mv[0] && mv[0].d > 0 ? mv[0] : null,
    dn = mv.length && mv.at(-1).d < 0 ? mv.at(-1) : null;
  $('rgHead').innerHTML =
    `<p>You average <b>${r0(a.avg)}</b> over ${what}${none ? '.' : df ? `, <b style="color:var(--${df > 0 ? 'good' : 'bad'})">${Math.abs(df)} ${df > 0 ? 'more' : 'less'}</b> than over ${than} (${r0(b.avg)}).` : `, the same as over ${than}.`}</p>${none ? (all ? '<p>Pick a shorter period to compare it with the dives before.</p>' : '<p>There are no dives before it to compare with. Use From–to to pick other dates.</p>') : up || dn ? `<p>${[up ? `Biggest gain: ${esc(up.c)} (+${up.d})` : '', dn ? `Biggest drop: ${esc(dn.c)} (${dn.d})` : ''].filter(Boolean).join(' · ')}</p>` : ''}`;
  $('rgSpan').innerHTML =
    `${none ? '' : sw(css('--acc'))}${nameA}: ${fd(list)}${none ? '' : `<br>${sw(GREY)}${nameB}: ${fd(other)}`}`;
  const both = cust ? other.filter((d) => list.includes(d)).length : 0,
    note = [
      both
        ? `${both === 1 ? '1 dive is' : both + ' dives are'} in both periods, so the difference looks smaller than it is.`
        : '',
      Math.min(a.n, none ? a.n : b.n) < 14
        ? 'With this few dives, one good or bad day moves the numbers a lot.'
        : '',
    ]
      .filter(Boolean)
      .join(' ');
  $('rgNote').classList.toggle('hidden', !note);
  $('rgNote').textContent = note;
  const pc = (x) => (x == null ? '–' : r0(x) + '%'),
    tbl = (rows) =>
      `<table class="mt"><tr><th></th><th class="n">${nameA}</th>${none ? '' : `<th class="n">${nameB}</th><th class="n">Change</th>`}</tr>${rows.map((r) => `<tr>${(none ? r.slice(0, 2) : r).map((x, i) => `<td${i ? ' class="n"' : ''}>${x}</td>`).join('')}</tr>`).join('')}</table>`;
  $('rgTable').innerHTML = tbl([
    ['Dives', a.n, b.n, ''],
    ['Average score', r0(a.avg), r0(b.avg), chgTxt(r0(a.avg), r0(b.avg))],
    ['Best dive', a.best, b.best, chgTxt(a.best, b.best)],
    ['Deep cuts or better', pc(a.dc), pc(b.dc), chgTxt(a.dc, b.dc)],
    ['Misses', pc(a.miss), pc(b.miss), chgTxt(a.miss, b.miss, true)],
    ...(a.pct != null || b.pct != null
      ? [['Better than (avg)', pc(a.pct), pc(b.pct), chgTxt(a.pct, b.pct)]]
      : []),
  ]);
  $('rgCats').innerHTML = tbl(
    CR.map((x) => [
      esc(x.c),
      x.p == null ? 'too few' : r0(x.p),
      x.q == null ? 'too few' : r0(x.q),
      x.d == null ? '' : chgTxt(x.p, x.q),
    ]),
  );
  const sub = css('--sub'),
    grid = css('--line'),
    acc = css('--acc'),
    T = [0, 10, 30, 60, 85, 100],
    sh = (s, t) => (s.R.length ? (s.R.filter((r) => r.p === t).length / s.R.length) * 100 : 0);
  const spr = (x) => BEAR.map((z) => x.filter((d) => bearing(d.total) === z).length),
    na = spr(list),
    nb = spr(other),
    mx = Math.max(...na),
    mst = BEAR.filter((_, i) => na[i] === mx).map((z) => z.n);
  chart('cRgSpread', {
    type: 'bar',
    data: {
      labels: BEAR.map((z) => [
        ...(z.t === 100 ? ['One in a', 'krillion'] : [z.n]),
        `${z.lo}${z.hi < 700 ? '–' + z.hi : '+'}`,
      ]),
      datasets: [
        {
          label: nameA,
          data: na.map((v) => (v / list.length) * 100),
          backgroundColor: acc,
          borderRadius: 3,
        },
        ...(none
          ? []
          : [
              {
                label: nameB,
                data: nb.map((v) => (v / other.length) * 100),
                backgroundColor: GREY,
                borderRadius: 3,
              },
            ]),
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', axis: 'x', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            title: (it) => BEAR[it[0].dataIndex].n,
            label: (c) =>
              `${c.dataset.label}: ${(c.datasetIndex ? nb : na)[c.dataIndex]} of ${(c.datasetIndex ? other : list).length} dives (${pctTxt(c.raw)})`,
          },
        },
      },
      scales: {
        x: {
          ticks: {
            color: sub,
            maxRotation: 0,
            autoSkip: false,
            font: { size: innerWidth < 480 ? 10 : 12 },
          },
          grid: { display: false },
        },
        y: { ticks: { color: sub, callback: (v) => v + '%' }, grid: { color: grid } },
      },
    },
  });
  $('spTxt').textContent =
    `${mst.length === 1 ? `Most dives land in ${mst[0]}: ${mx} of ${list.length}` : `Most dives land in ${mst.slice(0, -1).join(', ')} and ${mst.at(-1)}: ${mx} each, of ${list.length}`}.`;
  $('rgCatchBox').classList.toggle('hidden', !a.R.length);
  $('rgCatBox').classList.toggle('hidden', !a.R.length);
  if (!a.R.length) {
    if (charts.cRgCatch) {
      charts.cRgCatch.destroy();
      delete charts.cRgCatch;
    }
    return;
  }
  const two = !none && b.R.length > 0;
  chart('cRgCatch', {
    type: 'bar',
    data: {
      labels: T.map((t) => (t === 100 ? ['One in a', 'krillion'] : TIER[t])),
      datasets: [
        { label: nameA, data: T.map((t) => sh(a, t)), backgroundColor: acc, borderRadius: 3 },
        ...(two
          ? [{ label: nameB, data: T.map((t) => sh(b, t)), backgroundColor: GREY, borderRadius: 3 }]
          : []),
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', axis: 'x', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            title: (it) => `${TIER[T[it[0].dataIndex]]} (${T[it[0].dataIndex]} pts)`,
            label: (c) => `${c.dataset.label}: ${pctTxt(c.raw)} of answers`,
          },
        },
      },
      scales: {
        x: {
          ticks: {
            color: sub,
            maxRotation: 0,
            autoSkip: false,
            callback: function (v, i) {
              return this.chart.width < 480 ? String(T[i]) : this.chart.data.labels[i];
            },
          },
          grid: { display: false },
        },
        y: { ticks: { color: sub, callback: (v) => v + '%' }, grid: { color: grid } },
      },
    },
  });
}
const rgGo = () => morph($('rgOut'), renderExplore);
$('rgA').onclick = (e) => {
  const b = e.target.closest('button');
  if (b && b.dataset.p !== rg.a) {
    rg.a = b.dataset.p;
    segOn(b);
    rgGo();
  }
};
$('rgB').onclick = (e) => {
  const b = e.target.closest('button');
  if (b && b.dataset.p !== rg.b) {
    rg.b = b.dataset.p;
    segOn(b);
    rgGo();
  }
};
[
  ['rgFrom', 'A', 'from'],
  ['rgTo', 'A', 'to'],
  ['rgFrom2', 'B', 'from'],
  ['rgTo2', 'B', 'to'],
].forEach(
  ([id, k, f]) =>
    ($(id).onchange = () => {
      rg[k][f] = $(id).value || ' ';
      renderExplore();
    }),
);

// stat builder: a measure, a split and filters
const BM = [
  ['avg', 'Average points', (a) => mean(a.map((r) => r.p)), (v) => String(r0(v)), 100],
  [
    'dc',
    'Deep-cut rate (85+)',
    (a) => (a.filter((r) => r.p >= 85).length / a.length) * 100,
    pctTxt,
    0,
  ],
  [
    'rare',
    'Rare-or-better rate (60+)',
    (a) => (a.filter((r) => r.p >= 60).length / a.length) * 100,
    pctTxt,
    0,
  ],
  [
    'miss',
    'Miss rate (0 points)',
    (a) => (a.filter((r) => r.p === 0).length / a.length) * 100,
    pctTxt,
    0,
  ],
];
const WDN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const BS = [
  ['cat', 'Category', (r) => [r.cat]],
  [
    'sub',
    'Sub-topic',
    (r) => {
      const v = subsOf(r.q),
        o = SUBS.filter((_, i) => v[i]).map((s) => s[0]);
      return o.length ? o : ['No sub-topic'];
    },
  ],
  ['fmt', 'Question format', (r) => fmtsOf(r.q)],
  ['month', 'Month', (r) => [ymOf(r.day)]],
  ['wd', 'Weekday', (r) => [(dateOf(r.day).getUTCDay() + 6) % 7]],
];
const B0 = { m: 'avg', s: 'cat', cat: '', pl: '', per: 'all' },
  BD_HIDE = 4,
  BD_FEW = 10;
let bd = { ...B0 },
  bdD = {};
function exBuild(days, full) {
  const ok = full.length >= GATE.sw;
  $('bdBody').classList.toggle('hidden', !ok);
  $('bdLock').innerHTML = ok ? '' : lockHtml(full.length, GATE.sw, 'The stat builder');
  if (!ok) return;
  if (!perOk(bd.per, days.length)) bd.per = 'all';
  const pp = perPick(bd.per, bdD, days, 'bd', '', days.slice(-14));
  if (bd.s === 'cat') bd.cat = '';
  $('bdM').innerHTML = opts(BM, bd.m);
  $('bdS').innerHTML = opts(BS, bd.s);
  $('bdCat').innerHTML = opts([['', 'All categories'], ...CATS.map((c) => [c, c])], bd.cat);
  $('bdCat').disabled = bd.s === 'cat';
  $('bdPl').innerHTML = opts(
    [
      ['', 'All answers'],
      ['1', 'Polish answers only'],
      ['0', 'Without Polish answers'],
    ],
    bd.pl,
  );
  perDraw('bdPer', bd.per, days.length);
  // ready-made examples; the category one uses your weakest category with enough questions
  const all = allRounds(full),
    low = CATS.map((c) => {
      const a = all.filter((r) => r.cat === c);
      return { c, n: a.length, v: mean(a.map((r) => r.p)) };
    })
      .filter((x) => x.n >= 12)
      .sort((a, b) => a.v - b.v)[0],
    nPl = all.filter((r) => r.pl).length;
  const E = [
    ['Where do I miss most?', { m: 'miss' }],
    ['Which topics go deep?', { m: 'dc', s: 'sub' }],
    ...(low && monthsOf(full).size > 1
      ? [[`Am I improving at ${low.c}?`, { s: 'month', cat: low.c }]]
      : []),
    ...(nPl >= 20 ? [['Where do Polish answers pay off?', { pl: '1' }]] : []),
  ];
  $('bdEx').innerHTML = E.map(
    ([t, o], i) =>
      `<button class="tg${JSON.stringify({ ...B0, ...o }) === JSON.stringify(bd) ? ' on' : ''}" data-i="${i}">${esc(t)}</button>`,
  ).join('');
  $('bdEx').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) {
      bd = { ...B0, ...E[+b.dataset.i][1] };
      morph($('bdOut'), renderExplore);
    }
  };
  const R = allRounds(pp.list.filter(isFull)).filter(
    (r) => (!bd.cat || r.cat === bd.cat) && (bd.pl === '' || !!r.pl === (bd.pl === '1')),
  );
  const M = BM.find((x) => x[0] === bd.m),
    S = BS.find((x) => x[0] === bd.s),
    out = $('bdOut');
  if (pp.msg) {
    out.innerHTML = `<p class="err" style="margin:0">${pp.msg}</p>`;
    return;
  }
  if (!R.length) {
    out.innerHTML = '<p class="muted">No answers match these filters.</p>';
    return;
  }
  if (bd.m === 'miss' && bd.pl === '1') {
    out.innerHTML =
      '<p class="muted">Only accepted answers can be tagged Polish, so a miss never counts as one. Pick another measure to see how your Polish answers do.</p>';
    return;
  }
  const g = new Map();
  R.forEach((r) =>
    S[2](r).forEach((k) => {
      if (!g.has(k)) g.set(k, []);
      g.get(k).push(r);
    }),
  );
  const nm = (k) => (bd.s === 'month' ? monYear(k) : bd.s === 'wd' ? WDN[k] : k);
  let rows = [...g].map(([k, a]) => ({ k, n: a.length, v: a.length >= BD_HIDE ? M[2](a) : null }));
  rows.sort(
    bd.s === 'month' || bd.s === 'wd'
      ? (a, b) => a.k - b.k
      : (a, b) => (b.v != null) - (a.v != null) || b.v - a.v || b.n - a.n,
  );
  const base = M[2](R),
    mx = M[4] || Math.max(10, base, ...rows.map((x) => x.v || 0)),
    few = rows.some((x) => x.n < BD_FEW),
    multi = bd.s === 'sub' || bd.s === 'fmt';
  out.innerHTML = `<p style="margin:0 0 10px"><b>${esc(M[1])} by ${esc(S[1].toLowerCase())}</b><br><span class="muted">Overall: <b style="color:var(--ink)">${M[3](base)}</b> across ${R.length.toLocaleString('en')} answers, marked by the line.</span></p>
    <table class="bt"><tr><th>${esc(S[1])}</th><th class="bc"></th><th class="n">${bd.m === 'avg' ? 'Average' : 'Rate'}</th><th class="n">Answers</th></tr>${rows.map((x) => `<tr class="${x.n < BD_FEW ? 'few' : ''}"><td>${esc(nm(x.k))}</td><td class="bc"><div class="bb"><i style="width:${x.v == null ? 0 : Math.min(100, (x.v / mx) * 100)}%"></i><u style="left:${Math.min(100, (base / mx) * 100)}%"></u></div></td><td class="n"><b>${x.v == null ? '–' : M[3](x.v)}</b></td><td class="n">${x.n}</td></tr>`).join('')}</table>
    ${few ? `<p class="muted" style="margin:8px 0 0">Faded rows have fewer than ${BD_FEW} answers, so they can swing a lot with one more dive${rows.some((x) => x.v == null) ? `; under ${BD_HIDE} there’s no figure` : ''}.</p>` : ''}${multi ? `<p class="muted" style="margin:8px 0 0">A question can count in more than one row.</p>` : ''}`;
}
[
  ['bdM', 'm'],
  ['bdS', 's'],
  ['bdCat', 'cat'],
  ['bdPl', 'pl'],
].forEach(
  ([id, k]) =>
    ($(id).onchange = () => {
      bd[k] = $(id).value;
      morph($('bdOut'), renderExplore);
    }),
);

$('bdPer').onclick = (e) => {
  const b = e.target.closest('button');
  if (b && b.dataset.p !== bd.per) {
    bd.per = b.dataset.p;
    segOn(b);
    morph($('bdOut'), renderExplore);
  }
};
[
  ['bdFrom', 'from'],
  ['bdTo', 'to'],
].forEach(
  ([id, f]) =>
    ($(id).onchange = () => {
      bdD[f] = $(id).value || ' ';
      renderExplore();
    }),
);

// all reused answers
let ruSort = 'n';
function reusedOf(R) {
  const g = new Map();
  R.forEach((r) => {
    if (r.un) return;
    const k = r.a.trim().toLowerCase();
    if (!g.has(k)) g.set(k, []);
    g.get(k).push(r);
  });
  return [...g.values()].filter((a) => a.length > 1);
}
function exReused(days, full) {
  const a = reusedOf(allRounds(full)),
    el = $('ruList');
  $('ruSort').value = ruSort;
  $('ruTop').classList.toggle('hidden', !a.length);
  if (!a.length) {
    el.innerHTML =
      '<p class="muted" style="margin:0">No answer used twice yet. They’ll show up here with every question they answered.</p>';
    return;
  }
  a.sort(
    ruSort === 'n'
      ? (x, y) => y.length - x.length || y.at(-1).day - x.at(-1).day
      : ruSort === 'new'
        ? (x, y) => y.at(-1).day - x.at(-1).day
        : (x, y) => mean(y.map((r) => r.p)) - mean(x.map((r) => r.p)) || y.length - x.length,
  );
  $('ruCount').textContent = `${a.length} answer${a.length > 1 ? 's' : ''} used more than once`;
  el.innerHTML = a
    .map(
      (x) =>
        `<div class="ru"><div><b>${esc(x.at(-1).a)}</b> <span class="muted">×${x.length} · ${r0(mean(x.map((r) => r.p)))} avg</span></div>${x.map((r) => `<div class="rq"><span>${esc(r.q)}</span><b style="color:var(--t${r.p})">${r.p}</b>${dLink(r.day)}</div>`).join('')}</div>`,
    )
    .join('');
}
$('ruSort').onchange = () => {
  ruSort = $('ruSort').value;
  renderExplore();
};
$('curio').addEventListener('click', (e) => {
  if (e.target.closest('[data-go="reused"]')) openExplore('reused');
});

/* ---------- category page ---------- */
let catOpen = CATS[0],
  catBack = 'dash';
const viewY = {};
const curView = () => views.find((v) => !$('v-' + v).classList.contains('hidden'));
function openCat(c) {
  const cur = curView();
  if (cur !== 'cat' && cur !== 'day') {
    catBack = cur || 'dash';
    viewY[catBack] = scrollY;
  }
  catOpen = c;
  showView('cat');
}
function backTo(v) {
  showView(v);
  window.scrollTo(0, viewY[v] || 0);
}
$('catBack').onclick = () => backTo(catBack);
$('catPick').innerHTML = CATS.map((c) => `<option>${esc(c)}</option>`).join('');
$('catPick').onchange = () => {
  catOpen = $('catPick').value;
  morph($('catBody'), renderCat);
};
function renderCat() {
  const full = sorted().filter(isFull),
    R = allRounds(full),
    a = R.filter((r) => r.cat === catOpen),
    n = a.length,
    el = $('catBody');
  $('catPick').value = catOpen;
  const kill = () => {
    if (charts.cCat) {
      charts.cCat.destroy();
      delete charts.cCat;
    }
  };
  if (!n) {
    kill();
    el.innerHTML = '<p class="muted">No questions in this category yet.</p>';
    return;
  }
  const avg = mean(a.map((r) => r.p)),
    hi = a.filter((r) => r.p >= 85).length,
    z = a.filter((r) => r.p === 0),
    ranked = CATS.map((c) => {
      const x = R.filter((r) => r.cat === c);
      return { c, n: x.length, v: mean(x.map((r) => r.p)) };
    })
      .filter((x) => x.n >= 4)
      .sort((x, y) => y.v - x.v),
    pos = ranked.findIndex((x) => x.c === catOpen) + 1;
  const k = [
    [
      'Average',
      r0(avg),
      pos && ranked.length > 1
        ? `${ordinal(pos)} of your ${ranked.length} categories`
        : 'points per answer',
    ],
    ['Questions', n, `${pc(n, R.length)} of all`],
    ['Deep cuts or better', pc(hi, n), `${hi} answer${hi === 1 ? '' : 's'}`],
    ['Misses', pc(z.length, n), `${z.length} question${z.length === 1 ? '' : 's'}`],
  ];
  const best = a.filter((r) => r.p >= 60).sort((x, y) => y.p - x.p || y.day - x.day),
    subs = SUBS.map(([s], i) => {
      const x = a.filter((r) => subsOf(r.q)[i]);
      return { s, n: x.length, v: mean(x.map((r) => r.p)), hi: x.filter((r) => r.p >= 85).length };
    })
      .filter((x) => x.n >= 4)
      .sort((x, y) => y.v - x.v),
    CAP = 5;
  const list = (t, x, none) =>
    `<h3 class="bkh">${t}</h3>${
      x.length
        ? x
            .slice(0, CAP)
            .map((r) => qRow(r))
            .join('') +
          (x.length > CAP
            ? `<details class="more"><summary class="lnk">Show ${x.length - CAP} more</summary>${x
                .slice(CAP)
                .map((r) => qRow(r))
                .join('')}</details>`
            : '')
        : `<p class="muted" style="margin:0">${none}</p>`
    }`;
  el.innerHTML = `<div class="grid kpis">${k.map(([l, v, s]) => `<div class="kpi"><div class="l">${esc(l)}</div><div class="v">${esc(v)}</div><div class="s">${esc(s)}</div></div>`).join('')}</div>
    <h3 class="bkh">Trend</h3>${n >= 5 ? `<div class="chart" style="height:220px"><canvas id="cCat"></canvas></div><p class="muted" style="margin:6px 0 0;font-size:calc(13px*var(--fs,1))">Each dot is one answer, in its tier colour.${n >= 12 ? ' The line is the average of the last 10.' : ''}</p>` : `<p class="muted" style="margin:0">Shows from 5 questions in this category.</p>`}
    ${list('Best catches', best, 'No answer at 60 or more here yet.')}
    ${list('Questions that got away', z.slice().reverse(), 'No misses in this category.')}
    ${subs.length ? `<h3 class="bkh">Sub-topics</h3><table><tr><th>Sub-topic</th><th class="n">Questions</th><th class="n">Avg</th><th class="n">85+</th></tr>${subs.map((x) => `<tr><td>${esc(x.s)}</td><td class="n">${x.n}</td><td class="n">${r0(x.v)}</td><td class="n">${pc(x.hi, x.n)}</td></tr>`).join('')}</table><p class="muted" style="margin:6px 0 0;font-size:calc(13px*var(--fs,1))">From 4 questions. A question can count in more than one.</p>` : ''}
    <p style="margin:16px 0 0"><button class="o" id="catAll">See all ${n} question${n === 1 ? '' : 's'}</button></p>`;
  $('catAll').onclick = () => {
    exF = { q: '', tier: '', cat: catOpen, fmt: '', pl: false, sort: 'new' };
    exMax = {};
    openExplore('q');
  };
  if (n < 5) {
    kill();
    return;
  }
  const sub = css('--sub'),
    grid = css('--line'),
    p = a.map((r) => r.p),
    acc = css('--acc');
  chart('cCat', {
    type: 'line',
    data: {
      labels: a.map((r) => dShort(r.day)),
      datasets: [
        ...(n >= 12
          ? [
              {
                label: 'Average of the last 10',
                data: p.map((_, i) => (i < 9 ? null : r0(mean(p.slice(i - 9, i + 1))))),
                borderColor: acc,
                backgroundColor: acc,
                borderWidth: 2.5,
                pointRadius: 0,
                tension: 0.3,
              },
            ]
          : []),
        {
          label: 'Points',
          data: p,
          showLine: false,
          clip: false,
          borderColor: p.map((x) => TC[x]),
          backgroundColor: p.map((x) => TC[x]),
          pointRadius: n > 120 ? 2 : 4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            title: (it) => `Day #${a[it[0].dataIndex].day} · ${fmtDate(a[it[0].dataIndex].day)}`,
            label: (c) =>
              c.dataset.label === 'Points'
                ? `${isBlank(a[c.dataIndex]) ? 'nothing typed' : a[c.dataIndex].a}: ${c.raw} (${TIER[c.raw]})`
                : `${c.dataset.label}: ${c.raw}`,
          },
        },
      },
      scales: {
        x: {
          ticks: { color: sub, maxTicksLimit: innerWidth < 480 ? 6 : 12, maxRotation: 0 },
          grid: { display: false },
        },
        y: {
          min: 0,
          max: 105,
          afterBuildTicks: (s) => {
            s.ticks = [0, 30, 60, 85, 100].map((v) => ({ value: v }));
          },
          ticks: { color: sub },
          grid: { color: grid },
        },
      },
    },
  });
}
$('catBody').addEventListener('click', (e) => {
  const d = e.target.closest('[data-day]');
  if (d) openDay(+d.dataset.day);
});
$('catTable').addEventListener('click', (e) => {
  const c = e.target.closest('[data-cat]');
  if (c) openCat(c.dataset.cat);
});

/* ---------- nav ---------- */
const isBoard = (t) => parseFriends(t).players.filter((p) => p.rounds).length >= 2;
function openSummary(t) {
  if (DEMO) exitDemo(true);
  frTab = 'sum';
  showView('friends');
  $('fsPaste').value = t;
  frRead();
}
// page slide: the page you leave moves out one way while the new one comes in from the other, by the tabs' order;
// pages without a tab sit just after the tab they open from; a new tap finishes any slide still running; off with reduced motion
let viewOut = null;
function posOf(v) {
  const tabs = [...document.querySelectorAll('#nav button')].map((b) => b.dataset.v),
    i = tabs.indexOf(v);
  if (i >= 0) return i;
  const on = tabs.indexOf((document.querySelector('#nav button.on') || { dataset: {} }).dataset.v);
  return (on < 0 ? 0 : on) + 0.5;
}
function endViewOut() {
  if (!viewOut) return;
  const o = viewOut;
  viewOut = null;
  clearTimeout(o.tm);
  o.el.classList.remove('vout', 'outl', 'outr');
  o.el.style.top = o.el.style.left = o.el.style.width = '';
  o.el.inert = false;
}
function slideStart(v) {
  endViewOut();
  if (REDUCED()) return null;
  const cur = views.find((x) => !$('v-' + x).classList.contains('hidden'));
  if (!cur || cur === v) return null;
  const from = posOf(cur),
    to = posOf(v);
  if (from === to) return null;
  const old = $('v-' + cur),
    r = old.getBoundingClientRect();
  if (old.contains(document.activeElement)) document.activeElement.blur();
  return { old, r, dir: to > from ? 1 : -1 };
}
function slideRun(v, s) {
  const old = s.old,
    el = $('v-' + v);
  old.classList.remove('slidel', 'slider', 'viewin');
  old.style.top = s.r.top + 'px';
  old.style.left = s.r.left + 'px';
  old.style.width = s.r.width + 'px';
  old.inert = true;
  old.classList.add('vout', s.dir > 0 ? 'outl' : 'outr');
  viewOut = { el: old, tm: setTimeout(endViewOut, 450) };
  old.addEventListener(
    'animationend',
    (e) => {
      if (e.target === old) endViewOut();
    },
    { once: true },
  );
  el.classList.remove('viewin', 'slidel', 'slider');
  void el.offsetWidth;
  el.classList.add(s.dir > 0 ? 'slider' : 'slidel');
}
const views = ['dash', 'add', 'hist', 'explore', 'data', 'day', 'badges', 'cat', 'friends'];
{
  const sv0 = showView;
  showView = function (v) {
    const s = slideStart(v);
    sv0(v);
    if (s) slideRun(v, s);
    else $('v-' + v).classList.remove('slidel', 'slider');
  };
}
$('goDash').onclick = () => showView('dash');
$('nav').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  // the example dives can be explored too; any other tab, or Dashboard pressed on the dashboard itself, closes the example
  if (DEMO && !(b.dataset.v === 'explore' || (b.dataset.v === 'dash' && curView() !== 'dash')))
    exitDemo(true);
  document.querySelectorAll('#nav button').forEach((x) => x.classList.toggle('on', x === b));
  showView(b.dataset.v);
};
function showView(v) {
  if (v === 'data') {
    renderBackupInfo();
  }
  views.forEach((x) => $('v-' + x).classList.toggle('hidden', x !== v));
  document.body.dataset.view = v;
  replay($('v-' + v), 'viewin');
  document
    .querySelectorAll('#nav button')
    .forEach((x) => x.classList.toggle('on', x.dataset.v === v));
  if (v === 'dash') renderDash();
  if (v === 'hist') renderHist();
  if (v === 'day') renderDay();
  if (v === 'explore') renderExplore();
  if (v === 'cat') renderCat();
  if (v === 'friends') renderFriends();
  if (v === 'badges') {
    renderBadgePage();
    document.querySelector('#nav button[data-v=dash]').classList.add('on');
  }
  window.scrollTo(0, 0);
  document.querySelectorAll('#nav button').forEach((x) => {
    if (x.classList.contains('on')) x.setAttribute('aria-current', 'page');
    else x.removeAttribute('aria-current');
  });
  focusView(v);
}
function renderHdr() {
  const d = sorted(),
    N = d.length;
  $('hdr').textContent = DEMO
    ? 'Example · made-up dives'
    : N
      ? `${N} day${N > 1 ? 's' : ''} · #${d[0].day}–#${d.at(-1).day}`
      : '';
}
// after a change, redraw only the view on screen; the others redraw when opened
function renderAll() {
  renderHdr();
  const v = views.find((x) => !$('v-' + x).classList.contains('hidden')) || 'dash';
  if (v === 'dash') renderDash();
  if (v === 'hist') renderHist();
  if (v === 'day') renderDay();
  if (v === 'explore') renderExplore();
  if (v === 'cat') renderCat();
  if (v === 'badges') renderBadgePage();
  if (v === 'friends') renderFriends();
}
const THEME_KEY = 'krillion-theme';
function themeMode() {
  try {
    return localStorage.getItem(THEME_KEY) || 'auto';
  } catch (_) {
    return 'auto';
  }
}
function applyTheme() {
  const m = themeMode(),
    root = document.documentElement,
    v = root.dataset.theme;
  const eff =
    m !== 'auto'
      ? m
      : v === 'dark' || v === 'light'
        ? v
        : matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light';
  if (root.dataset.mode !== eff) {
    root.dataset.mode = eff;
    if (document.readyState !== 'loading' && typeof renderDash === 'function') {
      renderDash();
      const cv = curView();
      if (cv === 'explore') renderExplore();
      if (cv === 'cat') renderCat();
    }
  }
  $('themeSeg')
    .querySelectorAll('button')
    .forEach((b) => {
      const on = b.dataset.t === m;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
}
$('skip').onclick = (e) => {
  e.preventDefault();
  $('main').focus();
};
$('themeSeg').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  try {
    localStorage.setItem(THEME_KEY, b.dataset.t);
  } catch (_) {}
  applyTheme();
};
try {
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
} catch (_) {}
new MutationObserver(applyTheme).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ['data-theme'],
});
applyTheme();
document.querySelectorAll('.tw').forEach((e) => {
  e.textContent = /^T/.test(e.textContent) ? Tap : tap;
});
$('verNo').textContent = APP_VERSION;
{
  const one = ([v, dt, txt]) =>
      `<details data-v="${v}"><summary><b>${v}</b>${v === APP_VERSION ? '<span class="tag">this version</span>' : ''}</summary><ul class="tight muted">${txt
        .split(/;\s*/)
        .map((t) => `<li>${esc(t.charAt(0).toUpperCase() + t.slice(1))}</li>`)
        .join('')}</ul></details>`,
    G = [];
  CHANGELOG.forEach((e) => {
    const g = e[0].split('.').slice(0, 2).join('.');
    if (!G.length || G.at(-1).g !== g) G.push({ g, L: [] });
    G.at(-1).L.push(e);
  });
  const grp = (x) =>
    x.L.length < 2
      ? one(x.L[0])
      : `<details data-g="${x.g}"><summary><b>${x.g}</b><span class="tag">${x.L.length} versions${x.L.some((e) => e[0] === APP_VERSION) ? ', this one included' : ''}</span></summary><div class="cln">${x.L.map(one).join('')}</div></details>`;
  $('changelog').innerHTML =
    G.slice(0, 3).map(grp).join('') +
    (G.length > 3
      ? `<details data-g="old"><summary><b>Older</b><span class="tag">${G.at(-1).g} to ${G[3].g}</span></summary><div class="cln">${G.slice(3).map(grp).join('')}</div></details>`
      : '');
}
// Clipboard paste: one tap reads the copied results page and runs the normal parser.
if (
  navigator.clipboard &&
  typeof navigator.clipboard.readText === 'function' &&
  navigator.permissions &&
  navigator.permissions.query
) {
  const bc = $('btnClip');
  navigator.permissions
    .query({ name: 'clipboard-read' })
    .then(() => {
      bc.classList.remove('hidden');
      if (typeof renderAddHelp === 'function') renderAddHelp();
    })
    .catch(() => {});
  bc.onclick = async () => {
    let txt = '';
    try {
      txt = await navigator.clipboard.readText();
    } catch (_) {
      alertMsg(
        'parseMsg',
        'The browser blocked clipboard access. Paste into the box above instead (Ctrl+V, or long-press and Paste).',
        true,
      );
      return;
    }
    if (!txt.trim()) {
      alertMsg('parseMsg', 'The clipboard is empty. Copy the whole results page first.', true);
      return;
    }
    $('paste').value = txt;
    $('btnParse').click();
    if (!pending.length) $('paste').value = '';
  };
}
// Installable app (only in the hosted build, which has a manifest).
const IS_SITE = !!document.querySelector('link[rel="manifest"]');
let deferred = null;
if (IS_SITE) {
  if (window.top !== window.self) {
    document.body.textContent = 'Open Trackrill in its own tab.';
    throw new Error('framed');
  }
  const standalone =
    matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e;
    $('btnInstall').classList.remove('hidden');
    instTipBtn();
  });
  $('btnInstall').onclick = () => runInstall();
  window.addEventListener('appinstalled', () => {
    deferred = null;
    $('btnInstall').classList.add('hidden');
    hideModal('instModal');
    instTipBtn();
  });
  const IOS_KEY = 'trackrill-ios-card-closed';
  const isIOS =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let closed = false;
  try {
    closed = localStorage.getItem(IOS_KEY) === '1';
  } catch (_) {}
  if (isIOS && !standalone && !closed) $('iosCard').classList.remove('hidden');
  $('iosClose').onclick = () => {
    fadeHide($('iosCard'));
    try {
      localStorage.setItem(IOS_KEY, '1');
    } catch (_) {}
  };
  if ('serviceWorker' in navigator) {
    let reloading = false;
    const hadSW = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloading || !hadSW) return;
      reloading = true;
      location.reload();
    });
    navigator.serviceWorker
      .register('sw.js')
      .then((reg) => {
        const offer = (w) => {
          const el = $('updBar');
          el.classList.remove('hidden', 'fading');
          replay(el, 'viewin');
          $('btnUpd').onclick = () => {
            $('btnUpd').disabled = true;
            $('btnUpd').textContent = 'Reloading…';
            w.postMessage('skipWaiting');
          };
          $('btnUpdLater').onclick = () => fadeHide(el);
        };
        if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
        reg.addEventListener('updatefound', () => {
          const w = reg.installing;
          if (!w) return;
          w.addEventListener('statechange', () => {
            if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w);
          });
        });
      })
      .catch(() => {});
  }
}
function renderAddHelp() {
  const clip = !$('btnClip').classList.contains('hidden');
  const standalone = matchMedia('(display-mode: standalone)').matches,
    android = /Android/i.test(navigator.userAgent);
  $('addHelp').innerHTML = `<ol style="margin:0 0 10px;padding-left:20px">
    <li>On krillion.io, copy the whole results page. On a phone: press and hold the text, tap <b>Select all</b>, then <b>Copy</b>. On a computer: Ctrl+A, then Ctrl+C.</li>
    <li>${clip ? `${Tap} <b>Paste from clipboard</b>, or paste` : 'Paste it'} into the box below. It’s read straight away. If nothing shows up, ${tap} <b>Read pasted text</b>.</li>
    <li>Check the categories, fix any marked “check”, then ${tap} <b>Save</b>.</li></ol>
    ${IS_SITE && standalone && android ? '<p style="margin:0 0 10px">Quicker: select the results text on krillion.io, tap <b>Share</b>, then <b>Trackrill</b>.</p>' : ''}
    <p style="margin:0 0 10px">Several days at once are fine.</p>`;
}
renderAddHelp();
renderBackupInfo();
prefillQuick();
// opened from the share sheet (?share_text=…) or an icon shortcut (?go=add / ?go=cal)
function handleLaunch() {
  let u;
  try {
    u = new URL(location.href);
  } catch (_) {
    return null;
  }
  const sp = u.searchParams;
  const shared = ['share_title', 'share_text', 'share_url'].map((k) => sp.get(k)).filter(Boolean);
  const go = sp.get('go'),
    post = sp.get('shared') === '1';
  if (!shared.length && !go && !post) return null;
  try {
    history.replaceState(null, '', u.pathname);
  } catch (_) {}
  if (post) return () => takeShared();
  if (shared.length)
    return () => {
      if (!takeText(shared.join('\n'), 'text')) pasteShared(shared.join('\n'));
    };
  if (go === 'add') return () => showView('add');
  if (go === 'cal')
    return () => {
      showView('hist');
      setHistMode('cal');
    };
  return null;
}

function pasteShared(t) {
  if (isBoard(t)) {
    openSummary(t);
    return;
  }
  showView('add');
  $('paste').value = t;
  $('btnParse').click();
}
// the service worker keeps what was shared (a file and/or text) in a cache until the page picks it up
async function takeShared() {
  let d = null;
  try {
    const c = await caches.open('share-in'),
      r = await c.match('shared');
    if (r) {
      d = await r.json();
      await c.delete('shared');
    }
  } catch (_) {}
  if (!d) {
    showView('add');
    return;
  }
  if (d.file != null) {
    if (d.bad) return badImport('That file was too big or couldn’t be read, so nothing was added.');
    if (!takeText(d.file, 'text')) {
      if (/KRILLION/i.test(d.file)) pasteShared(d.file);
      else takeText(d.file, 'file');
    }
    return;
  }
  const t = [d.title, d.text, d.url].filter(Boolean).join('\n');
  if (!t) {
    showView('add');
    return;
  }
  if (!takeText(t, 'text')) pasteShared(t);
}
/* ---------- 1.5: new players ---------- */
const UA = navigator.userAgent,
  IS_IOS =
    /iPhone|iPad|iPod/.test(UA) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
  IS_ANDROID = /Android/i.test(UA);
const STANDALONE = () => {
  try {
    return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  } catch (_) {
    return false;
  }
};
const lsGet = (k) => {
    try {
      return localStorage.getItem(k);
    } catch (_) {
      return null;
    }
  },
  lsSet = (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch (_) {}
  };
function showModal(id) {
  const el = $(id);
  el.classList.remove('hidden', 'closing');
  const b = el.querySelector('.b:not(.hidden)') || el.querySelector('button');
  if (b) setTimeout(() => b.focus(), 30);
}
function hideModal(id) {
  fadeHide($(id), 'closing');
}
['wnModal', 'instModal', 'moveModal', 'mgModal', 'frcModal'].forEach((id) =>
  $(id).addEventListener('click', (e) => {
    if (e.target.id === id) hideModal(id);
  }),
);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape')
    openModals().forEach((m) => (m.id === 'seeModal' ? seeClose() : hideModal(m.id)));
});

// "Next unlock" line under the top figures
function renderNextUnlock(N, F) {
  const el = $('nextUnlock');
  const UNLOCKS = [
    ['the score trend', 0, GATE.trend, 'gTrend'],
    ['the skill web', 1, GATE.radar, 'gRadar'],
    ['the category table', 1, GATE.cat, 'gCat'],
    ['personal records', 0, 5, 'gRec'],
    ['the last-7-days figure', 0, GATE.avg7 + 1],
    ['question types', 1, GATE.sw, 'gSw'],
    ['the sub-topic table', 1, GATE.sub, 'gSub'],
    ['the first-half → second-half figure', 0, GATE.halves],
    ['the weekday chart', 0, GATE.week, 'gWeek'],
  ];
  const left = UNLOCKS.filter((x) => !x[3] || !cardPrefs.off.has(x[3]))
    .map(([n, f, need]) => ({ n, need, have: f ? F : N }))
    .filter((x) => x.have < x.need);
  if (DEMO || !left.length) {
    el.classList.add('hidden');
    return;
  }
  const k = Math.min(...left.map((x) => x.need - x.have)),
    now = left.filter((x) => x.need - x.have === k),
    w = now[0].have !== N && now.every((x) => x.have !== N) ? ' with answers' : '';
  const names = now.map((x) => x.n),
    list = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names.at(-1) : names[0];
  el.innerHTML = `<b>Next unlock:</b> ${esc(list)} in ${k} more day${k > 1 ? 's' : ''}${w}.`;
  el.classList.remove('hidden');
}

// help when a paste can't be read
const PASTE_EXAMPLE =
  'KRILLION\nDive #150 complete\n390\n-3,900m\nbetter than 71% of today’s players\n…\ntap a round for every answer\n1\nName a country in South America\nUruguay\n60\n2\n…';
function pasteDiag(t) {
  t = '\n' + tidy(t || '');
  const chk = [
    [
      /KRILLION/i.test(t) && /(Day|Dive)\s*#\d+/i.test(t),
      'The header with the day number (“KRILLION”, then “Dive #…” or “Day #…”)',
    ],
    [
      /\n\s*\d+(?:\/700)?\s*-[\d,]+m/.test(t),
      'The score and depth (for example “390” and “-3,900m”)',
    ],
    [
      /tap a round for every answer/i.test(t),
      'The rounds, which start after “tap a round for every answer”',
    ],
  ];
  return `<div class="diag"><b>What Trackrill found in your paste</b><ul>${chk.map(([ok, txt]) => `<li>${ok ? '<span style="color:var(--good)">✓</span>' : '<span style="color:var(--bad)">✗</span>'} ${esc(txt)}</li>`).join('')}</ul>
    <div class="muted">Copy the whole results page, not part of it. On a phone: press and hold the text, tap <b>Select all</b>, then <b>Copy</b>. On a computer: Ctrl+A, then Ctrl+C. A good paste starts like this:</div><pre>${esc(PASTE_EXAMPLE)}</pre></div>`;
}

// practice dive for the tutorial: read like a real one, never saved
let sampleMode = false;
const SAMPLES = [
  {
    pct: 71,
    r: [
      ['Name a country in South America', 'Uruguay', 60, 412],
      ['Name a brand of sneakers', 'Asics', 30, 1893],
      ['Name a famous painter', 'Caravaggio', 85, 96],
      ['Name an animal that lives in the ocean', 'Sea cucumber', 85, 71],
      ['Name a fruit that is red', 'Strawberry', 10, 5210],
      ['Name a sport played with a racket', 'Padel', 60, 388],
      ['Name a European capital', 'Ljubljana', 60, 301],
    ],
  },
  {
    pct: 44,
    r: [
      ['Name a movie with a ghost in it', 'Beetlejuice', 60, 420],
      ['Name a car brand', 'Lancia', 85, 102],
      ['Name a vegetable that grows underground', 'Carrot', 10, 6120],
      ['Name an Olympic sport', 'Fencing', 30, 1540],
      ['Name a country in Africa', 'Eritrea', 60, 377],
      ['Name a chemical element', '"Unobtainium"', 0, null],
      ['Name a job that needs a uniform', 'Pilot', 30, 2011],
    ],
  },
  {
    pct: 89,
    r: [
      ['Name an island in the Mediterranean', 'Gozo', 85, 88],
      ['Name a type of pasta', 'Orecchiette', 60, 455],
      ['Name a video game character', 'Geralt', 60, 512],
      ['Name a bird that cannot fly', 'Kakapo', 85, 64],
      ['Name a supermarket chain', 'Lidl', 30, 1720],
      ['Name a Roman god', 'Janus', 60, 346],
      ['Name a tennis player', 'Hubert Hurkacz', 85, 59],
    ],
  },
  {
    pct: 23,
    r: [
      ['Name a song by The Beatles', 'Yesterday', 10, 4890],
      ['Name a dessert', 'Tiramisu', 30, 2240],
      ['Name a city in Italy', 'Rome', 10, 7012],
      ['Name an app you use every day', 'Shazam', 60, 298],
      ['Name a sport played on ice', 'Curling', 30, 1985],
      ['Name a mammal that lays eggs', 'Echidna', 60, 403],
      ['Name a famous queen', '—', 0, null],
    ],
  },
];
const SAMPLE_KEY = 'trackrill-practice';
function sampleText() {
  const si = (+lsGet(SAMPLE_KEY) || 0) % SAMPLES.length;
  lsSet(SAMPLE_KEY, String(si + 1));
  const { pct, r: R } = SAMPLES[si],
    sum = R.reduce((x, r) => x + r[2], 0);
  const tn = todayNum() ?? BASE_DAY + 60;
  let n = tn;
  const have = new Set(store.days.map((d) => d.day));
  while (have.has(n) && n > 1) n--;
  return (
    `KRILLION\nDive #${n} complete\n${sum}\n-${(sum * 10).toLocaleString('en')}m\nbetter than ${pct}% of today's players\nthe catch\ntap a round for every answer\n` +
    R.map(
      ([q, a, p, k], i) =>
        `\n${i + 1}\n\n${q}\n\n${a}${k == null ? '' : `\n\n${k} other players chose this`}\n\n${p}\n+\n`,
    ).join('') +
    'logbook\n'
  );
}
let SAMPLE_TXT = '';

// tutorial
const TOUR_KEY = 'trackrill-tour-done';
let tourStep = null,
  tourOpt = {};
function startTour() {
  if (DEMO) exitDemo();
  setTour('copy');
  showView('add');
}
function endTour() {
  tourStep = null;
  lsSet(TOUR_KEY, '1');
  fadeHide($('tour'));
  if (sampleMode || ($('paste').value === SAMPLE_TXT && SAMPLE_TXT)) $('btnClear').click();
}
function setTour(step, opt) {
  tourStep = step;
  tourOpt = opt || {};
  const el = $('tour'),
    clip = !$('btnClip').classList.contains('hidden');
  const head = (n, t) => `<div class="st">Tutorial · step ${n} of 4</div><h3>${t}</h3>`,
    skip = '<button class="o" data-tour="skip">Skip tutorial</button>';
  let h = '';
  if (step === 'copy')
    h =
      head(1, 'Copy your results') +
      `<p>Finish today’s dive on krillion.io. When the results page shows, copy all of it:</p><ol style="padding-left:20px"><li><b>Phone:</b> press and hold the text, tap <b>Select all</b>, then <b>Copy</b>.</li><li><b>Computer:</b> click the page, press Ctrl+A, then Ctrl+C.</li></ol><div class="row"><button class="b" data-tour="next">Next</button>${skip}</div><p class="muted" style="margin:10px 0 0">Already use Trackrill on another phone? <button class="lnk" data-tour="move">Move your dives here</button></p>`;
  else if (step === 'paste')
    h =
      head(2, 'Paste them here') +
      `<p>${clip ? `${Tap} <b>Paste from clipboard</b> below, or paste` : 'Paste'} into the box below. Trackrill reads it straight away.</p><p class="muted">No results to hand? Try a practice dive. It’s read like a real one, but never saved.</p><div class="row"><button class="b" data-tour="sample">Try a practice dive</button><button class="o" data-tour="back">Back</button>${skip}</div>`;
  else if (step === 'check')
    h =
      head(3, 'Check and save') +
      `<p>Each round gets a category. If one is marked <b>check</b>, pick the right category or ${tap} <b>✓ OK</b>. Tick <b>PL</b> for Polish answers. Then ${tap} <b>Save</b>.</p>${sampleMode ? '<p class="muted">This is the practice dive, so saving it won’t keep it.</p>' : ''}<div class="row">${skip}</div>`;
  else if (step === 'done')
    h =
      head(4, tourOpt.sample ? 'That’s all it takes' : 'Saved!') +
      (tourOpt.sample
        ? `<p>The practice dive wasn’t kept, so your log is still empty. Add your real dive after you play, and the dashboard starts filling in. More cards unlock as you add days.</p><div class="row"><button class="b" data-tour="finish">Finish</button><button class="o" data-tour="demo">See an example dashboard</button></div>`
        : `<p>Your first dive is in. The dashboard fills in as you add days, and more cards unlock along the way.</p><div class="row"><button class="b" data-tour="finish">Go to the dashboard</button></div>`);
  el.innerHTML = h;
  el.classList.remove('hidden', 'fading');
  replay(el, 'viewin');
  if (step === 'done' || step === 'check') el.scrollIntoView({ block: 'nearest' });
}
$('tour').onclick = (e) => {
  const b = e.target.closest('[data-tour]');
  if (!b) return;
  const a = b.dataset.tour;
  if (a === 'skip') endTour();
  else if (a === 'next') setTour('paste');
  else if (a === 'back') setTour('copy');
  else if (a === 'sample') {
    SAMPLE_TXT = sampleText();
    showView('add');
    $('paste').value = SAMPLE_TXT;
    pasteLen = SAMPLE_TXT.length;
    $('btnParse').click();
  } else if (a === 'demo') {
    endTour();
    enterDemo();
  } else if (a === 'move') moveGuide();
  else if (a === 'finish') {
    const real = !tourOpt.sample;
    endTour();
    showView('dash');
    if (real) maybeInstallTip();
  }
};
$('tourStart').onclick = startTour;
$('btnTour').onclick = startTour;
function afterFirstSave(first) {
  if (tourStep && tourStep !== 'done') {
    setTour('done', { sample: false });
    return;
  }
  if (first) maybeInstallTip();
}

// example dashboard with made-up dives
function makeDemo() {
  let s = 20261213;
  const rnd = () => {
    s = (s * 1103515245 + 12345) >>> 0;
    return s / 4294967296;
  };
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const Q = {
    Geography: [
      ['Name a country in Africa', ['Malawi', 'Eritrea', 'Gabon']],
      ['Name a river in Europe', ['Vistula', 'Loire', 'Douro']],
      ['Name an island nation', ['Palau', 'Malta', 'Tonga']],
      ['Name a city with a famous bridge', ['Mostar', 'Lisbon', 'Porto']],
    ],
    'Brands & tech': [
      ['Name a car brand', ['Skoda', 'Lancia', 'Dacia']],
      ['Name an app on your phone', ['Duolingo', 'Shazam', 'Strava']],
      ['Name a brand of chocolate', ['Wedel', 'Milka', 'Lindt']],
      ['Name a phone maker', ['Nokia', 'Xiaomi', 'Fairphone']],
    ],
    Entertainment: [
      ['Name a movie with a dragon', ['Shrek', 'Mulan', 'Eragon']],
      ['Name a band from the 80s', ['Toto', 'a-ha', 'Europe']],
      ['Name a TV series set in a hospital', ['Scrubs', 'House', 'ER']],
      ['Name a video game character', ['Kirby', 'Geralt', 'Ezio']],
    ],
    Sports: [
      ['Name a sport played on ice', ['Curling', 'Bandy', 'Hockey']],
      ['Name a football club in Spain', ['Getafe', 'Osasuna', 'Sevilla']],
      ['Name a sport at the Olympics', ['Biathlon', 'Fencing', 'Judo']],
      ['Name a tennis player', ['Hurkacz', 'Swiatek', 'Nadal']],
    ],
    'Food & drink': [
      ['Name a type of pasta', ['Orzo', 'Fusilli', 'Penne']],
      ['Name a dessert', ['Tiramisu', 'Pavlova', 'Baklava']],
      ['Name a kind of cheese', ['Oscypek', 'Gouda', 'Brie']],
      ['Name a hot drink', ['Mate', 'Chai', 'Cocoa']],
    ],
    'Nature & science': [
      ['Name a planet or moon', ['Titan', 'Europa', 'Mars']],
      ['Name a chemical element', ['Bismuth', 'Neon', 'Iron']],
      ['Name a type of tree', ['Linden', 'Birch', 'Oak']],
      ['Name a bird', ['Hoopoe', 'Stork', 'Robin']],
    ],
    'People & society': [
      ['Name a famous scientist', ['Curie', 'Copernicus', 'Newton']],
      ['Name a job that needs a uniform', ['Pilot', 'Nurse', 'Chef']],
      ['Name a holiday celebrated in winter', ['Hanukkah', 'Epiphany', 'Christmas']],
      ['Name a famous queen', ['Jadwiga', 'Cleopatra', 'Victoria']],
    ],
    'Everyday & general': [
      ['Name something in a kitchen drawer', ['Zester', 'Ladle', 'Fork']],
      ['Name a board game', ['Azul', 'Catan', 'Chess']],
      ['Name something you take to the beach', ['Snorkel', 'Towel', 'Sunscreen']],
      ['Name a colour', ['Teal', 'Mauve', 'Red']],
    ],
  };
  const skill = {
    Geography: 0.6,
    'Brands & tech': 0.75,
    Entertainment: 0.55,
    Sports: 0.35,
    'Food & drink': 0.4,
    'Nature & science': 0.45,
    'People & society': 0.55,
    'Everyday & general': 0.5,
  };
  const tierFor = (k) => {
    const r = rnd();
    if (r < 0.07) return 0;
    const x = r * 0.6 + k * 0.55;
    return x > 1.02 ? 100 : x > 0.82 ? 85 : x > 0.6 ? 60 : x > 0.38 ? 30 : 10;
  };
  const end = (todayNum() ?? BASE_DAY + 60) - 1,
    out = [];
  for (let i = 29; i >= 0; i--) {
    const day = end - i,
      rounds = [];
    for (let j = 0; j < 7; j++) {
      const c = pick(CATS),
        [q, as] = pick(Q[c]),
        p = tierFor(skill[c] + (29 - i) * 0.004);
      const a = p <= 10 ? as[2] : p <= 30 ? as[1] : as[0];
      rounds.push({
        q,
        a,
        p,
        picks: null,
        un: p === 0 && rnd() < 0.5,
        cat: c,
        pl: /Wedel|Oscypek|Hurkacz|Swiatek|Jadwiga|Copernicus|Vistula/.test(a),
      });
    }
    const total = rounds.reduce((x, r) => x + r.p, 0);
    out.push({
      day,
      total,
      pct: Math.max(3, Math.min(99, Math.round(total / 5.2 + rnd() * 8))),
      rounds,
    });
  }
  return out.map(normDay).filter(Boolean);
}
function enterDemo() {
  if (DEMO) return;
  realStore = store;
  store = { v: DATA_V, days: makeDemo() };
  DEMO = true;
  $('demoBar').classList.remove('hidden');
  renderHdr();
  showView('dash');
}
function exitDemo(stay) {
  if (!DEMO) return;
  DEMO = false;
  store = realStore;
  realStore = null;
  syncStore();
  $('demoBar').classList.add('hidden');
  renderHdr();
  if (!stay) showView('dash');
}
$('demoOpen').onclick = enterDemo;
$('btnDemo').onclick = enterDemo;
$('demoClose').onclick = () => exitDemo();

// install tip after the first save, matched to the browser
const INST_KEY = 'trackrill-install-tip';
function instSteps() {
  const samsung = /SamsungBrowser/i.test(UA),
    ff = /Firefox|FxiOS/i.test(UA);
  if (deferred) return { go: true, how: '' };
  if (IS_IOS)
    return {
      go: false,
      how: 'Tap <b>Share</b> (the square with an arrow), then <b>Add to Home Screen</b>. Keep “Open as Web App” on if you see it.',
    };
  if (IS_ANDROID && samsung)
    return {
      go: false,
      how: 'Tap the menu (☰), then <b>Add page to</b>, then <b>Home screen</b>.',
    };
  if (IS_ANDROID && ff) return { go: false, how: 'Tap the menu (⋮), then <b>Install</b>.' };
  if (IS_ANDROID)
    return {
      go: false,
      how: 'Tap the menu (⋮), then <b>Add to home screen</b> or <b>Install app</b>.',
    };
  return null;
}
function instTipBtn() {
  const b = $('btnInstTip');
  if (b) b.classList.toggle('hidden', !(IS_SITE && !STANDALONE() && instSteps()));
}
function showInstallTip() {
  const st = instSteps();
  if (!st) return false;
  const ben = [
    'Its own icon on your home screen',
    'Opens full screen, without the browser bar',
    'Works offline',
  ];
  if (IS_ANDROID)
    ben.push(
      'Share results from krillion.io straight into it, and long-press the icon for shortcuts',
    );
  if (IS_IOS)
    ben.push(
      'Keeps your dives safer: Safari can clear a website’s data after 7 days without a visit',
    );
  $('instBody').innerHTML =
    `<p style="margin:0 0 8px">Add Trackrill to your ${IS_IOS || IS_ANDROID ? 'home screen' : 'computer'} and it works like an app:</p><ul class="tight">${ben.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>${st.how ? `<p style="margin:12px 0 0"><b>How:</b> ${st.how}</p>` : ''}<p class="muted" style="margin:10px 0 0;font-size:calc(13px*var(--fs,1))">Your saved dives come with it. You can find this again in Settings.</p>`;
  $('instGo').classList.toggle('hidden', !st.go);
  $('instLater').textContent = st.go ? 'Not now' : 'OK';
  showModal('instModal');
  return true;
}
function maybeInstallTip() {
  if (!IS_SITE || DEMO || STANDALONE() || lsGet(INST_KEY)) return;
  if (showInstallTip()) lsSet(INST_KEY, '1');
}
async function runInstall() {
  if (!deferred) return;
  const d = deferred;
  deferred = null;
  $('btnInstall').classList.add('hidden');
  hideModal('instModal');
  d.prompt();
  try {
    await d.userChoice;
  } catch (_) {}
  instTipBtn();
}
$('instGo').onclick = runInstall;
$('instLater').onclick = () => hideModal('instModal');
$('instClose').onclick = () => hideModal('instModal');
$('btnInstTip').onclick = showInstallTip;

// what's new, once after an update
const SEEN_KEY = 'trackrill-seen-version';

/* ---------- 1.8: friends (day summary, friend cards, rankings) ---------- */
// The day summary is made from pasted text and never saved. Friend cards and their history hold overall numbers only, no days.
const FR_KEY = KEY + '-friends',
  ME_KEY = KEY + '-me',
  FR_MIN = 10,
  FR_CAT_MIN = 5,
  NAME_MAX = 24;
const FR_ID = { test: (x) => typeof x === 'string' && /^[a-z0-9]{6,10}$/.test(x) },
  notLater = (at) => (at > Date.now() + 864e5 ? Date.now() - 1 : at),
  HIST_MAX = 1000;
const SITE_URL = 'https://g3rion.github.io/trackrill-krillion-tracker/';
let frTab = 'rank',
  frStat = 'avg',
  frOpen = null;

/* reading a pasted friends leaderboard */
const FP_MAX = 200,
  FP_PTS = new Set([0, 10, 30, 60, 85, 100]),
  FP_TIERS = new Set(Object.values(TIER).map((s) => s.toLowerCase()));
const fpNoise = (s) =>
  /^[+·|•]+$/.test(s) ||
  /^-?\s*[\d,.\s]+\s?k?m(?: deep)?$/i.test(s) ||
  /^[\d\s.,]+ other players? chose this$/i.test(s) ||
  /^better than \d+%/i.test(s);
const fpLines = (t) =>
  String(t)
    .replace(/\r/g, '')
    .split(/[\n\t]/)
    .map((s) =>
      s
        .replace(/[\u00a0\u202f\u200b]/g, ' ')
        .trim()
        .replace(/^[*•]\s+/, ''),
    )
    .filter((s) => s && !fpNoise(s));
const fpPoints = (s) => {
  const m = s.match(/^\+?\(?(\d{1,3})\)?\s*(?:pts?|points)?\s*\+?$/i);
  return m && FP_PTS.has(+m[1]) && String(+m[1]) === m[1] ? +m[1] : null;
};
const fpName = (s) =>
  s
    .replace(/^\d{1,2}[.)]\s+/, '')
    .replace(/^@/, '')
    .replace(/\s*\(you\)$/i, '')
    .trim();
const fpScore = (n) => n <= 700 && n % 5 === 0;
// every way to read line i as "name + score": glued ("ola470"), spaced ("ola 470"), or on two lines
function fpHeads(L, i) {
  const s = L[i],
    out = [];
  if (!/\p{L}/u.test(s)) return out;
  const m = s.match(/(\d+)(?:\/700)?\s*(?:pts?|points)?$/i);
  if (m) {
    const body = s.slice(0, m.index),
      dg = m[1];
    for (let k = Math.min(3, dg.length); k >= 1; k--) {
      const d = dg.slice(-k);
      if (k > 1 && d[0] === '0') continue;
      const n = fpName(body + dg.slice(0, -k));
      if (fpScore(+d) && n && n.length <= 30 && /[\p{L}\p{N}]/u.test(n))
        out.push({ name: n, score: +d, next: i + 1 });
    }
  }
  const x = (L[i + 1] || '').match(/^(\d{1,3})(?:\/700)?\s*(?:pts?|points)?$/i);
  if (x && fpScore(+x[1]) && s.length <= 30)
    out.push({ name: fpName(s), score: +x[1], next: i + 2 });
  return out;
}
// seven answers after a player's name, in one of the ways a page can lay them out; the points must add up to the score
const FP_GLUE = /^(.*?)[\s(+]*(100|85|60|30|10|0)\)?\+?$/;
const fpGlued = (s) => /^[@\p{L}\p{N}_.\-]*\p{L}[@\p{L}\p{N}_.\-]*[1-7]\d[05]$/u.test(s); // looks like the next player's name and score
function fpRounds(L, i, mode, want) {
  const r = [];
  let texts = [],
    pend = null;
  const add = (p) => {
    let t = texts.slice();
    const k = r.length + 1;
    if (
      t.length > 1 &&
      (t[0] === String(k) || new RegExp('^R(?:ound)?\\s*' + k + '$', 'i').test(t[0]))
    )
      t.shift();
    if (t.length > 1 && FP_TIERS.has(t.at(-1).toLowerCase())) t.pop();
    if ((!t.length && p !== 0) || t.slice(0, -1).some(fpGlued)) return false;
    r.push({ a: t.length ? t.at(-1) : '—', q: t.length > 1 ? t.at(-2) : '', p });
    texts = [];
    return true;
  };
  for (; i < L.length && r.length < 7; i++) {
    const s = L[i];
    if (mode === 'sep') {
      const p = fpPoints(s);
      if (p != null && (texts.length || p === 0)) {
        if (!add(p)) return null;
      } else {
        texts.push(s);
        if (texts.length > 4) return null;
      }
    } else if (mode === 'pre') {
      const p = fpPoints(s);
      if (pend == null) {
        if (p == null) {
          if (/^[1-7]$/.test(s)) continue;
          return null;
        }
        pend = p;
      } else {
        texts = [s];
        add(pend);
        pend = null;
      }
    } else {
      const m = s.match(FP_GLUE);
      if (m && m[1].trim()) {
        texts.push(m[1].trim());
        if (!add(+m[2])) return null;
        r.at(-1).s = s;
      } else {
        texts.push(s);
        if (texts.length > 4) return null;
      }
    }
  }
  if (r.length !== 7) return null;
  // "Area 510" is "Area 5" + 10 or "Area 51" + 0: take the reading that adds up to the score
  if (mode === 'glue') {
    const alt = r.map((x) =>
      [100, 85, 60, 30, 10, 0]
        .filter((p) => new RegExp('[^\\d]\\d*' + p + '\\D*$').test(x.s))
        .map((p) => ({
          a: x.s.replace(new RegExp('[\\s(+]*' + p + '\\)?\\+?$'), '').trim(),
          q: x.q,
          p,
        }))
        .filter((y) => y.a),
    );
    const go = (k, left) => {
      if (k === 7) return left === 0 ? [] : null;
      for (const y of alt[k])
        if (y.p <= left) {
          const z = go(k + 1, left - y.p);
          if (z) return [y, ...z];
        }
      return null;
    };
    const z = go(0, want);
    if (!z) return null;
    return { rounds: z, next: i };
  }
  return { rounds: r, next: i };
}
const FP_Q =
  /^(?:R?[1-7][.):]?\s+)?(name (?:an?|any|the|some|something|someone|one|two|your)\b.*)$/i;
// krillion.io's own page: "#1", "@name", ("you"), score, then "Round1", question, answer, "60points" seven times.
// On a computer the first parts are glued ("#1@nameyou470", "—@nameYet to dive") and lines can carry list numbers ("1. #1@name470").
// Friends without a score ("Yet to dive"), the friends list and the invite link are skipped without a word.
function parsePage(txt) {
  const L = String(txt)
      .replace(/\r/g, '')
      .replace(/[\u00a0\u202f\u200b]/g, ' ')
      .split(/[\n\t]/)
      .map((s) =>
        s
          .trim()
          .replace(/^\d{1,3}[.)]\s*(?=#\d|[—–-]\s*@|Round\s*[1-7]\b)/i, '')
          .replace(/^(#\d{1,3}\s*@\S*\d)the catch$/i, '$1'),
      )
      .filter(Boolean)
      // the same parts on one line, as a wider screen may copy them
      .flatMap((s) => {
        let m = s.match(
          /^(#?\d{1,3})?\s*(@\S+)(?:\s+\(?(you)\)?)?(?:\s+(\d{1,3}))?(?:\s+the catch)?$/i,
        );
        if (m && (m[1] || m[3] || m[4])) return m.slice(1).filter(Boolean);
        m = s.match(/^(Round\s*[1-7])\s+(\S.*)$/i);
        if (m) return [m[1], m[2]];
        m = s.match(/^(.*\S)\s+(\d{1,3}\s*points?)$/i);
        return m ? [m[1], m[2]] : [s];
      }),
    P = [],
    warn = [];
  let you = null,
    day = null;
  // names the page gives on their own: yours under the "Friends" title, and the list of friends
  const fi = L.findIndex((s, i) => /^Friends$/i.test(s) && /^@\S+$/.test(L[i + 1] || '')),
    mine = fi < 0 ? '' : low(L[fi + 1].slice(1)),
    known = new Set(
      L.map((s) => s.match(/^(?:[*•-]\s*)?(?:Manage\s*)?@(\S+)$/i))
        .filter(Boolean)
        .map((m) => low(m[1])),
    );
  const isYou = (n) =>
    /.you$/i.test(n) &&
    (low(n.slice(0, -3)) === mine ||
      (!known.has(low(n)) && (known.has(low(n.slice(0, -3))) || !mine)));
  // "nameyou470": every split into name and score; the points decide, then the names on the page, then the longest score
  const unglue = (s, sum) => {
    const o = [];
    for (let k = 3; k >= 1; k--) {
      const m = s.match(new RegExp(`^(\\S*?)(\\d{${k}})$`));
      if (!m || !m[1] || (k > 1 && m[2][0] === '0') || !fpScore(+m[2])) continue;
      const y = isYou(m[1]),
        n = y ? m[1].slice(0, -3) : m[1];
      o.push({
        name: n,
        score: +m[2],
        y,
        w: (+m[2] === sum ? 2 : 0) + (known.has(low(n)) ? 1 : 0),
      });
    }
    return o.sort((a, b) => b.w - a.w)[0] || null;
  };
  const dt = String(txt).match(/(\d{4}-\d\d-\d\d)\s*[·•|-]\s*Resets/i);
  if (dt) day = dayOfIso(dt[1]);
  const at = [];
  L.forEach((s, i) => {
    if (/^#?\d{1,3}$/.test(s) && /^@\S+$/.test(L[i + 1] || '') && at.length < FP_MAX) at.push(i);
  });
  at.forEach((i, k) => {
    let end = at[k + 1] ?? L.length;
    for (let j = i + 2; j < end; j++)
      if (
        /^[—–-]\s*@\S/.test(L[j]) ||
        (/^[—–-]$/.test(L[j]) && /^@\S+$/.test(L[j + 1] || '')) ||
        /^Your friends\b/i.test(L[j])
      ) {
        end = j;
        break;
      }
    const B = L.slice(i + 2, end),
      r1 = B.findIndex((s) => /^Round\s*1$/i.test(s)),
      si = B.findIndex((s, x) => /^\d{1,3}$/.test(s) && (r1 < 0 || x < r1));
    const rs = [];
    let bad = false;
    for (let j = Math.max(si + 1, 0); j < B.length; j++) {
      if (!new RegExp(`^Round\\s*${rs.length + 1}$`, 'i').test(B[j])) continue;
      const e = B.findIndex((s, x) => x > j && /^\d{1,3}\s*points?$/i.test(s));
      if (e < 0) {
        bad = true;
        break;
      }
      const p = parseInt(B[e], 10),
        x = B.slice(j + 1, e);
      if (!FP_PTS.has(p) || !x.length) {
        bad = true;
        break;
      }
      rs.push({ q: x[0], a: x[1] || '—', p });
      j = e;
    }
    const sum = rs.reduce((a, r) => a + r.p, 0),
      full = !bad && rs.length === 7;
    let name = L[i + 1].slice(1),
      score = +B[si],
      y = si >= 0 && B.slice(0, si + 3).some((s) => /^\(?you\)?$/i.test(s));
    if (si < 0) {
      const g = unglue(name, full ? sum : -1);
      if (!g) return;
      ({ name, score, y } = g);
    }
    if (!fpScore(score) || P.some((p) => low(p.name) === low(name))) return;
    if (y) you = name;
    const okR = full && sum === score;
    if (!okR && (rs.length || bad))
      warn.push(`${name}’s answers couldn’t be read, so only the score is used`);
    P.push({ name, score, rounds: okR ? rs : null });
  });
  if (!P.length) return null;
  const w = P.find((p) => p.rounds);
  P.sort((a, b) => b.score - a.score);
  return { players: P, questions: w ? w.rounds.map((r) => r.q) : [], day, warn, you, page: true };
}
function parseFriends(txt) {
  txt = tidy(String(txt).replace(/\t/g, '\n'), 2e5, 300);
  const page = parsePage(txt);
  if (page) return page;
  const L = fpLines(txt),
    players = [],
    warn = [],
    seen = new Map();
  const dm = String(txt).match(/(?:Day|Dive)\s*#(\d+)/i);
  const put = (n, s, r) => {
    const k = n.toLowerCase();
    if (!seen.has(k) && players.length < FP_MAX) {
      seen.set(k, 1);
      players.push({ name: n, score: s, rounds: r });
    }
  };
  // 1. one player after another
  // the whole page is read in each layout, and the one that finds the most players wins
  let best = [];
  for (const mode of ['sep', 'pre', 'glue']) {
    const got = [];
    for (let i = 0; i < L.length;) {
      let hit = null;
      for (const h of fpHeads(L, i)) {
        const x = fpRounds(L, h.next, mode, h.score);
        if (x && x.rounds.reduce((a, r) => a + r.p, 0) === h.score) {
          hit = [h.name, h.score, x.rounds, x.next];
          break;
        }
      }
      if (hit) {
        got.push(hit);
        i = hit[3];
      } else i++;
    }
    if (got.length > best.length) best = got;
  }
  best.forEach(([n, s, r]) => put(n, s, r));
  // the questions: from the rounds, or listed once anywhere on the page
  let Q = [];
  const uq = [...new Set(L.map((s) => (s.match(FP_Q) || [])[1]).filter(Boolean))];
  if (uq.length === 7) Q = uq;
  if (!Q.length && players.length) {
    const q = [0, 1, 2, 3, 4, 5, 6].map((i) => {
      const v = players.filter((p) => p.rounds).map((p) => p.rounds[i].q);
      return v.length && v[0] && v.every((x) => x === v[0]) ? v[0] : '';
    });
    if (q.every(Boolean)) Q = q;
  }
  // 2. one question after another, with everyone's answers under it
  if (players.length < 2 && uq.length === 7) {
    const by = new Map();
    let k = -1,
      t = [];
    for (const s of L) {
      const m = s.match(FP_Q);
      if (m) {
        k = uq.indexOf(m[1]);
        t = [];
        continue;
      }
      if (k < 0) continue;
      const p = fpPoints(s);
      if (p != null && t.length >= 2) {
        const n = fpName(t.at(-2)),
          key = n.toLowerCase();
        if (!by.has(key)) by.set(key, { name: n, r: [] });
        by.get(key).r[k] = { a: t.at(-1), q: uq[k], p };
        t = [];
      } else t.push(s);
    }
    const full = [...by.values()].filter((p) => p.r.filter(Boolean).length === 7);
    if (full.length >= 2) {
      players.length = 0;
      seen.clear();
      full.forEach((p) =>
        put(
          p.name,
          p.r.reduce((a, r) => a + r.p, 0),
          p.r,
        ),
      );
      const part = [...by.values()].filter(
        (p) => !full.includes(p) && p.r.filter(Boolean).length >= 4,
      );
      if (part.length)
        warn.push(
          `Left out, because some rounds are missing: ${part.map((p) => p.name).join(', ')}`,
        );
    }
  }
  // 3. names and scores only
  const one = (s) => /^\S+$/.test(s) || /^\S+\s\d+$/.test(s) || /^\S+ \(you\)\s?\d+$/i.test(s);
  if (!players.length && !/tap a round for every answer/i.test(txt)) {
    for (let i = 0; i < L.length; i++) {
      const h = fpHeads(L, i).filter((x) => one(L[i]) && x.score >= 10)[0];
      if (h) {
        put(h.name, h.score, null);
        i = h.next - 1;
      }
    }
    if (players.length < 2 || Math.max(...players.map((p) => p.score)) <= 100) players.length = 0;
    else warn.push('Only names and scores were found, no answers');
  } else {
    const lost = [];
    L.forEach((s, i) => {
      if (!/^[@\w.\-]+\d{2,3}$/.test(s) || fpPoints(s) != null) return;
      const h = fpHeads(L, i);
      if (
        h.length &&
        h.some((x) => x.score >= 100) &&
        !h.some((x) => seen.has(x.name.toLowerCase())) &&
        !players.some((p) => p.rounds && p.rounds.some((r) => r.a === s || r.a + r.p === s))
      )
        lost.push(s);
    });
    if (lost.length)
      warn.push(`Possibly a player whose answers couldn’t be read: ${lost.slice(0, 3).join(', ')}`);
  }
  players.sort((a, b) => b.score - a.score);
  const yl = L.find((s) => /\(you\)/i.test(s)),
    yn =
      yl &&
      players.find((p) =>
        low(yl)
          .replace(/^\d{1,2}[.)]\s+/, '')
          .replace(/^@/, '')
          .startsWith(low(p.name)),
      );
  return { players, questions: Q, day: dm ? +dm[1] : null, warn, you: yn ? yn.name : null };
}

/* the summary text */
const andList = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1));
const placeOf = (P, p) => 1 + P.filter((x) => x.score > p.score).length;
// P: the players shown, all: everyone on the leaderboard. Nobody is called the winner if a hidden player did as well or better
function friendRemarks(P, Q, all = P) {
  const F = P.filter((p) => p.rounds),
    out = [],
    add = (t, on) => out.push({ t, on });
  if (!P.length) return out;
  const win = P.filter((p) => p.score === P[0].score),
    next = P.find((p) => p.score < P[0].score),
    names = (a) => (a.length > 3 ? `${a.length} players` : andList(a.map((p) => p.name)));
  const first = all.filter((p) => p.score >= P[0].score).every((p) => P.includes(p)),
    gap = next && all.every((p) => P.includes(p) || p.score < next.score);
  if (P.length > 1 && first)
    add(
      win.length > 1
        ? `${names(win)} tied for first with ${P[0].score}`
        : gap
          ? `${win[0].name} won with ${P[0].score}, ${P[0].score - next.score} ahead of ${names(P.filter((p) => p.score === next.score))}`
          : `${win[0].name} won with ${P[0].score}`,
      true,
    );
  if (F.length > 1) {
    const all = F.flatMap((p) => p.rounds.map((r, i) => ({ ...r, n: p.name, i }))),
      top = Math.max(...all.map((r) => r.p));
    const best = all.filter((r) => r.p === top);
    if (top >= 85 && best.length <= 3)
      add(
        `${top === 100 ? 'One in a krillion' : 'Best answer'}${best.length > 1 ? (top === 100 ? '' : 's') + ' of the day' : ' of the day'}: ${best.map((r) => `${r.a} (${r.n}, R${r.i + 1}, ${r.p})`).join(', ')}`,
        true,
      );
    const avg = [0, 1, 2, 3, 4, 5, 6].map((i) => mean(F.map((p) => p.rounds[i].p))),
      hi = Math.max(...avg),
      lo = Math.min(...avg);
    const free = [0, 1, 2, 3, 4, 5, 6].filter((i) => F.every((p) => p.rounds[i].p >= 60));
    if (free.length)
      add(
        `Free points: everyone got 60 or more in ${andList(free.map((i) => 'R' + (i + 1)))}`,
        true,
      );
    else if (hi > lo)
      add(`Best round for the group: R${avg.indexOf(hi) + 1}, ${r0(hi)} points on average`, true);
    if (hi > lo) add(`Toughest round: R${avg.indexOf(lo) + 1}, ${r0(lo)} points on average`, true);
    const dc = F.map((p) => [p, p.rounds.filter((r) => r.p >= 85).length]),
      md = Math.max(...dc.map((x) => x[1]));
    if (md >= 2) {
      const w = dc.filter((x) => x[1] === md).map((x) => x[0]);
      add(
        `Most answers worth 85 or more: ${names(w)}, with ${md}${w.length > 1 ? ' each' : ''}`,
        true,
      );
    }
    const clean = F.filter((p) => p.rounds.every((r) => r.p >= 60));
    if (clean.length) add(`${names(clean)} got 60 or more in every round`, true);
    const no0 = F.filter((p) => p.rounds.every((r) => r.p > 0));
    if (no0.length === F.length) add('Nobody had a miss', false);
    else if (no0.length === 1) add(`${no0[0].name} was the only one without a miss`, false);
    const same = [];
    for (let i = 0; i < 7; i++) {
      const m = new Map();
      F.forEach((p) => {
        const r = p.rounds[i],
          k = r.a.trim().toLowerCase();
        if (r.p > 0 && k) {
          if (!m.has(k)) m.set(k, { a: r.a, n: 0, i, p: r.p });
          m.get(k).n++;
        }
      });
      m.forEach((x) => {
        if (x.n > 1) same.push(x);
      });
    }
    same.sort((a, b) => b.n - a.n || b.p - a.p);
    if (same.length)
      add(`Same answer: ${same[0].n} players said ${same[0].a} in R${same[0].i + 1}`, false);
  }
  if (P.length > 2) add(`Group average: ${r0(mean(P.map((p) => p.score)))}`, false);
  let on = 0;
  out.forEach((x) => {
    if (x.on && ++on > 6) x.on = false;
  });
  return out;
}
const remHead = (P, all) =>
  all.length > P.length ? 'REMARKS (among the players listed)' : 'REMARKS';
const frCell = (r) => `${r.a.replace(/^"(.*)"$/, '$1')} (${r.p})`;
function summaryText(P, Q, day, remarks, all = P) {
  const d = dateOf(day),
    date = `${d.toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' })}, ${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}`,
    any = P.some((p) => p.rounds);
  return [
    `KRILLION - "THE CATCH" - ${date}`,
    ...(Q.length === 7 ? ['', `QUESTIONS`, ...Q.map((q, i) => `R${i + 1} ${q}`)] : []),
    '',
    any ? 'RESULTS (answers R1-R7, points in brackets)' : 'RESULTS',
    ...(any ? [] : ['']),
    ...P.flatMap((p) => [
      ...(any ? [''] : []),
      `${placeOf(all, p)}. ${p.name} - ${p.score}`,
      ...(p.rounds
        ? [
            '   ' + p.rounds.slice(0, 4).map(frCell).join(' | '),
            '   ' + p.rounds.slice(4).map(frCell).join(' | '),
          ]
        : []),
    ]),
    ...(remarks.length ? ['', remHead(P, all), ...remarks.map((x) => '- ' + x)] : []),
  ].join('\n');
}

let fs = null; // the summary on screen; gone when the page closes
function frRead() {
  const t = $('fsPaste').value,
    out = $('fsOut');
  fs = null;
  out.classList.add('hidden');
  $('fsHelp').innerHTML = '';
  if (!t.trim()) {
    alertMsg('fsMsg', 'Paste the friends leaderboard first.', true);
    return;
  }
  const r = parseFriends(t);
  if (r.players.length < 1 || (r.players.length === 1 && !r.players[0].rounds && !r.page)) {
    const own = parseText(t).days.length;
    alertMsg(
      'fsMsg',
      own
        ? 'That looks like your own results page. It goes in Add day; here you need the friends leaderboard.'
        : 'No players found in that text.',
      true,
    );
    if (!own)
      $('fsHelp').innerHTML =
        `<div class="diag"><b>What Trackrill looks for</b><ul><li>Each player’s name with their score, for example “ola470”</li><li>Under it, 7 answers with their points, adding up to that score</li></ul><div class="muted">Open every player’s answers on the leaderboard if they’re folded, then copy the whole page.</div></div>`;
    return;
  }
  const day = r.day ?? todayNum() ?? BASE_DAY;
  fs = {
    ...r,
    all: r.players,
    own: [],
    day,
    typed: r.questions.length === 7,
    duMe: null,
    duRiv: null,
    duPrev: null,
  };
  duMeFind(r.day != null);
  frQuestions();
  frPick();
  frFill();
  duStart();
  const hid = fs.all.length - fs.players.length;
  if (!r.players.some((p) => p.rounds) && r.page) r.warn.push('No answers in it, only scores');
  alertMsg(
    'fsMsg',
    `Found ${r.players.length} player${r.players.length > 1 ? 's' : ''}${hid ? `, ${hid} of them hidden` : ''}.${r.warn.length ? ' Check: ' + r.warn.join('. ') + '.' : ''}`,
    r.warn.length > 0,
  );
  out.classList.remove('hidden');
  out.scrollIntoView({ block: 'start', behavior: REDUCED() ? 'auto' : 'smooth' });
}
// questions missing from the paste come from your own dive for that day
function frQuestions() {
  if (!fs || fs.typed) return;
  const d = store.days.find((x) => x.day === fs.day);
  fs.questions = d && d.rounds && d.rounds.length === 7 ? d.rounds.map((r) => r.q) : [];
}
function frPick() {
  fs.players = fs.all.filter((p) => !nameHidden(p.name));
  fs.remarks = friendRemarks(fs.players, fs.questions, fs.all);
}
const frText = () =>
  summaryText(
    fs.players,
    fs.questions,
    fs.day,
    [...fs.remarks.filter((x) => x.on).map((x) => x.t), ...fs.own],
    fs.all,
  );
function frFill() {
  $('fsDate').value = isoOf(fs.day);
  $('fsText').value = frText();
  $('fsWho').innerHTML = fs.all
    .map(
      (p, i) =>
        `<label class="fsr"><input type="checkbox" data-p="${i}"${fs.players.includes(p) ? ' checked' : ''}> <span>${esc(p.name)} <span class="muted">${p.score}</span></span></label>`,
    )
    .join('');
  $('fsGap').textContent =
    fs.players.length < fs.all.length
      ? 'Places count everyone on the leaderboard, so leaving someone out can skip a number. Their name isn’t in the text.'
      : '';
  $('fsQ').textContent =
    fs.questions.length === 7
      ? ''
      : 'The questions weren’t in the paste. Add your own dive for this day first and they’re filled in, or type them in the box.';
  $('fsRem').innerHTML = fs.remarks
    .map(
      (x, i) =>
        `<label class="fsr"><input type="checkbox" data-r="${i}"${x.on ? ' checked' : ''}> <span>${esc(x.t)}</span></label>`,
    )
    .join('');
  frSize();
}
function frSize() {
  const t = $('fsText');
  t.style.height = 'auto';
  t.style.height = Math.min(640, t.scrollHeight + 4) + 'px';
}
// adding or removing one remark leaves everything else you typed as it is
function frLine(txt, on) {
  const t = $('fsText'),
    L = t.value.replace(/\s+$/, '').split('\n'),
    row = '- ' + txt,
    isH = (s) => /^REMARKS( \(among the players listed\))?$/.test(s),
    h = L.findLastIndex(isH);
  if (on) {
    if (h < 0) L.push('', remHead(fs.players, fs.all));
    if (!L.includes(row)) L.push(row);
  } else {
    const i = L.lastIndexOf(row);
    if (i >= 0) L.splice(i, 1);
    const g = L.findLastIndex(isH);
    if (g >= 0 && !L.slice(g + 1).some((s) => s.trim())) {
      L.length = g;
      while (L.length && !L.at(-1).trim()) L.pop();
    }
  }
  t.value = L.join('\n');
  frSize();
}
$('fsRead').onclick = frRead;
$('fsPaste').addEventListener('paste', () =>
  setTimeout(() => {
    if ($('fsPaste').value.trim()) frRead();
  }, 0),
);
$('fsClear').onclick = () => {
  fs = null;
  $('fsPaste').value = '';
  $('fsMsg').textContent = '';
  $('fsHelp').innerHTML = '';
  $('fsOut').classList.add('hidden');
};
$('fsRem').onchange = (e) => {
  const c = e.target,
    x = fs && fs.remarks[+c.dataset.r];
  if (x) {
    x.on = c.checked;
    frLine(x.t, x.on);
  }
};
// leaving a player out here hides them everywhere; edits made by hand are replaced, with Undo
$('fsWho').onchange = (e) => {
  const p = fs && fs.all[+e.target.dataset.p];
  if (!p) return;
  const on = e.target.checked,
    i = e.target.dataset.p,
    txt = $('fsText').value,
    edited = txt.trim() !== frText().trim(),
    was = lsGet(HID_KEY),
    wasDu = lsGet(DU_KEY),
    keep = fs,
    st = { players: fs.players, remarks: fs.remarks, duRiv: fs.duRiv, duPrev: fs.duPrev };
  if (on) unhide((x) => x.names.some((n) => low(n) === low(p.name)));
  else hide([p.name]);
  frPick();
  frFill();
  renderHidden();
  duStart(true);
  $('fsWho').querySelector(`[data-p="${i}"]`).focus({ preventScroll: true });
  showToast(
    `${p.name} ${on ? 'is shown again' : 'is hidden'}.${edited ? ' The text was rebuilt, so your edits are gone.' : ''}`,
    'x',
  );
  undoSnap = {
    fn: () => {
      hidPut(was);
      duPut(wasDu);
      renderHidden();
      if (fs !== keep) return;
      Object.assign(fs, st);
      frFill();
      $('fsText').value = txt;
      frSize();
      duRender();
    },
  };
};
$('fsAdd').onclick = () => {
  const v = $('fsOwn').value.trim();
  if (!v) return;
  fs.own.push(v);
  frLine(v, true);
  $('fsOwn').value = '';
};
$('fsOwn').onkeydown = (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    $('fsAdd').click();
  }
};
// a new date changes the first line, and the questions if they come from your own dive; the rest keeps your edits
$('fsDate').onchange = () => {
  const n = dayOfIso($('fsDate').value);
  if (!fs || n == null || n < 1) {
    if (fs) $('fsDate').value = isoOf(fs.day);
    return;
  }
  const old = summaryText(fs.players, fs.questions, fs.day, [], fs.all),
    was = old.slice(0, old.indexOf('\nRESULTS'));
  fs.day = n;
  frQuestions();
  duStart();
  const nu = summaryText(fs.players, fs.questions, n, [], fs.all),
    now = nu.slice(0, nu.indexOf('\nRESULTS')),
    t = $('fsText');
  if (t.value.startsWith(was)) t.value = now + t.value.slice(was.length);
  else t.value = t.value.replace(/^KRILLION - .*$/m, now.split('\n')[0]);
  if (fs.questions.length === 7) $('fsQ').textContent = '';
  frSize();
};
async function copyText(t, msgId, done) {
  try {
    await navigator.clipboard.writeText(t);
    alertMsg(msgId, done);
    return true;
  } catch (_) {}
  const a = document.createElement('textarea');
  a.value = t;
  a.style.cssText = 'position:fixed;left:-999px;top:0';
  document.body.append(a);
  a.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch (_) {}
  a.remove();
  alertMsg(msgId, ok ? done : 'Copying was blocked. Select the text and copy it by hand.', !ok);
  return ok;
}
$('fsCopy').onclick = () =>
  copyText($('fsText').value, 'fsCopyMsg', 'Copied. Paste it into your chat.');
$('fsShare').onclick = async () => {
  try {
    await navigator.share({ text: $('fsText').value });
  } catch (e) {
    if (!e || e.name !== 'AbortError')
      alertMsg('fsCopyMsg', 'Sharing didn’t work here. Use Copy instead.', true);
  }
};
if (typeof navigator.share === 'function')
  ['fsShare', 'fcShare'].forEach((id) => $(id).classList.remove('hidden'));

/* friend cards: a short link with overall numbers only */
const cleanName = (s) =>
  String(s || '')
    .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, NAME_MAX);
function meGet() {
  let m = null;
  try {
    m = JSON.parse(localStorage.getItem(ME_KEY));
  } catch (_) {}
  if (!m || typeof m !== 'object' || !FR_ID.test(m.id || '')) {
    const u = new Uint32Array(2);
    crypto.getRandomValues(u);
    m = {
      id: (u[0].toString(36) + u[1].toString(36)).padEnd(8, '0').slice(0, 8),
      name: cleanName(m && m.name),
    };
    lsSet(ME_KEY, JSON.stringify(m));
  }
  return {
    id: m.id,
    name: cleanName(m.name),
    was: (Array.isArray(m.was) ? m.was : [])
      .filter((x) => FR_ID.test(x) && x !== m.id)
      .slice(0, 20),
    lb: typeof m.lb === 'string' ? m.lb.trim().slice(0, 40) : '',
  };
} // was: ids of your own cards from other devices; lb: your name on the leaderboard
const meSave = (m) => lsSet(ME_KEY, JSON.stringify(m)),
  meSet = (name) => meSave({ ...meGet(), name: cleanName(name) }),
  isMe = (id) => {
    const m = meGet();
    return m.id === id || m.was.includes(id);
  };
// {id,name,at (days since 2026-01-01),n,avg,best,m (total points),k (answers),dc,miss (%),pct,cats:[[avg,answers]…]}
const CARD0 = Date.UTC(2026, 0, 1),
  cardToday = () => {
    const d = new Date();
    return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - CARD0) / 864e5);
  };
const cardDate = (at) =>
  new Date(CARD0 + at * 864e5).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
function myCard() {
  const days = (DEMO ? realStore : store).days,
    s = setStats(days),
    me = meGet(),
    f1 = (x) => (x == null ? null : Math.round(x * 10) / 10);
  return {
    id: me.id,
    name: me.name,
    at: cardToday(),
    n: s.n,
    avg: f1(s.avg),
    best: s.best,
    m: r0(s.m / 10),
    k: s.R.length,
    dc: f1(s.dc),
    miss: f1(s.miss),
    pct: s.pct == null ? null : r0(s.pct),
    cats: s.cats.map((c) => [f1(c.avg), c.n]),
  };
}
const cardSum = (s) => {
  let h = 7;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 46656;
  return h.toString(36).padStart(3, '0');
};
function packCard(c) {
  const n = (x) => (x == null ? '' : Math.round(x).toString(36)),
    t = (x) => (x == null ? null : x * 10);
  const nums = [
    c.at,
    c.n,
    t(c.avg),
    c.best,
    c.m,
    c.k,
    t(c.dc),
    t(c.miss),
    c.pct,
    ...c.cats.flatMap(([a, k]) => [k ? t(a) : null, k]),
  ]
    .map(n)
    .join('.');
  const body = `1.${c.id}.${b64u(new TextEncoder().encode(c.name))}.${nums}`;
  return (
    (IS_SITE ? location.origin + location.pathname : SITE_URL) + `#friend=${body}.${cardSum(body)}`
  );
}
const cardOk = (c) => {
  const r = (x, a, b) => Number.isFinite(x) && x >= a && x <= b,
    o = (x, a, b) => x == null || r(x, a, b);
  return !!(
    c &&
    typeof c === 'object' &&
    FR_ID.test(c.id) &&
    typeof c.name === 'string' &&
    cleanName(c.name) &&
    r(c.at, 0, 73000) &&
    r(c.n, 1, 99999) &&
    Number.isInteger(c.n) &&
    r(c.avg, 0, 700) &&
    r(c.best, 0, 700) &&
    c.best >= c.avg - 0.1 &&
    r(c.m, 0, c.n * 700) &&
    r(c.k, 0, c.n * 7) &&
    o(c.dc, 0, 100) &&
    o(c.miss, 0, 100) &&
    o(c.pct, 0, 100) &&
    Array.isArray(c.cats) &&
    c.cats.length === CATS.length &&
    c.cats.every((x) => Array.isArray(x) && r(x[0], 0, 100) && r(x[1], 0, c.n * 7))
  );
};
function unpackCard(h) {
  const p = String(h).split('.');
  if (p[0] !== '1') throw new Error(/^\d+$/.test(p[0]) && +p[0] > 1 ? 'new' : 'bad');
  const sum = p.pop();
  if (p.length !== 12 + CATS.length * 2 || cardSum(p.join('.')) !== sum) throw new Error('cut');
  const v = p.slice(3).map((x) => (x === '' ? null : parseInt(x, 36))),
    t = (x) => (x == null ? null : x / 10),
    c = {
      id: p[1],
      name: '',
      at: v[0],
      n: v[1],
      avg: t(v[2]),
      best: v[3],
      m: v[4],
      k: v[5],
      dc: t(v[6]),
      miss: t(v[7]),
      pct: v[8],
      cats: CATS.map((_, i) => [t(v[9 + i * 2]) ?? 0, v[10 + i * 2] ?? 0]),
    };
  try {
    c.name = cleanName(new TextDecoder('utf-8', { fatal: true }).decode(unb64u(p[2])));
  } catch (_) {
    throw new Error('bad');
  }
  if (!cardOk(c) || c.at > cardToday() + 2) throw new Error('bad');
  return c;
}
// history: one entry per card a friend sent, {on: day it was added, c: their numbers, me: yours that day}, numbers in one flat list
const cardNums = (c) => [c.at, c.n, c.avg, c.best, c.m, c.k, c.dc, c.miss, c.pct, ...c.cats.flat()];
function numsCard(v) {
  if (!Array.isArray(v) || v.length !== 9 + CATS.length * 2) return null;
  const c = {
    id: 'history0',
    name: 'x',
    at: v[0],
    n: v[1],
    avg: v[2],
    best: v[3],
    m: v[4],
    k: v[5],
    dc: v[6],
    miss: v[7],
    pct: v[8],
    cats: CATS.map((_, i) => [v[9 + i * 2], v[10 + i * 2]]),
  };
  return cardOk(c) ? c : null;
}
const histNow = (c) => {
  const me = myCard();
  return { on: cardToday(), c: cardNums(c), me: me.n > 0 ? cardNums(me) : null };
};
const histSort = (h) => h.sort((a, b) => a.c[0] - b.c[0]).slice(-HIST_MAX);
const frName = (c) => c.alias || c.name;
// reads one stored or restored friend; anything damaged is dropped, never guessed
function normFriend(c) {
  if (!cardOk(c)) return null;
  const o = {
    id: c.id,
    name: cleanName(c.name),
    at: c.at,
    n: c.n,
    avg: c.avg,
    best: c.best,
    m: c.m,
    k: c.k,
    dc: c.dc ?? null,
    miss: c.miss ?? null,
    pct: c.pct ?? null,
    cats: c.cats.map((x) => [x[0], x[1]]),
  };
  const a = typeof c.alias === 'string' ? cleanName(c.alias) : '';
  if (a) o.alias = a;
  if (Number.isFinite(c.aliasAt) && c.aliasAt > 0) o.aliasAt = notLater(c.aliasAt);
  const h = (Array.isArray(c.hist) ? c.hist : [])
    .filter((e) => e && Number.isInteger(e.on) && e.on >= 0 && e.on <= 73000 && numsCard(e.c))
    .map((e) => ({ on: e.on, c: e.c, me: numsCard(e.me) ? e.me : null }));
  if (!h.some((e) => e.c[0] === o.at)) h.push({ on: o.at, c: cardNums(o), me: null });
  o.hist = histSort(h);
  return o;
}
function friendsGet() {
  try {
    const a = JSON.parse(localStorage.getItem(FR_KEY));
    return Array.isArray(a) ? a.map(normFriend).filter(Boolean) : [];
  } catch (_) {
    return [];
  }
}
function friendsSet(a) {
  try {
    localStorage.setItem(FR_KEY, JSON.stringify(a));
    return true;
  } catch (_) {
    return false;
  }
}
function findFriend(t) {
  const m = String(t).match(/#friend=([A-Za-z0-9_.\-]+)/);
  return m ? m[1].replace(/\.+$/, '') : null;
}
function openFriend(code) {
  let c;
  const note = (h) => {
    $('moveTitle').textContent = 'Friend card';
    $('moveTxt').innerHTML = h;
    $('moveGo').classList.add('hidden');
    $('moveNo').textContent = 'OK';
    showModal('moveModal');
  };
  try {
    c = unpackCard(code);
  } catch (e) {
    return note(
      e.message === 'new'
        ? 'This card was made by a newer Trackrill. Close and reopen the app to update it, then open the link again.'
        : e.message === 'cut'
          ? 'Only part of this link arrived, so no card was added. Ask your friend to send it again.'
          : 'This friend link is damaged, so no card was added. Ask your friend to send it again.',
    );
  }
  if (isMe(c.id))
    return note(
      'This is your own card. Send the link to friends, so you show up in their rankings.',
    );
  const all = friendsGet(),
    old = all.find((x) => x.id === c.id);
  if (old && old.at > c.at)
    return note(
      `You already have a newer card from <b>${esc(frName(old))}</b> (${cardDate(old.at)}), so nothing changed.`,
    );
  if (old && old.name === c.name && cardNums(old).join() === cardNums(c).join())
    return note(`You already have this card from <b>${esc(frName(old))}</b>, so nothing changed.`);
  $('moveTitle').textContent = old
    ? `Update ${frName(old)}’s card?`
    : `Add ${c.name} to your friends?`;
  $('moveTxt').innerHTML =
    `<b>${esc(c.name)}</b>: average ${r0(c.avg)}, best dive ${c.best}, ${c.n} dive${c.n === 1 ? '' : 's'}. The card has overall numbers only, no days or answers.${old ? ' The earlier card stays in your history.' : ''}`;
  $('moveGo').classList.remove('hidden');
  $('moveGo').textContent = old ? 'Update' : 'Add friend';
  $('moveNo').textContent = 'Cancel';
  $('moveGo').onclick = () => {
    if (tourStep) endTour();
    if (DEMO) exitDemo(true);
    const now = friendsGet(),
      i = now.findIndex((x) => x.id === c.id);
    const e = histNow(c);
    if (i < 0) now.push({ ...c, hist: [e] });
    else {
      const o = now[i];
      now[i] = {
        ...c,
        ...(o.alias ? { alias: o.alias } : {}),
        ...(o.aliasAt ? { aliasAt: o.aliasAt } : {}),
        hist: histSort([...o.hist.filter((x) => x.c[0] !== c.at), e]),
      };
    }
    const ok = friendsSet(now);
    hideModal('moveModal');
    frTab = 'rank';
    frStat = 'avg';
    showView('friends');
    showToast(
      ok
        ? `${old ? frName(old) : c.name} ${old ? 'updated' : 'added'}.${cardHidden(now.find((x) => x.id === c.id)) ? ' They’re still hidden; see Hidden players.' : ''}`
        : 'Could not save the card in this browser.',
      null,
    );
  };
  showModal('moveModal');
}
function checkFriendLink() {
  const c = location.hash.startsWith('#friend=') ? findFriend(location.hash) : null;
  if (c == null) return;
  try {
    history.replaceState(null, '', location.pathname + location.search);
  } catch (_) {}
  openFriend(c);
}
addEventListener('hashchange', checkFriendLink);

/* hidden players: out of rankings and summaries, now and later, until shown again. Nothing changes on Krillion */
// {id: friend card (if hidden from there), names, at: when, off: shown again}; switched-off ones stay, so joining devices knows the latest choice
const HID_KEY = KEY + '-hidden',
  low = (s) => String(s).trim().toLowerCase(),
  hidId = (x) => x.id || '~' + low(x.names[0]);
const normHid = (a) =>
  (Array.isArray(a) ? a : [])
    .filter(
      (x) =>
        x &&
        Array.isArray(x.names) &&
        (x.id === undefined || FR_ID.test(x.id)) &&
        Number.isFinite(x.at),
    )
    .map((x) => ({
      ...(x.id ? { id: x.id } : {}),
      names: x.names
        .filter((n) => typeof n === 'string')
        .map((n) => n.trim().slice(0, 40))
        .filter(Boolean)
        .slice(0, 3),
      at: notLater(x.at),
      ...(x.off ? { off: true } : {}),
    }))
    .filter((x) => x.names.length)
    .slice(0, 500);
function hidAll() {
  try {
    return normHid(JSON.parse(localStorage.getItem(HID_KEY)));
  } catch (_) {
    return [];
  }
}
const hidOn = () => hidAll().filter((x) => !x.off);
function hidPut(v) {
  try {
    v == null
      ? localStorage.removeItem(HID_KEY)
      : localStorage.setItem(HID_KEY, typeof v === 'string' ? v : JSON.stringify(v));
  } catch (_) {}
}
function joinHid(a, b) {
  const m = new Map();
  for (const x of [...a, ...b]) {
    const y = m.get(hidId(x));
    if (!y || x.at > y.at) m.set(hidId(x), x);
  }
  return [...m.values()];
}
const hide = (names, id) =>
  hidPut(
    joinHid(hidAll(), [{ ...(id ? { id } : {}), names: [...new Set(names)], at: Date.now() }]),
  );
const unhide = (f) =>
  hidPut(hidAll().map((x) => (!x.off && f(x) ? { ...x, off: true, at: Date.now() } : x)));
const nameHidden = (n) => hidOn().some((x) => x.names.some((y) => low(y) === low(n)));
// a card is hidden by itself, or by a leaderboard name that matches; another friend's card with the same name isn't
const cardHidden = (c, H = hidOn()) =>
  H.some((x) =>
    x.id
      ? x.id === c.id
      : x.names.some((n) => low(n) === low(c.name) || (c.alias && low(n) === low(c.alias))),
  );
function renderHidden() {
  const H = hidOn();
  $('frHid').classList.toggle('hidden', !H.length);
  $('frHidN').textContent = `Hidden players (${H.length})`;
  $('frHidL').innerHTML = H.map(
    (x, i) =>
      `<div class="row" style="justify-content:space-between;padding:4px 0"><span style="overflow-wrap:anywhere;min-width:0;flex:1">${esc(x.names[0])}</span><button class="o" data-h="${esc(hidId(x))}" style="padding:4px 10px" aria-label="Show ${esc(x.names[0])} again">Show again</button></div>`,
  ).join('');
}
$('frHidL').onclick = (e) => {
  const b = e.target.closest('[data-h]');
  if (!b) return;
  const x = hidOn().find((y) => hidId(y) === b.dataset.h);
  if (!x) return;
  const edited = fs && $('fsText').value.trim() !== frText().trim();
  unhide((y) => hidId(y) === b.dataset.h);
  renderFriends();
  if (fs && !edited) {
    frPick();
    frFill();
    duRender();
  }
  showToast(
    `${x.names[0]} is shown again.${edited ? ' Make the summary again to include them.' : ''}`,
    null,
  );
};

/* rival of the day: one player from the leaderboard against you, round by round. The result is kept, the answers aren't */
// saved: {day, n: their name, s:[you,them], w:[rounds you won, they won], st:[style points], at}; {day,at,off} marks a deleted one
const DU_KEY = KEY + '-duels',
  DUM_KEY = KEY + '-rival-mode',
  two = (v, hi) =>
    Array.isArray(v) && v.length === 2 && v.every((x) => Number.isInteger(x) && x >= 0 && x <= hi);
const normDu = (a) => {
  const m = new Map();
  for (const x of Array.isArray(a) ? a : []) {
    if (!x || !Number.isInteger(x.day) || x.day < 1 || x.day > 99999 || !Number.isFinite(x.at))
      continue;
    let y = null;
    const at = notLater(x.at);
    if (x.off) y = { day: x.day, at, off: true };
    else if (typeof x.n === 'string' && x.n.trim() && two(x.s, 700))
      y = {
        day: x.day,
        n: x.n.trim().slice(0, 40),
        s: x.s,
        w: two(x.w, 7) ? x.w : null,
        st: two(x.st, ST_MAX) ? x.st : null,
        at,
      };
    if (y && (!m.has(y.day) || y.at > m.get(y.day).at)) m.set(y.day, y);
  }
  return [...m.values()].sort((p, q) => p.day - q.day);
};
function duAll() {
  try {
    return normDu(JSON.parse(localStorage.getItem(DU_KEY)));
  } catch (_) {
    return [];
  }
}
const duOn = () => duAll().filter((x) => !x.off);
function duPut(v) {
  try {
    v == null
      ? localStorage.removeItem(DU_KEY)
      : localStorage.setItem(DU_KEY, typeof v === 'string' ? v : JSON.stringify(v));
    return true;
  } catch (_) {
    return false;
  }
}
const duSet = (day, rec) =>
  duPut([...duAll().filter((x) => x.day !== day), rec || { day, at: Date.now(), off: true }]);
const duSame = (a, b) =>
  !!(
    a &&
    b &&
    !a.off &&
    !b.off &&
    low(a.n) === low(b.n) &&
    a.s.join() === b.s.join() &&
    String(a.w) === String(b.w) &&
    String(a.st) === String(b.st)
  );
// which player is you: the page says so, or your own dive has the same answers, or the name you picked before
function duMeFind(dated) {
  const full = fs.all.filter((p) => p.rounds),
    hit = (p, d) =>
      d.rounds &&
      d.rounds.length === 7 &&
      d.rounds.every((r, i) => r.p === p.rounds[i].p) &&
      d.rounds.filter((r, i) => low(r.a) === low(p.rounds[i].a)).length >= 5;
  let m = null;
  for (const d of [...store.days].reverse()) {
    if (dated && d.day !== fs.day) continue;
    const p = full.find((x) => hit(x, d));
    if (p) {
      m = p;
      fs.day = d.day;
      break;
    }
  }
  const by = (n) => n && fs.all.find((p) => low(p.name) === low(n)),
    me = meGet();
  m = by(fs.you) || m || by(me.lb) || by(me.name) || null;
  fs.duMe = m;
  if (m) meSave({ ...me, lb: m.name });
}
// if you aren't on the leaderboard, your own dive for that day stands in
function duMine() {
  if (fs.duMe) return fs.duMe;
  const d = store.days.find((x) => x.day === fs.day);
  return d
    ? {
        name: 'You',
        score: d.total,
        rounds:
          d.rounds && d.rounds.length === 7 ? d.rounds.map((r) => ({ a: r.a, p: r.p })) : null,
      }
    : null;
}
const duKey = (r) => low(r.a);
// style points: 1 for each round won and each scoring answer nobody else on the leaderboard gave; 1 extra for winning a hard round,
// for winning right after a lost round, and for 7 scoring answers. f.sb has the parts in that order, each [you, them]
const HARD = 40,
  ST_MAX = 22;
function duFacts(A, B, all) {
  const f = { s: [A.score, B.score], w: null, st: null };
  if (!A.rounds || !B.rounds) return f;
  const everyone = [...new Set([A, ...all])].filter((p) => p.rounds),
    own = (p, i) =>
      p.rounds[i].p > 0 &&
      everyone.every((o) => o === p || duKey(o.rounds[i]) !== duKey(p.rounds[i]));
  f.r = A.rounds.map((a, i) => {
    const b = B.rounds[i];
    return {
      a,
      b,
      w: a.p > b.p ? 1 : a.p < b.p ? 2 : 0,
      same: a.p > 0 && b.p > 0 && duKey(a) === duKey(b),
      oa: own(A, i),
      ob: own(B, i),
    };
  });
  f.w = [1, 2].map((k) => f.r.filter((x) => x.w === k).length);
  const both = (fn) => [1, 2].map((k) => f.r.filter((x, i) => fn(x, k, i)).length);
  f.r.forEach((x, i) => {
    x.avg = mean(everyone.map((p) => p.rounds[i].p));
    x.hard = x.avg < HARD;
    x.back = i > 0 && x.w > 0 && f.r[i - 1].w === 3 - x.w;
  });
  f.sb = [
    f.w,
    both((x, k) => (k === 1 ? x.oa : x.ob)),
    both((x, k) => x.w === k && x.hard),
    both((x, k) => x.w === k && x.back),
    [A, B].map((p) => +p.rounds.every((r) => r.p > 0)),
  ];
  f.st = [0, 1].map((k) => f.sb.reduce((a, v) => a + v[k], 0));
  let run = 0,
    last = 0;
  f.turns = 0;
  f.r.forEach((x) => {
    run += x.a.p - x.b.p;
    const s = Math.sign(run);
    if (s && last && s !== last) f.turns++;
    if (s) last = s;
  });
  return f;
}
const DU_MODES = { close: 'Closest score', lively: 'Liveliest match' },
  duMode = () => (lsGet(DUM_KEY) === 'lively' ? 'lively' : 'close');
const duCands = () => fs.players.filter((p) => p !== fs.duMe);
function duPick(mode) {
  const A = duMine(),
    C = duCands();
  if (!A || !C.length) return null;
  const v = C.map((p) => {
    const f = duFacts(A, p, fs.all);
    return {
      p,
      gap: Math.abs(p.score - A.score),
      live: f.w ? Math.min(...f.w) * 10 + f.w[0] + f.w[1] : -1,
    };
  });
  v.sort((x, y) =>
    mode === 'lively' ? y.live - x.live || x.gap - y.gap : x.gap - y.gap || y.live - x.live,
  );
  return v[0].p;
}
// (re)starts for the day on screen: a rival already saved for it stays, otherwise one is picked
function duStart(keep) {
  if (!fs) return;
  const A = duMine(),
    C = duCands(),
    cur = duOn().find((x) => x.day === fs.day);
  if (!(keep && C.includes(fs.duRiv)))
    fs.duRiv =
      (!keep &&
        !fs.duPrev &&
        cur &&
        A &&
        cur.s[0] === A.score &&
        C.find((p) => low(p.name) === low(cur.n))) ||
      (C.includes(fs.duRiv) && fs.duPrev && !keep ? fs.duRiv : duPick(duMode()));
  duSave();
  duRender();
}
function duBack() {
  const p = fs.duPrev;
  if (!p) return;
  fs.duPrev = null;
  duSet(p.day, p.rec);
}
// saves the result for the day; a different result already there is only replaced when you ask
function duSave(force) {
  if (!fs) return;
  const A = duMine(),
    B = fs.duRiv;
  fs.duAsk = null;
  $('duMsg').textContent = '';
  if (fs.duPrev && (fs.duPrev.day !== fs.day || !A || !B)) duBack();
  if (!A || !B || fs.duNo) return;
  const f = duFacts(A, B, fs.all),
    rec = { day: fs.day, n: B.name, s: f.s, w: f.w, st: f.st, at: Date.now() },
    cur = duOn().find((x) => x.day === fs.day);
  if (duSame(cur, rec)) {
    if (!fs.duPrev) fs.duPrev = { day: fs.day, rec: null };
    return;
  }
  if (cur && !fs.duPrev && cur.s[0] !== rec.s[0] && !force) {
    fs.duAsk = cur;
    return;
  }
  if (!fs.duPrev) fs.duPrev = { day: fs.day, rec: cur && cur.s[0] !== rec.s[0] ? cur : null };
  if (!duSet(fs.day, rec)) alertMsg('duMsg', 'Could not save the result in this browser.', true);
}
const duDay = (n) =>
  dateOf(n).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
const duVs = (f) =>
  duOn().filter((x) => low(x.n) === low(f.name) || (f.alias && low(x.n) === low(f.alias)));
const duFriend = (n) =>
    friendsGet().find((c) => low(c.name) === low(n) || (c.alias && low(c.alias) === low(n))),
  duName = (n, c = duFriend(n)) => (c && c.alias) || n;
// the "?" next to style points opens a short explanation right under it
const styleQ = (id) =>
  `<button class="q" data-q="${id}" aria-expanded="false" aria-controls="${id}" aria-label="What are style points?">?</button>`;
const ST_RULES = [
  ['Rounds won', '1 for each round you win against your rival'],
  ['Unique answers ★', '1 for each scoring answer nobody else on the leaderboard gave'],
  ['Hard rounds', '1 extra for winning a round where the leaderboard averages under 40 points'],
  ['Answer back', '1 extra for winning right after a round you lost'],
  ['No misses', '1 extra if all 7 answers scored'],
];
// with a comparison open, the same box also shows where each point came from
const styleBox = (id, f, nm) =>
  `<div class="qbox hidden" id="${id}"><b>Style points</b> are Trackrill’s own score, not Krillion’s. They look at how you got your points, not how many.<table>${f ? `<tr><th></th><th class="n">You</th><th class="n">${nm}</th></tr>` : ''}${ST_RULES.map(([n, d], k) => `<tr><td><b>${n}</b><br><span class="muted">${d}</span></td>${f ? f.sb[k].map((v) => `<td class="n">${v}</td>`).join('') : ''}</tr>`).join('')}${f ? `<tr><td><b>Total</b></td>${f.st.map((v) => `<td class="n"><b>${v}</b></td>`).join('')}</tr>` : ''}</table>They don’t change your Krillion score or who wins the day.</div>`;
$('v-friends').addEventListener('click', (e) => {
  const b = e.target.closest('[data-q]');
  if (!b) return;
  const x = $(b.dataset.q),
    show = x.classList.contains('hidden') || !!x._shut;
  b.setAttribute('aria-expanded', show);
  slideBox(x, show);
});
function slideBox(x, show) {
  const live = !!x._sl,
    h0 = live ? x.getBoundingClientRect().height : 0,
    o0 = live ? +getComputedStyle(x).opacity : 0;
  if (live) x._sl.cancel();
  x._shut = !show;
  x.classList.remove('hidden');
  const end = () => {
    x._sl = null;
    x._shut = false;
    x.style.overflow = '';
    x.classList.toggle('hidden', !show);
  };
  if (REDUCED() || !x.animate) return end();
  const h = x.offsetHeight,
    cs = getComputedStyle(x),
    shut = {
      height: '0px',
      paddingTop: '0px',
      paddingBottom: '0px',
      marginTop: '0px',
      marginBottom: '0px',
      opacity: 0,
    },
    open = {
      height: h + 'px',
      paddingTop: cs.paddingTop,
      paddingBottom: cs.paddingBottom,
      marginTop: cs.marginTop,
      marginBottom: cs.marginBottom,
      opacity: 1,
    },
    from = live ? { ...shut, height: h0 + 'px', opacity: o0 } : show ? shut : open;
  x.style.overflow = 'clip';
  const a = (x._sl = x.animate([from, show ? open : shut], {
    duration: 260,
    easing: 'cubic-bezier(.3,.7,.2,1)',
  }));
  a.onfinish = () => {
    if (x._sl === a) end();
  };
}
function duRender() {
  if (!fs) return;
  const A = duMine(),
    B = fs.duRiv,
    C = duCands();
  $('duTitle').textContent = fs.day === todayNum() ? 'Today’s rival' : 'Rival of the day';
  $('duMe').innerHTML = opts(
    [['', 'Not on it'], ...fs.all.map((p, i) => [i, p.name])],
    fs.duMe ? fs.all.indexOf(fs.duMe) : '',
  );
  $('duRiv').innerHTML = opts(
    C.map((p) => [fs.all.indexOf(p), `${duName(p.name)} (${p.score})`]),
    B ? fs.all.indexOf(B) : '',
  );
  $('duRivL').classList.toggle('hidden', !A || !C.length);
  $('duSeg').classList.toggle('hidden', !A || C.length < 2);
  $('duSeg')
    .querySelectorAll('button')
    .forEach((b) => {
      const on =
        !!B && duPick(b.dataset.m) === B && (b.dataset.m === duMode() || duPick(duMode()) !== B);
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
  if (!A || !B) {
    $('duBody').innerHTML =
      `<p class="muted" style="margin:0">${!A ? 'Pick which player is you, or add your own dive for this day.' : 'There’s nobody else to compare with.'}</p>`;
    $('duSaved').innerHTML = '';
    return;
  }
  const f = duFacts(A, B, fs.all),
    nm = esc(duName(B.name)),
    win = f.s[0] === f.s[1] ? 0 : f.s[0] > f.s[1] ? 1 : 2,
    b = (k, t, w = win) => (w === k ? `<b>${t}</b>` : t),
    out = [];
  if (f.r) {
    const lv = 7 - f.w[0] - f.w[1],
      same = f.r.map((x, i) => (x.same ? `${esc(x.a.a)} (R${i + 1})` : '')).filter(Boolean),
      d = f.r.map((x, i) => ({ i, v: x.a.p - x.b.p })),
      sw = d.reduce((p, x) => (Math.abs(x.v) > Math.abs(p.v) ? x : p)),
      top = Math.max(...f.r.flatMap((x) => [x.a.p, x.b.p])),
      best = f.r
        .flatMap((x, i) => [
          [x.a, 'you', i],
          [x.b, nm, i],
        ])
        .filter((x) => x[0].p === top);
    out.push(`Rounds won: you ${f.w[0]}, ${nm} ${f.w[1]}${lv ? `, ${lv} level` : ''}`);
    out.push(
      `Style points: you ${f.st[0]}, ${nm} ${f.st[1]} ${styleQ('duQ')}${styleBox('duQ', f, nm)}`,
    );
    if (sw.v)
      out.push(`Biggest swing: R${sw.i + 1}, ${Math.abs(sw.v)} points to ${sw.v > 0 ? 'you' : nm}`);
    if (top > 0 && best.length <= 2)
      out.push(
        `Best answer${best.length > 1 ? 's' : ''}: ${best.map((x) => `${esc(x[0].a)} (${x[1]}, R${x[2] + 1}, ${x[0].p})`).join(', ')}`,
      );
    if (f.turns)
      out.push(
        `The lead changed ${f.turns === 1 ? 'once' : f.turns === 2 ? 'twice' : f.turns + ' times'} on the way`,
      );
    if (same.length) out.push(`Same answer: ${andList(same)}`);
  }
  const cell = (x, w, k, o) =>
    `<td>${w === k ? `<b>${esc(x.a)}</b>` : esc(x.a)} <span class="muted" style="white-space:nowrap">${x.p}${o ? ' <span title="Nobody else on the leaderboard gave this answer">★</span>' : ''}</span></td>`;
  $('duBody').innerHTML =
    `<p class="dusc">${b(1, 'You ' + f.s[0])}<span class="muted"> – </span>${b(2, f.s[1] + ' ' + nm)}</p>${f.r ? `<ul style="margin:6px 0 10px;padding-left:20px">${out.map((x) => `<li>${x}</li>`).join('')}</ul><table class="dut"><tr><th></th><th>You</th><th>${nm}</th></tr>${f.r.map((x, i) => `<tr><td class="muted">R${i + 1}${x.hard ? '<br><span class="dutag">hard</span>' : ''}</td>${cell(x.a, x.w, 1, x.oa)}${cell(x.b, x.w, 2, x.ob)}</tr>`).join('')}</table><p class="muted" style="margin:8px 0 0;font-size:calc(13px*var(--fs,1))">★ Nobody else on the leaderboard gave this answer.${f.r.some((x) => x.hard) ? ' “Hard” rounds average under 40 points on the leaderboard.' : ''} Liveliest match is the player you traded the most rounds with.</p>` : '<p class="muted" style="margin:0">There are no answers to compare for this one, only the scores.</p>'}`;
  const cur = duOn().find((x) => x.day === fs.day);
  $('duSaved').innerHTML = fs.duAsk
    ? `You already have a result for ${duDay(fs.day)} (you ${fs.duAsk.s[0]}, ${esc(duName(fs.duAsk.n))} ${fs.duAsk.s[1]}). Check the day above, or <button class="lnk" id="duRep">replace it</button>.`
    : fs.duNo
      ? `This result isn’t saved. <button class="lnk" id="duRep">Save it</button>`
      : cur
        ? `Saved for ${duDay(fs.day)}: scores and rounds won, no answers. <button class="lnk" id="duNo">Don’t save</button>`
        : '';
  const q = (id, fn) => {
    const e = $(id);
    if (e) e.onclick = fn;
  };
  q('duRep', () => {
    fs.duNo = false;
    duSave(true);
    duRender();
  });
  q('duNo', () => {
    fs.duNo = true;
    if (!fs.duPrev) fs.duPrev = { day: fs.day, rec: null };
    duBack();
    duRender();
  });
}
$('duSeg').innerHTML = Object.entries(DU_MODES)
  .map(([k, n]) => `<button data-m="${k}">${n}</button>`)
  .join('');
$('duSeg').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || !fs) return;
  lsSet(DUM_KEY, b.dataset.m);
  fs.duRiv = duPick(b.dataset.m);
  duSave();
  segOn(b);
  morph($('duOut'), duRender);
};
$('duRiv').onchange = () => {
  fs.duRiv = fs.all[+$('duRiv').value];
  duSave();
  morph($('duOut'), duRender);
};
$('duMe').onchange = () => {
  const v = $('duMe').value;
  fs.duMe = v === '' ? null : fs.all[+v];
  if (fs.duMe) meSave({ ...meGet(), lb: fs.duMe.name });
  duBack();
  fs.duRiv = duPick(duMode());
  duSave();
  morph($('duOut'), duRender);
};

// your record against each rival, in name order; every line is a day you picked them
let rivOpen = null;
const duTally = (L) =>
  [1, 2, 0].map(
    (k) => L.filter((x) => (x.s[0] > x.s[1] ? 1 : x.s[0] < x.s[1] ? 2 : 0) === k).length,
  );
const duWords = (L, nm) => {
  const [a, b, c] = duTally(L);
  return `you ${a}, ${nm} ${b}${c ? `, ${c} level` : ''}`;
};
function renderRivals() {
  const by = new Map(),
    H = friendsGet(),
    hid = hidOn();
  duOn().forEach((x) => {
    const c = H.find((c) => low(c.name) === low(x.n) || (c.alias && low(c.alias) === low(x.n)));
    if (nameHidden(x.n) || (c && cardHidden(c, hid))) return;
    const k = c ? c.id : '~' + low(x.n);
    if (!by.has(k)) by.set(k, { k, n: duName(x.n, c), L: [] });
    by.get(k).L.push(x);
  });
  const R = [...by.values()].sort((a, b) => a.n.localeCompare(b.n));
  $('rivSec').classList.toggle('hidden', !R.length);
  $('rivQ').innerHTML = R.some((r) => r.L.some((x) => x.st))
    ? `Open a rival to see rounds won and style points for each day. ${styleQ('rivQb')}${styleBox('rivQb')}`
    : '';
  $('rivList').innerHTML = R.map((r) => {
    const o = r.k === rivOpen;
    return `<button class="frr" data-riv="${esc(r.k)}" aria-expanded="${o}" style="grid-template-columns:minmax(0,1fr) auto"><span class="frn">${esc(r.n)}</span><span class="frv">${duTally(r.L).slice(0, 2).join('–')}</span></button>${
      o
        ? `<div class="rivd"><p style="margin:4px 0">Days won: ${esc(duWords(r.L, r.n))}</p>${[
            ...r.L,
          ]
            .reverse()
            .map(
              (x) =>
                `<div class="row" style="justify-content:space-between;gap:8px;padding:3px 0;flex-wrap:nowrap"><span>${duDay(x.day)}: ${x.s[0] > x.s[1] ? `<b>${x.s[0]}</b>` : x.s[0]}–${x.s[1] > x.s[0] ? `<b>${x.s[1]}</b>` : x.s[1]}${x.w ? ` <span class="muted">· rounds ${x.w.join('–')}${x.st ? ` · style ${x.st.join('–')}` : ''}</span>` : ''}</span><button class="lnk" data-rdel="${x.day}" aria-label="Delete the result of ${duDay(x.day)}">Delete</button></div>`,
            )
            .join('')}</div>`
        : ''
    }`;
  }).join('');
}
$('rivList').onclick = (e) => {
  const d = e.target.closest('[data-rdel]');
  if (d) {
    const was = lsGet(DU_KEY);
    duSet(+d.dataset.rdel, null);
    renderFriends();
    showToast('Result deleted.', 'x');
    undoSnap = {
      fn: () => {
        duPut(was);
        renderFriends();
      },
    };
    return;
  }
  const b = e.target.closest('[data-riv]');
  if (b) {
    rivOpen = rivOpen === b.dataset.riv ? null : b.dataset.riv;
    const k = b.dataset.riv;
    renderRivals();
    [...$('rivList').querySelectorAll('[data-riv]')]
      .find((x) => x.dataset.riv === k)
      .focus({ preventScroll: true });
  }
};

/* rankings */
const FR_STATS = [
  ['avg', 'Average score', (c) => c.avg, (v) => String(r0(v)), FR_MIN],
  ['best', 'Best dive', (c) => c.best, (v) => String(v), 1],
  ['dc', 'Deep-cut rate (85+)', (c) => (c.k ? c.dc : null), (v) => pctTxt(v), FR_MIN],
  ['miss', 'Fewest misses', (c) => (c.k ? c.miss : null), (v) => pctTxt(v), FR_MIN, true],
  ['pct', 'Better than (average)', (c) => c.pct, (v) => r0(v) + '%', FR_MIN],
  ['m', 'Total depth', (c) => c.m * 10, (v) => kmTxt(v), 1],
  ...CATS.map((n, i) => [
    'c' + i,
    n,
    (c) => (c.cats[i][1] >= FR_CAT_MIN ? c.cats[i][0] : null),
    (v) => String(r0(v)),
    FR_MIN,
  ]),
];
function rankOn(key, cards) {
  const [, , get, fmt, min, low] = FR_STATS.find((s) => s[0] === key),
    v = cards.map((c) => ({ c, v: get(c) })),
    shown = (x) => +(low || /dc|pct/.test(key) ? x.v.toFixed(1) : r0(x.v));
  const ok = v
      .filter((x) => x.v != null && x.c.n >= min)
      .sort((a, b) => (shown(b) - shown(a)) * (low ? -1 : 1)),
    wait = v.filter((x) => !ok.includes(x));
  ok.forEach((x) => {
    x.place = 1 + ok.filter((y) => (low ? shown(y) < shown(x) : shown(y) > shown(x))).length;
  });
  return { ok, wait, fmt, min, low };
}
function renderFriends() {
  $('frSeg')
    .querySelectorAll('button')
    .forEach((b) => {
      const on = b.dataset.f === frTab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
  $('fr-rank').classList.toggle('hidden', frTab !== 'rank');
  $('fr-sum').classList.toggle('hidden', frTab !== 'sum');
  renderHidden();
  if (frTab !== 'rank') return;
  renderRivals();
  const hidden = hidOn(),
    me = myCard(),
    F = friendsGet().filter((c) => !cardHidden(c, hidden)),
    has = me.n > 0;
  if (document.activeElement !== $('fcName')) $('fcName').value = me.name;
  $('fcNone').classList.toggle('hidden', has);
  $('fcForm').classList.toggle('hidden', !has);
  $('frBoard').classList.toggle('hidden', !F.length);
  $('frEmpty').classList.toggle('hidden', !!F.length);
  if (!F.length) return;
  const cards = [
      ...(has ? [{ ...me, name: me.name || 'You', me: true }] : []),
      ...F.map((c) => ({ ...c, name: frName(c) })),
    ],
    R = rankOn(frStat, cards);
  $('frStat').value = frStat;
  const vals = R.ok.map((x) => x.v),
    top = Math.max(...vals, 0.001);
  const row = (x, p) =>
    `<button class="frr${x.c.me ? ' me' : ''}" data-fr="${x.c.me ? 'me' : esc(x.c.id)}"><span class="frp">${p}</span><span class="frn">${esc(x.c.name)}${x.c.me && x.c.name !== 'You' ? ' <span class="muted">(you)</span>' : ''}</span><span class="frv">${x.v == null ? '–' : R.fmt(x.v)}</span>${p === '–' ? '' : `<span class="frb"><i style="width:${Math.max(2, (x.v / top) * 100)}%"></i></span>`}</button>`;
  const cat = /^c\d$/.test(frStat);
  $('frList').innerHTML =
    R.ok.map((x) => row(x, x.place)).join('') +
    (R.wait.length
      ? `<p class="muted" style="margin:12px 0 2px">Not ranked here yet (needs ${R.min > 1 ? `${R.min} dives` : 'a dive'}${cat ? ` and ${FR_CAT_MIN} answers in ${esc(CATS[+frStat[1]])}` : frStat === 'pct' ? ' with a “better than” figure' : ''}):</p>` +
        R.wait.map((x) => row(x, '–')).join('')
      : '');
  $('frHint').textContent =
    `${Tap} a friend to compare, see your history or change their name. Cards change only when a friend sends a new link.`;
}
function openFriendCard(id) {
  const f = friendsGet().find((x) => x.id === id);
  if (!f) return;
  frOpen = id;
  const me = myCard(),
    has = me.n > 0;
  const rows = FR_STATS.map(([k, n, get, fmt, min, low]) => {
    const cell = (c) => {
        const v = get(c);
        return v == null ? '–' : fmt(v);
      },
      a = get(me),
      b = get(f),
      win =
        has && a != null && b != null && k !== 'm' && fmt(a) !== fmt(b)
          ? (low ? a < b : a > b)
            ? 1
            : 2
          : 0;
    return b == null && (a == null || !has)
      ? ''
      : `<tr><td>${esc(k === 'miss' ? 'Misses' : n)}</td>${has ? `<td class="n">${win === 1 ? `<b>${cell(me)}</b>` : cell(me)}</td>` : ''}<td class="n">${win === 2 ? `<b>${cell(f)}</b>` : cell(f)}</td></tr>`;
  }).join('');
  const nm = frName(f);
  $('frcTitle').textContent = nm;
  $('frcEdit').classList.add('hidden');
  $('frcMsg').textContent = '';
  $('frcBody').innerHTML =
    `<p class="muted" style="margin:0 0 8px">Card from ${cardDate(f.at)}.${nm !== f.name ? ` The name on it is ${esc(f.name)}.` : ''}</p><table><tr><th></th>${has ? '<th class="n">You</th>' : ''}<th class="n">${esc(nm)}</th></tr><tr><td>Dives</td>${has ? `<td class="n">${me.n}</td>` : ''}<td class="n">${f.n}</td></tr>${rows}</table><p class="muted" style="margin:8px 0 0">Categories show average points per answer, from ${FR_CAT_MIN} answers up.</p>`;
  $('frcStat').value = frStat;
  showModal('frcModal');
  renderPast();
  setTimeout(() => {
    if ($('frcEdit').contains(document.activeElement)) return;
    $('frcClose').focus({ preventScroll: true });
    $('frcModal').scrollTop = 0;
    $('frcModal').querySelector('.modal-box').scrollTop = 0;
  }, 60);
}
// how you and a friend compared each time they sent a card
let frAll = false;
function renderPast() {
  const f = friendsGet().find((x) => x.id === frOpen);
  if (!f) return;
  const k = $('frcStat').value,
    [, label, get, fmt, min, low] = FR_STATS.find((s) => s[0] === k),
    nm = frName(f);
  const val = (v) => {
    const c = v && numsCard(v);
    if (!c || c.n < min) return null;
    return get(c);
  };
  const H = f.hist.map((e) => {
      const a = val(e.me),
        b = val(e.c);
      return {
        on: e.on,
        a,
        b,
        w: a == null || b == null ? null : fmt(a) === fmt(b) ? 0 : (low ? a < b : a > b) ? 1 : 2,
      };
    }),
    R = H.filter((x) => x.w != null),
    out = [];
  const who = (w) => (w === 1 ? 'You were ahead' : w === 2 ? `${nm} was ahead` : 'You were level');
  if (R.length) {
    const z = R.at(-1),
      p = R.filter((x) => x.w),
      turns = p.filter((x, i) => i && x.w !== p[i - 1].w).length;
    out.push(`${who(z.w)} when the latest card came in.`);
    if (R.length > 1)
      out.push(
        turns
          ? `The lead has changed ${turns === 1 ? 'once' : turns === 2 ? 'twice' : turns + ' times'} over ${R.length} cards.`
          : p.length === R.length
            ? `It was the same on all ${R.length} cards.`
            : '',
      );
  } else
    out.push(
      H.some((x) => x.a != null || x.b != null) || !myCard().n
        ? 'There’s nothing to compare here yet.'
        : `Not enough dives or answers for this number yet.`,
    );
  if (f.hist.length === 1) out.push(`Each newer card from ${nm} adds a line here.`);
  const D = duVs(f);
  if (D.length) out.push(`As your rival of the day, days won: ${duWords(D, nm)}.`);
  $('frcSum').textContent = out.filter(Boolean).join(' ');
  const cell = (v, b) => (v == null ? '–' : b ? `<b>${fmt(v)}</b>` : fmt(v)),
    L = [...H].reverse(),
    show = frAll ? L : L.slice(0, 8);
  $('frcHist').innerHTML =
    `<table><tr><th>Added</th><th class="n">You</th><th class="n">${esc(nm)}</th></tr>${show.map((x) => `<tr><td>${cardDate(x.on)}</td><td class="n">${cell(x.a, x.w === 1)}</td><td class="n">${cell(x.b, x.w === 2)}</td></tr>`).join('')}</table>${L.length > show.length ? `<button class="lnk" id="frcMore" style="margin-top:8px">Show all ${L.length}</button>` : ''}`;
  const mb = $('frcMore');
  if (mb)
    mb.onclick = () => {
      frAll = true;
      renderPast();
    };
  const draw = R.length >= 3;
  $('frcChart').classList.toggle('hidden', !draw);
  if (draw) {
    const line = (name, key, col, dash) => ({
      label: name,
      data: H.map((x) => x[key]),
      borderColor: col,
      backgroundColor: col,
      borderWidth: 2,
      pointRadius: 3,
      tension: 0.2,
      spanGaps: true,
      borderDash: dash,
    });
    chart('cRival', {
      type: 'line',
      data: {
        labels: H.map((x) => cardDate(x.on)),
        datasets: [line('You', 'a', css('--acc')), line(nm, 'b', css('--acc2'), [6, 4])],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { labels: { color: css('--sub'), boxWidth: 14 } },
          tooltip: { callbacks: { label: (c) => `${c.dataset.label}: ${fmt(c.parsed.y)}` } },
        },
        scales: {
          x: {
            ticks: { color: css('--sub'), maxTicksLimit: 4, maxRotation: 0 },
            grid: { display: false },
          },
          y: {
            reverse: !!low,
            ticks: { color: css('--sub'), maxTicksLimit: 5, callback: (v) => fmt(v) },
            grid: { color: css('--line') },
          },
        },
      },
    });
  }
}
$('frcStat').innerHTML = opts(FR_STATS.map((s) => [s[0], s[0] === 'miss' ? 'Misses' : s[1]]));
$('frcStat').onchange = () => morph($('frcOut'), renderPast);
// your own name for a friend; it stays when they send a newer card
$('frcRen').onclick = () => {
  const f = friendsGet().find((x) => x.id === frOpen);
  if (!f) return;
  $('frcEdit').classList.remove('hidden');
  $('frcName').value = frName(f);
  $('frcName').placeholder = f.name;
  $('frcName').focus();
  $('frcName').select();
};
function saveAlias() {
  const all = friendsGet(),
    f = all.find((x) => x.id === frOpen);
  if (!f) return;
  const v = cleanName($('frcName').value);
  if (v && v !== f.name) f.alias = v;
  else delete f.alias;
  f.aliasAt = Date.now();
  const ok = friendsSet(all),
    st = $('frcStat').value;
  renderFriends();
  openFriendCard(f.id);
  $('frcStat').value = st;
  renderPast();
  alertMsg(
    'frcMsg',
    ok
      ? f.alias
        ? `Shown as ${f.alias} from now on, also after newer cards.`
        : 'Using the name on their card.'
      : 'Could not save the name in this browser.',
    !ok,
  );
}
$('frcSave').onclick = saveAlias;
$('frcName').onkeydown = (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    saveAlias();
  }
};

/* friends in backups */
const BKF_KEY = KEY + '-backup-friends',
  bkFriends = () => lsGet(BKF_KEY) !== '0';
$('bkFr').checked = bkFriends();
$('bkFr').onchange = () => lsSet(BKF_KEY, $('bkFr').checked ? '1' : '0');
function backupText() {
  const o = { ...store, ...backupExtra() };
  if (bkFriends()) {
    const me = meGet(),
      list = friendsGet(),
      hidden = hidAll(),
      duels = duAll();
    if (list.length || me.name || hidden.length || duels.length)
      o.friends = { v: 1, me, list, hidden, duels };
  }
  return JSON.stringify(o);
}
// the friends part of a backup, checked; null if there is none
function backupFriends(t) {
  try {
    const f = JSON.parse(t).friends;
    if (!f || typeof f !== 'object') return null;
    const m =
      f.me && typeof f.me === 'object' && FR_ID.test(f.me.id || '')
        ? {
            id: f.me.id,
            name: cleanName(f.me.name),
            was: (Array.isArray(f.me.was) ? f.me.was : [])
              .filter((x) => FR_ID.test(x))
              .slice(0, 20),
          }
        : null;
    const seen = new Set(),
      list = (Array.isArray(f.list) ? f.list : [])
        .map(normFriend)
        .filter((c) => c && !seen.has(c.id) && seen.add(c.id));
    const hidden = normHid(f.hidden),
      duels = normDu(f.duels);
    if (m && typeof f.me.lb === 'string') m.lb = f.me.lb.trim().slice(0, 40);
    return (m && m.name) || list.length || hidden.length || duels.length
      ? { me: m, list, hidden, duels }
      : null;
  } catch (_) {
    return null;
  }
}
// the same friend on two devices becomes one: newest card, latest name you gave, every history entry once
function joinFriend(a, b) {
  const nw = b.at > a.at || (b.at === a.at && b.n > a.n) ? b : a,
    al = (b.aliasAt || 0) > (a.aliasAt || 0) ? b : a,
    h = new Map(),
    o = { ...nw };
  for (const e of [...a.hist, ...b.hist]) {
    const x = h.get(e.c[0]);
    if (!x || better(e, x)) h.set(e.c[0], e);
  }
  delete o.alias;
  delete o.aliasAt;
  if (al.alias) o.alias = al.alias;
  if (al.aliasAt) o.aliasAt = al.aliasAt;
  o.hist = histSort([...h.values()]);
  return o;
}
// two entries for one card: the one from when it first came in, with your numbers
function better(e, x) {
  if (e.c[1] !== x.c[1]) return e.c[1] > x.c[1];
  if (!e.me !== !x.me) return !!e.me;
  if (e.on !== x.on) return e.on < x.on;
  return !!e.me && e.me[1] > x.me[1];
}
function addFriends(B) {
  duPut(normDu([...duAll(), ...B.duels]));
  hidPut(joinHid(hidAll(), B.hidden));
  const m = meGet(),
    ids = new Set([m.id, ...m.was]);
  let me = m;
  // your card keeps one identity across devices, so friends don't get you twice
  if (B.me) {
    [B.me.id, ...B.me.was].forEach((x) => ids.add(x));
    const id =
      !m.name || m.id === B.me.id ? B.me.id : !B.me.name ? m.id : [m.id, B.me.id].sort()[0];
    me = {
      id,
      name: m.name || B.me.name,
      lb: m.lb || B.me.lb || '',
      was: [...ids].filter((x) => x !== id).slice(0, 20),
    };
    meSave(me);
  }
  const by = new Map(friendsGet().map((c) => [c.id, c]));
  B.list.forEach((c) => by.set(c.id, by.has(c.id) ? joinFriend(by.get(c.id), c) : c));
  ids.forEach((x) => by.delete(x));
  return friendsSet([...by.values()]);
}
function friendsSnap() {
  const a = lsGet(FR_KEY),
    b = lsGet(ME_KEY),
    h = lsGet(HID_KEY),
    d = lsGet(DU_KEY);
  return () =>
    [
      [DU_KEY, d],
      [FR_KEY, a],
      [ME_KEY, b],
      [HID_KEY, h],
    ].forEach(([k, v]) => {
      try {
        v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v);
      } catch (_) {}
    });
}
const friendsClear = () =>
  [FR_KEY, ME_KEY, HID_KEY, DU_KEY].forEach((k) => {
    try {
      localStorage.removeItem(k);
    } catch (_) {}
  });
// what a backup would do with friends, in words
function friendsNote(B) {
  const have = new Set(friendsGet().map((c) => c.id)),
    L = B.list.filter((c) => !isMe(c.id)),
    same = L.filter((c) => have.has(c.id)).length,
    nw = L.length - same,
    k = L.length;
  const out = [];
  if (k)
    out.push(
      `${k} friend${k === 1 ? '' : 's'} with your history${!same ? '' : !nw ? ' (already here; both histories are joined)' : ` (${nw} new, ${same} already here; histories are joined)`}`,
    );
  if (B.duels.some((x) => !x.off)) out.push('your results against daily rivals');
  if (!out.length)
    out.push(B.me && B.me.name ? 'your friend card name' : 'your list of hidden players');
  return out.join(', and ');
}

$('frStat').innerHTML = `<optgroup label="Overall">${opts(
  FR_STATS.slice(0, 6).map((s) => [s[0], s[1]]),
  'avg',
)}</optgroup><optgroup label="Average points by category">${opts(FR_STATS.slice(6).map((s) => [s[0], s[1]]))}</optgroup>`;
$('frStat').onchange = () => {
  frStat = $('frStat').value;
  morph($('frList'), renderFriends);
};
$('frSeg').onclick = (e) => {
  const b = e.target.closest('button');
  if (b && b.dataset.f !== frTab) {
    frTab = b.dataset.f;
    segOn(b);
    morph($('frBody'), renderFriends);
  }
};
$('frList').onclick = (e) => {
  const b = e.target.closest('[data-fr]');
  if (b && b.dataset.fr !== 'me') openFriendCard(b.dataset.fr);
};
['frcClose', 'frcDone'].forEach((id) => ($(id).onclick = () => hideModal('frcModal')));
$('frcDel').onclick = () => {
  const all = friendsGet(),
    i = all.findIndex((x) => x.id === frOpen);
  if (i < 0) return;
  const [gone] = all.splice(i, 1);
  friendsSet(all);
  hideModal('frcModal');
  renderFriends();
  showToast(`${frName(gone)} removed, and your history with them.`, 'x');
  undoSnap = {
    fn: () => {
      const now = friendsGet();
      if (!now.some((x) => x.id === gone.id)) {
        now.push(gone);
        friendsSet(now);
      }
      renderFriends();
    },
  };
};
$('frcHide').onclick = () => {
  const f = friendsGet().find((x) => x.id === frOpen);
  if (!f) return;
  const was = lsGet(HID_KEY);
  hide([frName(f), f.name], f.id);
  hideModal('frcModal');
  renderFriends();
  showToast(`${frName(f)} is hidden.`, 'x');
  undoSnap = {
    fn: () => {
      hidPut(was);
      renderFriends();
    },
  };
};
$('fcName').oninput = () => {
  meSet($('fcName').value);
};
$('fcName').onblur = () => renderFriends();
function cardLink() {
  const c = myCard();
  if (!c.name) {
    alertMsg('fcMsg', 'Type the name your friends should see first.', true);
    $('fcName').focus();
    return null;
  }
  return packCard(c);
}
$('fcShare').onclick = async () => {
  const u = cardLink();
  if (!u) return;
  try {
    await navigator.share({
      text: `My Trackrill friend card. Open it to add me to your rankings: ${u}`,
    });
  } catch (e) {
    if (!e || e.name !== 'AbortError')
      alertMsg('fcMsg', 'Sharing didn’t work here. Use Copy link instead.', true);
  }
};
$('fcCopy').onclick = () => {
  const u = cardLink();
  if (u) copyText(u, 'fcMsg', 'Link copied. Send it to your friends.');
};
$('frAdd').onclick = () => {
  const v = $('frLink').value,
    c = findFriend(v);
  if (!c) {
    alertMsg(
      'frMsg',
      v.trim()
        ? 'That isn’t a friend link. It has “#friend=” in it.'
        : 'Paste a friend’s link first.',
      true,
    );
    return;
  }
  $('frLink').value = '';
  $('frMsg').textContent = '';
  openFriend(c);
};
$('frLink').onkeydown = (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    $('frAdd').click();
  }
};

/* ---------- 1.9: bigger screens, card order, text size, keyboard, screen readers ---------- */
// dashboard cards: [id, name in Settings, the "next unlock" lines it covers]; this is also the default order
const CARDS = [
  ['gLatest', 'Latest dive'],
  ['gDist', 'Your catch'],
  ['gTrend', 'Daily score'],
  ['gRecap', 'Recap'],
  ['gRec', 'Personal records'],
  ['gBadge', 'Badges'],
  ['gGoals', 'Your goals'],
  ['gDepth', 'Depth journey'],
  ['gRadar', 'Skill web'],
  ['gCat', 'Categories'],
  ['gSw', 'Question types'],
  ['gFun', 'Fun stats'],
  ['gAway', 'Questions that got away'],
  ['gMonth', 'Month vs month'],
  ['gWeek', 'Average by weekday'],
  ['gSub', 'Sub-topics'],
];
const CARD_KEY = KEY + '-cards',
  cardIds = CARDS.map((c) => c[0]);
const cardsLoad = () => {
  let o = [],
    h = [];
  try {
    const s = JSON.parse(localStorage.getItem(CARD_KEY));
    if (s && Array.isArray(s.order)) o = s.order;
    if (s && Array.isArray(s.off)) h = s.off;
  } catch (_) {}
  o = [...new Set(o)].filter((x) => cardIds.includes(x));
  // a card added by a later version goes right after the card that comes before it by default
  if (o.length)
    cardIds.forEach((id, i) => {
      if (!o.includes(id)) {
        const p = i ? o.indexOf(cardIds[i - 1]) : -1;
        o.splice(p + 1, 0, id);
      }
    });
  else o = [...cardIds];
  return { order: o, off: new Set(h.filter((x) => cardIds.includes(x))) };
};
let cardPrefs = cardsLoad();
const cardsDefault = () => !cardPrefs.off.size && cardPrefs.order.every((x, i) => x === cardIds[i]);
function saveCards() {
  try {
    if (cardsDefault()) localStorage.removeItem(CARD_KEY);
    else
      localStorage.setItem(
        CARD_KEY,
        JSON.stringify({ order: cardPrefs.order, off: [...cardPrefs.off] }),
      );
  } catch (_) {}
  applyCards();
}
function applyCards() {
  const box = $('cards');
  if ([...box.children].some((e, i) => e.id !== cardPrefs.order[i]))
    cardPrefs.order.forEach((id) => box.append($(id)));
  cardIds.forEach((id) => $(id).classList.toggle('off', cardPrefs.off.has(id)));
  $('cardsNone').classList.toggle('hidden', cardPrefs.off.size < cardIds.length);
  layoutSoon();
}
// wide screens: each card goes into the column with the most room, in your order; the daily score takes two columns
function layoutCards() {
  const box = $('cards');
  if (!box.clientWidth) return;
  const W = box.clientWidth,
    z = Math.max(1, FS_V[textSize()]),
    n = W >= 1240 * z ? 3 : W >= 700 * z ? 2 : 1,
    G = 16,
    U = 4,
    list = [...box.children].filter((e) => !e.classList.contains('off'));
  if (n === 1) {
    if (box.classList.contains('mas')) {
      box.classList.remove('mas', 'tight');
      list.forEach((e) => {
        e.style.gridColumn = e.style.gridRow = '';
      });
    }
    return;
  }
  box.classList.add('mas');
  box.classList.toggle('tight', W / n < 460 * z);
  box.style.setProperty('--cols', n);
  const w = (e) => (e.id === 'gTrend' ? 2 : 1);
  list.forEach((e) => {
    if (!e.style.gridColumn) e.style.gridColumn = `span ${w(e)}`;
  });
  const hs = list.map((e) => Math.ceil((e.offsetHeight + G) / U)),
    end = Array(n).fill(0);
  list.forEach((e, i) => {
    const k = w(e);
    let at = 0,
      top = Infinity;
    for (let c = 0; c + k <= n; c++) {
      const t = Math.max(...end.slice(c, c + k));
      if (t < top) {
        top = t;
        at = c;
      }
    }
    const col = `${at + 1} / span ${k}`,
      row = `${top + 1} / span ${hs[i]}`;
    if (e.style.gridColumn !== col) e.style.gridColumn = col;
    if (e.style.gridRow !== row) e.style.gridRow = row;
    for (let c = at; c < at + k; c++) end[c] = top + hs[i];
  });
}
let layT = 0;
function layoutSoon() {
  if (layT) return;
  layT = requestAnimationFrame(() => {
    layT = 0;
    layoutCards();
  });
}
if (window.ResizeObserver) {
  const ro = new ResizeObserver(layoutSoon);
  ro.observe($('cards'));
  cardIds.forEach((id) => ro.observe($(id)));
} else addEventListener('resize', layoutSoon);
applyCards();
function renderCardList() {
  const o = cardPrefs.order;
  $('cardList').innerHTML = o
    .map((id, i) => {
      const n = esc(CARDS.find((c) => c[0] === id)[1]);
      return `<li><label><input type="checkbox" data-c="${id}"${cardPrefs.off.has(id) ? '' : ' checked'}> <span>${n}</span></label><button class="o" data-up="${id}" aria-label="Move ${n} up"${i ? '' : ' disabled'}>↑</button><button class="o" data-dn="${id}" aria-label="Move ${n} down"${i < o.length - 1 ? '' : ' disabled'}>↓</button></li>`;
    })
    .join('');
  $('cardReset').disabled = cardsDefault();
}
$('cardList').onchange = (e) => {
  const id = e.target.dataset.c;
  if (!id) return;
  if (e.target.checked) cardPrefs.off.delete(id);
  else cardPrefs.off.add(id);
  saveCards();
  $('cardReset').disabled = cardsDefault();
};
$('cardList').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const up = !!b.dataset.up,
    id = b.dataset.up || b.dataset.dn,
    o = cardPrefs.order,
    i = o.indexOf(id),
    j = i + (up ? -1 : 1);
  if (j < 0 || j >= o.length) return;
  [o[i], o[j]] = [o[j], o[i]];
  saveCards();
  renderCardList();
  const again = $('cardList').querySelector(`[data-${up ? 'up' : 'dn'}="${id}"]`),
    t = again.disabled ? $('cardList').querySelector(`[data-${up ? 'dn' : 'up'}="${id}"]`) : again;
  t.focus({ preventScroll: true });
  $('cardSay').textContent =
    `${CARDS.find((c) => c[0] === id)[1]}: position ${j + 1} of ${o.length}`;
};
$('cardReset').onclick = () => {
  cardPrefs = { order: [...cardIds], off: new Set() };
  saveCards();
  renderCardList();
  $('cardSay').textContent = 'Cards are back to the default.';
};
function arrangeCards() {
  showView('data');
  $('cardSec').scrollIntoView({ block: 'start' });
  const f = $('cardList').querySelector('input');
  if (f) f.focus({ preventScroll: true });
}
['cardsOpen', 'cardsOpen2'].forEach((id) => ($(id).onclick = arrangeCards));
renderCardList();

/* text size, on top of the device's own setting */
const FS_KEY = 'trackrill-text',
  FS_V = { s: 0.9, n: 1, l: 1.2 };
function textSize() {
  const v = lsGet(FS_KEY);
  return FS_V[v] ? v : 'n';
}
function applyText(redraw) {
  const m = textSize();
  document.documentElement.style.setProperty('--fs', FS_V[m]);
  if (window.Chart) Chart.defaults.font.size = 12 * FS_V[m];
  $('textSeg')
    .querySelectorAll('button')
    .forEach((b) => {
      const on = b.dataset.s === m;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
  if (redraw) renderAll();
}
const fsz = (n) => Math.round(n * FS_V[textSize()] * 10) / 10;
$('textSeg').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  lsSet(FS_KEY, b.dataset.s);
  applyText(true);
};
applyText();

/* screen readers: every chart gets its numbers in words */
function chartWords(cfg) {
  const L = (cfg.data.labels || []).map((l) => [].concat(l).join(' ').replace(/\s+/g, ' ')),
    D = cfg.data.datasets.filter((d) => d.data.some((v) => v != null)),
    num = (v) => (typeof v === 'number' ? String(Math.round(v * 10) / 10) : String(v));
  if (cfg.type === 'line')
    return D.map((d) => {
      const p = d.data.map((v, i) => [v, i]).filter((x) => x[0] != null);
      const hi = p.reduce((a, x) => (x[0] > a[0] ? x : a)),
        lo = p.reduce((a, x) => (x[0] < a[0] ? x : a)),
        z = p.at(-1),
        f = p[0];
      return `${d.label || 'Line'}: ${p.length} point${p.length === 1 ? '' : 's'}, from ${num(f[0])} on ${L[f[1]]} to ${num(z[0])} on ${L[z[1]]}; highest ${num(hi[0])} on ${L[hi[1]]}, lowest ${num(lo[0])} on ${L[lo[1]]}`;
    }).join('. ');
  return D.map(
    (d) =>
      (D.length > 1 && d.label ? d.label + ': ' : '') +
      d.data
        .map((v, i) =>
          v == null
            ? null
            : cfg.type === 'radar'
              ? `${L[i].replace(/ (\d+ avg|too few yet)$/, '')} ${num(v)}`
              : `${L[i]}: ${num(v)}`,
        )
        .filter(Boolean)
        .join(', '),
  ).join('. ');
}
function describeChart(id, cfg) {
  const c = $(id),
    box = c.closest('.card'),
    h = c.closest('.chart').previousElementSibling,
    t =
      (h && /^H\d$/.test(h.tagName) ? h : (box && box.querySelector('h2')) || {}).textContent || '';
  c.setAttribute('role', 'img');
  c.setAttribute('aria-label', `${t.trim() || 'Chart'}. ${chartWords(cfg)}.`);
}

/* keyboard: single-key shortcuts on computers, dialogs that keep and give back focus */
const KEYS_KEY = 'trackrill-keys',
  keysOn = () => lsGet(KEYS_KEY) !== '0',
  KEY_VIEW = { d: 'dash', a: 'add', h: 'hist', e: 'explore', f: 'friends', s: 'data' };
const openModals = () =>
  [...document.querySelectorAll('.modal')].filter(
    (m) => !m.classList.contains('hidden') && !m.classList.contains('closing'),
  );
$('keysOn').checked = keysOn();
$('keysOn').onchange = () => lsSet(KEYS_KEY, $('keysOn').checked ? '1' : '0');
if (TOUCH && !matchMedia('(any-pointer: fine)').matches) $('keysSec').classList.add('hidden');
document.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') {
    const m = openModals().at(-1);
    if (!m) return;
    const f = [
      ...m.querySelectorAll('button,a[href],input,select,textarea,summary,[tabindex="0"]'),
    ].filter((x) => !x.disabled && x.offsetParent !== null);
    if (!f.length) return;
    const i = f.indexOf(document.activeElement);
    if (i < 0 || (e.shiftKey ? i === 0 : i === f.length - 1)) {
      e.preventDefault();
      f[e.shiftKey ? f.length - 1 : 0].focus();
    }
    return;
  }
  if (
    !keysOn() ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    e.defaultPrevented ||
    e.isComposing ||
    (e.repeat && !/^Arrow/.test(e.key))
  )
    return;
  const t = e.target;
  if (
    (t && t.closest && t.closest('input:not([type=checkbox]),textarea,select,[contenteditable]')) ||
    openModals().length
  )
    return;
  if (curView() === 'day' && !e.shiftKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
    const s = t.closest && t.closest('.tscroll');
    if (s && s.scrollWidth > s.clientWidth + 4) return;
    e.preventDefault();
    $(e.key === 'ArrowLeft' ? 'dayPrev' : 'dayNext').click();
    return;
  }
  if (e.key === '/') {
    e.preventDefault();
    document.querySelector('#nav button[data-v=hist]').click();
    setHistMode('list');
    $('search').focus();
    return;
  }
  if (e.key === '?') {
    e.preventDefault();
    showView('data');
    $('keysSec').scrollIntoView({ block: 'start' });
    return;
  }
  const v = !e.shiftKey && KEY_VIEW[e.key.toLowerCase()];
  if (v) {
    e.preventDefault();
    document.querySelector(`#nav button[data-v=${v}]`).click();
    if (v === 'add') $('paste').focus();
  }
});
const modalFrom = new Map();
new MutationObserver((ms) =>
  ms.forEach(({ target: m }) => {
    if (!m.classList.contains('modal')) return;
    const open = !m.classList.contains('hidden');
    if (open === modalFrom.has(m)) return;
    if (open) {
      const a = document.activeElement;
      modalFrom.set(m, m.contains(a) ? null : a);
      setTimeout(() => {
        if (!m.classList.contains('hidden') && !m.contains(document.activeElement)) {
          const b =
            m.querySelector('[aria-label="Close"]') ||
            [...m.querySelectorAll('button')].find((x) => x.offsetParent !== null);
          if (b) b.focus({ preventScroll: true });
        }
      }, 40);
    } else {
      const a = modalFrom.get(m);
      modalFrom.delete(m);
      if (
        a &&
        a.isConnected &&
        a !== document.body &&
        a.offsetParent !== null &&
        !openModals().length &&
        (document.activeElement === document.body || m.contains(document.activeElement))
      )
        a.focus({ preventScroll: true });
    }
  }),
).observe(document.querySelector('main'), {
  attributes: true,
  attributeFilter: ['class'],
  subtree: true,
});
// after a screen change, keyboard and screen reader users carry on from the new screen, not from the top of the page
// (on the next frame, so the page isn't laid out twice)
function focusView(v) {
  requestAnimationFrame(() => {
    const a = document.activeElement;
    if (curView() !== v || (a && a !== document.body && a.offsetParent !== null)) return;
    const s = $('v-' + v);
    s.tabIndex = -1;
    s.focus({ preventScroll: true });
  });
}

/* ---------- dates on dive numbers: hover on computers, press and hold on phones ---------- */
// dayDate(n): "Tuesday, 15 Dec 2026" for dive #n; every "#n" shown in the app gets it
function dayDate(n) {
  const d = dateOf(n),
    o = { timeZone: 'UTC' };
  return `${d.toLocaleDateString('en-GB', { ...o, weekday: 'long' })}, ${d.toLocaleDateString('en-GB', { ...o, day: 'numeric', month: 'short', year: 'numeric' })}`;
}
const DN_F = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
// a date in a sentence; hover or press and hold shows the dive number(s)
const dtTxt = (n) => {
  const d = dateOf(n),
    y = d.getUTCFullYear();
  return DN_F.format(d) + (y === new Date().getFullYear() ? '' : ' ' + y);
};
function dtRange(a, b) {
  if (a === b) return dtTxt(a);
  const A = dateOf(a),
    B = dateOf(b),
    cy = new Date().getFullYear(),
    ya = A.getUTCFullYear(),
    yb = B.getUTCFullYear();
  if (ya !== yb) return dtTxt(a) + '–' + dtTxt(b);
  const ys = yb === cy ? '' : ' ' + yb;
  return A.getUTCMonth() === B.getUTCMonth()
    ? A.getUTCDate() + '–' + DN_F.format(B) + ys
    : DN_F.format(A) + '–' + DN_F.format(B) + ys;
}
const dtN = (x) => (typeof x === 'number' ? x : +String(x).replace('#', ''));
const sDate = (x) => {
  const n = dtN(x);
  return `<span class="dn dt" data-dn="${n}">${dtTxt(n)}</span>`;
};
const sRange = (a, b) =>
  `<span class="dn dt" data-dn="${a}" data-dn2="${b}">${dtRange(a, b)}</span>`;
const sDates = (a) => a.map(sDate).join(', ');
const DN_RE = /(\b(?:[Dd]ay|[Dd]ive|[Tt]o|[Uu]p to) )?#(\d{2,5})\b/g,
  DN_SKIP =
    'script,style,textarea,input,select,option,svg,canvas,.dn,#dnTip,#paste,#restoreText,table.pv,.ed';
function tagDays(root) {
  if (!root || root.nodeType !== 1 || (root.closest && root.closest(DN_SKIP))) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.nodeValue.includes('#') && !n.parentElement.closest(DN_SKIP) ? 1 : 2),
    }),
    list = [];
  while (w.nextNode()) list.push(w.currentNode);
  list.forEach((n) => {
    const s = n.nodeValue;
    DN_RE.lastIndex = 0;
    if (!DN_RE.test(s)) return;
    DN_RE.lastIndex = 0;
    const f = document.createDocumentFragment();
    let i = 0,
      m;
    while ((m = DN_RE.exec(s))) {
      const day = +m[2];
      if (day < 1) continue;
      f.append(s.slice(i, m.index));
      const sp = document.createElement('span');
      sp.className = 'dn';
      sp.dataset.dn = day;
      if (
        !dateNext(
          s.slice(m.index + m[0].length) || (n.parentElement.nextSibling || {}).textContent || '',
        )
      )
        sp.dataset.d = dnShort(day);
      sp.textContent = m[0];
      f.append(sp);
      i = m.index + m[0].length;
    }
    f.append(s.slice(i));
    n.replaceWith(f);
  });
}
// "4 Dec" for a dive number, shown after it on the dashboard (see the .dn styles); skipped where the text already goes on with a date
const dnShort = (n) => {
  const d = dateOf(n),
    y = d.getUTCFullYear();
  return DN_F.format(d) + (y === new Date().getFullYear() ? '' : ' ' + y);
};
function dateNext(s) {
  return /^\s*(?:·|\()\s*(?:[A-Z][a-z]+,? )?\d{1,2} [A-Z][a-z]{2}/.test(s);
}
const dnQ = new Set();
new MutationObserver((ms) => {
  ms.forEach((m) => {
    if (m.type === 'characterData') {
      if (m.target.parentElement) dnQ.add(m.target.parentElement);
    } else m.addedNodes.forEach((n) => dnQ.add(n.nodeType === 3 ? n.parentElement : n));
  });
  const q = [...dnQ];
  dnQ.clear();
  q.forEach((e) => {
    if (e && e.isConnected)
      try {
        tagDays(e);
      } catch (_) {}
  });
}).observe(document.body, { childList: true, subtree: true, characterData: true });
tagDays(document.body);
const dnTip = $('dnTip');
let dnFor = null,
  dnHold = 0,
  dnSwallow = false,
  dnX = 0,
  dnY = 0;
function dnShow(el) {
  const n = +el.dataset.dn;
  if (!(n > 0)) return;
  const n2 = +el.dataset.dn2;
  dnTip.textContent = n2
    ? `Dives #${n}–#${n2} · ${dtRange(n, n2)}${dateOf(n2).getUTCFullYear() === new Date().getFullYear() ? ' ' + dateOf(n2).getUTCFullYear() : ''}`
    : el.classList.contains('dt')
      ? `Dive #${n} · ${dayDate(n)}`
      : dayDate(n);
  dnTip.classList.remove('hidden');
  dnFor = el;
  const r = el.getBoundingClientRect(),
    tw = dnTip.offsetWidth,
    th = dnTip.offsetHeight;
  let x = r.left + r.width / 2 - tw / 2;
  x = Math.max(8, Math.min(innerWidth - tw - 8, x));
  let y = r.top - th - 8;
  if (y < 8) y = r.bottom + 8;
  dnTip.style.left = x + 'px';
  dnTip.style.top = y + 'px';
}
function dnHide() {
  dnTip.classList.add('hidden');
  dnFor = null;
}
// the dive number under the pointer (events on a button's text can arrive at the button itself)
const dnAt = (e) => {
  const t = e.target && e.target.closest && e.target.closest('.dn');
  if (t) return t;
  if (e.clientX == null) return null;
  const L = document.elementsFromPoint(e.clientX, e.clientY),
    m = L[0] && L[0].closest('.modal'),
    h = L.find((x) => x.classList && x.classList.contains('dn'));
  return h && (!m || m.contains(h)) ? h : null;
};
// computers: hover
document.addEventListener('mouseover', (e) => {
  if (e.pointerType === 'touch') return;
  const el = dnAt(e);
  if (el && !TOUCH) dnShow(el);
});
document.addEventListener('mouseout', (e) => {
  const el = e.target.closest && e.target.closest('.dn');
  if (el && dnFor === el && !TOUCH && !(e.relatedTarget && el.contains(e.relatedTarget))) dnHide();
});
// phones: press and hold (the tap that follows is ignored, so it doesn't open the dive); a plain tap on a number that isn't a link also shows it
document.addEventListener(
  'pointerdown',
  (e) => {
    if (e.pointerType === 'mouse') return;
    const el = dnAt(e);
    if (dnFor && dnFor !== el) dnHide();
    if (!el) return;
    dnX = e.clientX;
    dnY = e.clientY;
    clearTimeout(dnHold);
    dnHold = setTimeout(() => {
      dnShow(el);
      dnSwallow = true;
      if (navigator.vibrate)
        try {
          navigator.vibrate(10);
        } catch (_) {}
    }, 450);
  },
  true,
);
['pointerup', 'pointercancel', 'pointermove'].forEach((k) =>
  document.addEventListener(
    k,
    (e) => {
      if (k === 'pointermove' && Math.abs(e.clientX - dnX) + Math.abs(e.clientY - dnY) < 10) return;
      clearTimeout(dnHold);
    },
    true,
  ),
);
document.addEventListener(
  'click',
  (e) => {
    if (dnSwallow) {
      dnSwallow = false;
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    const el = dnAt(e);
    if (el && TOUCH && !el.closest('button,a,summary,[data-day],.c.has,label')) {
      e.preventDefault();
      dnFor === el ? dnHide() : dnShow(el);
    }
  },
  true,
);
document.addEventListener('contextmenu', (e) => {
  if (dnAt(e) && TOUCH) e.preventDefault();
});
addEventListener(
  'scroll',
  () => {
    if (dnFor) dnHide();
  },
  { passive: true },
);

function whatsNew() {
  const seen = lsGet(SEEN_KEY);
  lsSet(SEEN_KEY, APP_VERSION);
  if (seen === APP_VERSION || !HAD_DATA) return;
  // everything newer than the version last opened here; an unknown or missing one shows this version only
  const at = CHANGELOG.findIndex((x) => x[0] === seen),
    L = CHANGELOG.slice(0, at > 0 ? at : 1),
    MAX = 6,
    ul = (e) =>
      `<ul class="tight">${e[2]
        .split(/;\s*/)
        .map((t) => `<li>${esc(t.charAt(0).toUpperCase() + t.slice(1))}</li>`)
        .join('')}</ul>`;
  $('wnTitle').textContent = `What’s new in Trackrill ${APP_VERSION}`;
  $('wnList').innerHTML =
    ul(L[0]) +
    (L.length > 1
      ? `<p class="muted" style="margin:0 0 2px">You also skipped ${L.length === 2 ? 'a version' : `${L.length - 1} versions`}. <span class="tw">${Tap}</span> one to see what it added.</p><div class="cl">${L.slice(
          1,
          MAX,
        )
          .map((e) => `<details><summary><b>${e[0]}</b></summary>${ul(e)}</details>`)
          .join(
            '',
          )}</div>${L.length > MAX ? '<p class="muted" style="margin:8px 0 0">Older versions are listed in Settings.</p>' : ''}`
      : '');
  showModal('wnModal');
  $('wnList').scrollTop = 0;
}
$('wnOk').onclick = () => hideModal('wnModal');
$('wnClose').onclick = () => hideModal('wnModal');

// move links (data after the #): no longer made since 1.5.3, but links sent earlier still open
const b64u = (u) => {
  let s = '';
  for (let i = 0; i < u.length; i += 0x8000)
    s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const unb64u = (t) => {
  const s = atob(t.replace(/-/g, '+').replace(/_/g, '/')),
    u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return u;
};
// compact move format: one line per day ("@" + day step, total if it differs from the rounds, %, note),
// one line per round (points, flags and category packed in one number, question, answer, picks); then deflate + base64url
const MV_P = [0, 10, 30, 60, 85, 100];
const mvEsc = (t) =>
  String(t).replace(/\\/g, '\\\\').replace(/\t/g, '\\t').replace(/\n/g, '\\n').replace(/\r/g, '');
const mvUn = (t) =>
  String(t).replace(/\\(.)/g, (m, c) => (c === 't' ? '\t' : c === 'n' ? '\n' : c));
function mvText(days) {
  let prev = 0;
  const out = ['T1'];
  for (const d of [...days].sort((x, y) => x.day - y.day)) {
    const sum = d.rounds.reduce((x, r) => x + r.p, 0);
    out.push(
      '@' +
        (d.day - prev).toString(36) +
        ',' +
        (d.rounds.length === 7 && sum === d.total ? '' : d.total) +
        ',' +
        (d.pct ?? '') +
        (d.note ? ',' + mvEsc(d.note) : ''),
    );
    prev = d.day;
    for (const r of d.rounds) {
      const c =
        MV_P.indexOf(r.p) +
        6 * ((r.un ? 1 : 0) | (r.pl ? 2 : 0) | (r.chk ? 4 : 0)) +
        48 * Math.max(0, CATS.indexOf(r.cat));
      out.push(
        c.toString(36) +
          '\t' +
          mvEsc(r.q) +
          '\t' +
          mvEsc(r.a) +
          (r.picks != null ? '\t' + r.picks.toString(36) : ''),
      );
    }
  }
  return out.join('\n');
}
function mvParse(t) {
  const L = t.split('\n');
  if (L[0] !== 'T1') throw new Error('bad');
  const days = [];
  let cur = null,
    prev = 0;
  for (const l of L.slice(1)) {
    if (l[0] === '@') {
      const [dd, tot, pct, ...note] = l.slice(1).split(',');
      prev += parseInt(dd, 36);
      cur = {
        day: prev,
        total: tot === '' ? null : +tot,
        pct: pct === '' ? null : +pct,
        rounds: [],
      };
      const n = note.join(',');
      if (n) cur.note = mvUn(n);
      days.push(cur);
    } else if (cur && l) {
      const [c, q, a, pk] = l.split('\t'),
        k = parseInt(c, 36),
        f = Math.floor(k / 6) % 8;
      cur.rounds.push({
        q: mvUn(q ?? ''),
        a: mvUn(a ?? ''),
        p: MV_P[k % 6] ?? 0,
        picks: pk ? parseInt(pk, 36) : null,
        un: !!(f & 1),
        pl: !!(f & 2),
        ...(f & 4 ? { chk: true } : {}),
        cat: CATS[Math.floor(k / 48)] || 'Everyday & general',
      });
    }
  }
  days.forEach((d) => {
    if (d.total == null) d.total = d.rounds.reduce((x, r) => x + r.p, 0);
  });
  return days;
}
// unpacking stops at max bytes, so a small link can't fill the memory
const zip = async (u, dir, max = Infinity) => {
  const r = new Blob([u])
      .stream()
      .pipeThrough(
        dir ? new CompressionStream('deflate-raw') : new DecompressionStream('deflate-raw'),
      )
      .getReader(),
    parts = [];
  let n = 0;
  for (;;) {
    const { done, value } = await r.read();
    if (done) break;
    n += value.length;
    if (n > max) {
      r.cancel().catch(() => {});
      throw new Error('bad');
    }
    parts.push(value);
  }
  const out = new Uint8Array(n);
  let i = 0;
  for (const p of parts) {
    out.set(p, i);
    i += p.length;
  }
  return out;
};
async function packMove(days) {
  let u = new TextEncoder().encode(mvText(days)),
    tag = 't';
  if (window.CompressionStream) {
    try {
      u = await zip(u, true);
      tag = 'c';
    } catch (_) {}
  }
  const body = b64u(u);
  return (
    location.origin +
    location.pathname +
    '#move=' +
    (tag === 'c' ? 'd' + body.length.toString(36) + '.' : tag) +
    body
  );
}
async function unpackMove(h) {
  if (h[0] === 'd') {
    const i = h.indexOf('.'),
      want = parseInt(h.slice(1, i), 36),
      got = h.length - i - 1;
    if (i < 0 || !(want > 0)) throw new Error('bad');
    if (got < want) {
      const e = new Error('cut');
      e.pct = Math.max(1, Math.floor((got / want) * 100));
      throw e;
    }
    h = 'c' + h.slice(i + 1, i + 1 + want);
  }
  const tag = h[0],
    u = unb64u(h.slice(1));
  let days;
  if (tag === 'c' || tag === 'z') {
    if (!window.DecompressionStream) throw new Error('old');
    const txt = new TextDecoder().decode(await zip(u, false, FILE_MAX));
    days = tag === 'c' ? mvParse(txt) : JSON.parse(txt).days;
  } else if (tag === 't') days = mvParse(new TextDecoder().decode(u));
  else if (tag === 'j') days = JSON.parse(new TextDecoder().decode(u)).days;
  else throw new Error('bad');
  if (!Array.isArray(days)) throw new Error('bad');
  const ok = migrate({ v: DATA_V, days: days.map(normDay).filter(Boolean) }).days;
  if (!ok.length) throw new Error('bad');
  return ok;
}
// answers links: one dive (no note) and optionally the badge it earned, deflated, after "#see="; opening one never changes this device's log
async function packSee(d, o) {
  const day = { ...d };
  delete day.note;
  const head = o ? ['B', o.n, o.c || '', o.l || 0, o.txt || ''].map(mvEsc).join('\t') : '';
  if (!window.CompressionStream) return null;
  const body = b64u(
    await zip(new TextEncoder().encode('S1\n' + head + '\n' + mvText([day])), true),
  );
  return location.origin + location.pathname + '#see=' + body.length.toString(36) + '.' + body;
}
async function unpackSee(h) {
  const i = h.indexOf('.'),
    want = parseInt(h.slice(0, i), 36),
    got = h.length - i - 1;
  if (i < 0 || !(want > 0)) throw new Error('bad');
  if (got < want) {
    const e = new Error('cut');
    e.pct = Math.max(1, Math.floor((got / want) * 100));
    throw e;
  }
  if (!window.DecompressionStream) throw new Error('old');
  const txt = new TextDecoder().decode(await zip(unb64u(h.slice(i + 1, i + 1 + want)), false, 2e5)),
    L = txt.split('\n');
  if (L[0] !== 'S1') throw new Error('bad');
  const d = migrate({
    v: DATA_V,
    days: mvParse(L.slice(2).join('\n')).map(normDay).filter(Boolean),
  }).days[0];
  if (!full(d)) throw new Error('bad');
  let o = null;
  if (L[1]) {
    const [k, n, c, l] = L[1].split('\t').map(mvUn);
    if (k === 'B') o = seeBadge(n, c, +l, d.day);
  }
  return { d, o };
}
function seeBadge(n, c, l, day) {
  if (!c) {
    const s = SECRETS.find((x) => x.n === n);
    return s ? { n, c: null, l: 0, txt: s.d, day } : null;
  }
  const b = BADGES.find((x) => x.n === n);
  return b && CRE[l - 1] === c ? { n, c, l, txt: b.f(b.L[l - 1]), day } : null;
}
let seeSt = null;
async function checkSeeLink() {
  const h = location.hash;
  if (!h.startsWith('#see=')) return;
  let r;
  try {
    r = await unpackSee(h.slice(5));
  } catch (e) {
    $('seeTitle').textContent = 'This link didn’t open';
    $('seeCanvas').style.display = 'none';
    $('seeBtns').classList.add('hidden');
    $('seeList').classList.add('hidden');
    $('seeNote').textContent =
      e.message === 'cut'
        ? `Only ${e.pct}% of the link arrived. Ask for the answers image instead.`
        : e.message === 'old'
          ? 'This browser is too old to open answers links.'
          : 'The link is damaged. Ask for the answers image instead.';
    showModal('seeModal');
    return;
  }
  const { d, o } = r;
  seeSt = { d, o, side: 0 };
  $('seeTitle').textContent = o ? `Badge: ${o.n}` : `Day #${d.day}: ${d.total}`;
  $('seeBtns').classList.remove('hidden');
  seeSide(0);
  showModal('seeModal');
}
function seeSide(s) {
  const { d, o } = seeSt;
  seeSt.side = s;
  const c = $('seeCanvas');
  if (s) c.style.display = 'none';
  else {
    o ? drawBadgeShare(o, c) : drawShare(d, c);
    c.style.display = '';
  }
  $('seeFlip').textContent = s ? 'Hide answers' : 'Show answers';
  $('seeNote').textContent = s
    ? `Day #${d.day}, ${dayDate(d.day)}. Nothing from this link is saved in your Trackrill.`
    : `Spoiler-free so far. ${Tap} Show answers to see the questions, answers and points of day #${d.day}. Nothing from this link is saved in your Trackrill.`;
  const L = $('seeList');
  L.classList.toggle('hidden', !s);
  L.innerHTML = s
    ? d.rounds
        .map(
          (r) =>
            `<li><span class="pt${r.p === 0 ? ' z' : ''}" style="background:${TC[r.p]}">${r.p}</span><span><div class="q">${esc(r.q)}</div><div class="a">${esc(r.a || '—')}</div></span></li>`,
        )
        .join('')
    : '';
}
$('seeFlip').onclick = () => {
  if (seeSt) seeSide(seeSt.side ? 0 : 1);
};
const seeClose = () => {
  hideModal('seeModal');
  seeSt = null;
  try {
    history.replaceState(null, '', location.pathname + location.search);
  } catch (_) {}
};
$('seeClose').onclick = seeClose;
async function checkMoveLink() {
  const h = location.hash;
  if (!h.startsWith('#move=')) return;
  try {
    history.replaceState(null, '', location.pathname + location.search);
  } catch (_) {}
  await openMove(h.slice(6));
}
async function openMove(code) {
  let ok;
  try {
    ok = await unpackMove(code);
  } catch (e) {
    $('moveTitle').textContent = 'Nothing added';
    $('moveTxt').innerHTML =
      e.message === 'old'
        ? 'This browser is too old to open move links. On the first device, use <b>Download backup file</b> and then <b>Import backup</b> here.'
        : e.message === 'cut'
          ? `Only ${e.pct}% of the link arrived, so nothing was added. The chat app shortened it when it was opened. Send a backup file instead: on the other device, go to <b>Settings</b> and choose <b>Send backup</b>${IS_ANDROID ? '' : ' or <b>Download backup file</b>'}.`
          : 'This link is damaged, so nothing was added. Send a backup file instead: on the other device, go to <b>Settings</b> and choose <b>Send backup</b> or <b>Download backup file</b>.';
    $('moveGo').classList.add('hidden');
    $('moveNo').textContent = 'OK';
    showModal('moveModal');
    return;
  }
  askImport(ok, 'link');
}
$('moveNo').onclick = () => hideModal('moveModal');
if (IS_SITE) $('moveSec').classList.remove('hidden');
// "Move your dives here" guide, matched to this device
function moveGuide() {
  const ff = /Firefox|FxiOS/i.test(UA),
    samsung = /SamsungBrowser/i.test(UA),
    inst = STANDALONE();
  const shareIn = IS_SITE && IS_ANDROID && !ff;
  let h = `<p class="muted" style="margin:4px 0 0">Each device keeps its own dives. Bring them over once with a backup file; it takes about a minute.</p>
  <h3>1. On your old phone or computer</h3><ol><li>Open Trackrill and go to <b>Settings</b>.</li><li>Choose <b>Send backup</b> and send it to yourself, for example with WhatsApp, Quick Share or Gmail.</li></ol>
  <p class="muted" style="margin:0">No <b>Send backup</b> there (a computer)? Use <b>Download backup file</b> and send the saved file the same way.</p>`;
  if (shareIn)
    h += `<h3>2. On this phone: the quickest way</h3><ol>${inst ? '<li>Trackrill is installed here ✓</li>' : `<li><b>Install Trackrill first</b>, so it shows up in the share list. <button class="lnk" id="mgInst">How to install</button></li>`}
    <li>Open the chat or email with the backup. Press and hold the file, tap <b>Share</b>, then <b>Trackrill</b>.</li><li>Trackrill opens and shows what’s in the backup. Tap <b>Add them</b>. Done.</li></ol>
    <p class="muted" style="margin:0">Trackrill isn’t in the share list? Use the way below.</p><h3>Or, on any device</h3>`;
  else h += `<h3>2. On this ${IS_IOS || IS_ANDROID ? 'phone' : 'device'}</h3>`;
  h += `<ol><li>${Tap} the backup file in the chat or email so it downloads${IS_IOS ? ' (on iPhone, tap <b>Share</b>, then <b>Save to Files</b>)' : ''}.</li><li>${Tap} <b>Import backup</b> below and pick it. It’s usually in <b>Downloads</b>, named “krillion-backup” and a date.${IS_ANDROID ? ` If your phone asks where to pick from, choose <b>Files</b> (“Pliki”${samsung ? ' on Samsung' : ''} in Polish), not Camera.` : ''}</li><li>Check what’s in it and ${tap} <b>Add them</b>. Done.</li></ol>
  <p class="muted" style="margin:10px 0 0">Nothing on this device is deleted: dives from the backup are added, a day that’s on both is taken from the backup, and you choose if the two copies clash, and you can undo right after.</p>`;
  $('mgBody').innerHTML = h;
  const ib = $('mgInst');
  if (ib)
    ib.onclick = () => {
      hideModal('mgModal');
      if (!showInstallTip())
        alertMsg('dataMsg', 'Use your browser’s menu to install Trackrill.', false);
    };
  showModal('mgModal');
  setTimeout(() => {
    $('mgClose').focus({ preventScroll: true });
    document.querySelector('#mgModal .modal-box').scrollTop = 0;
  }, 60);
}
$('mgOpen').onclick = () => $('fileImport').click();
$('mgDone').onclick = () => hideModal('mgModal');
$('mgClose').onclick = () => hideModal('mgModal');
$('moveHelpWelcome').onclick = moveGuide;
$('moveHelpData').onclick = moveGuide;
/* ---------- 1.6.3: folded cards on phones, changes from another window ---------- */
const FOLD_OPEN = ['gLatest', 'gDist', 'gTrend', 'gRecap'];
// {card id: 1 open / 0 folded} for the cards you've changed; the first four start open
function openGet() {
  try {
    const o = JSON.parse(localStorage.getItem(LOOK.open));
    return o && typeof o === 'object' ? o : {};
  } catch (_) {
    return {};
  }
}
let cardOpen = openGet();
const foldCards = () => [...document.querySelectorAll('#dashBody .card[id]')],
  isPhone = () => matchMedia('(max-width:700px)').matches;
const isOpen = (id) => (id in cardOpen ? !!cardOpen[id] : FOLD_OPEN.includes(id));
function applyFold() {
  foldCards().forEach((c) => {
    const on = isOpen(c.id),
      b = c.querySelector('.fbtn');
    c.classList.toggle('fold', !on);
    if (b) b.setAttribute('aria-expanded', on);
  });
}
function setFold(c, on) {
  const go = !REDUCED() && !!c.animate && isPhone();
  if (c._fa) c._fa();
  const h0 = c.offsetHeight;
  cardOpen[c.id] = on ? 1 : 0;
  if (!DEMO) lsSet(LOOK.open, JSON.stringify(cardOpen));
  applyFold();
  if (on) {
    c.querySelectorAll('canvas').forEach((x) => {
      if (charts[x.id]) charts[x.id].resize();
    });
    tableHints();
  }
  if (!go) return;
  // folding: the content stays while the card closes over it, and is put away at the end
  const h1 = c.offsetHeight;
  if (!on) c.classList.remove('fold');
  const o = { duration: 260, easing: 'cubic-bezier(.3,.7,.2,1)' },
    inner = [...c.children].filter((x) => !x.classList.contains('fhead')),
    A = [
      c.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], o),
      ...inner.map((x) =>
        x.animate(on ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], {
          duration: 200,
          easing: 'ease-out',
          fill: 'both',
        }),
      ),
    ];
  c.style.overflow = 'clip';
  c._shut = !on;
  c._fa = () => {
    c._fa = null;
    c._shut = false;
    A.forEach((a) => a.cancel());
    c.style.overflow = '';
    c.classList.toggle('fold', !isOpen(c.id));
  };
  A[0].onfinish = () => {
    if (c._fa) c._fa();
  };
}
foldCards().forEach((c) => {
  let h = c.firstElementChild;
  if (h.tagName === 'H2') {
    const w = document.createElement('div');
    h.before(w);
    w.append(h);
    h = w;
  }
  h.classList.add('fhead');
  const b = document.createElement('button'),
    name = h.querySelector('h2');
  b.className = 'fbtn';
  b.type = 'button';
  if (!name.id) name.id = c.id + 'H';
  b.setAttribute('aria-labelledby', name.id);
  b.innerHTML =
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6l5 5 5-5"/></svg>';
  h.append(b);
  // a folded card opens from anywhere on it; an open one folds from its title or arrow
  c.addEventListener('click', (e) => {
    if (!isPhone()) return;
    const folded = c.classList.contains('fold') || !!c._shut;
    if (folded || e.target.closest('.fbtn') || e.target.closest('.fhead h2') || e.target === h)
      setFold(c, folded);
  });
});
applyFold();
$('resetGoals').classList.toggle('hidden', seed().length > 0);
// don't redraw over a form that's being filled in; it reads the newest dives when it's saved
const midEdit = () => ['eSave', 'noteSave', 'gOk'].some((id) => $(id) && $(id).offsetParent);
function pullChanges(force) {
  const ch = syncStore();
  if ((ch || force) && !DEMO && !midEdit()) {
    renderAll();
    if (ch) prefillQuick();
  }
}
addEventListener('storage', (e) => {
  if (e.key === KEY || e.key === GOAL_KEY) pullChanges(true);
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) pullChanges();
});
addEventListener('pageshow', (e) => {
  if (e.persisted) pullChanges();
});
const HAD_DATA = store.days.length > 0,
  MOVE_LINK = location.hash.indexOf('#move=') === 0,
  SEE_LINK = location.hash.indexOf('#see=') === 0,
  FRIEND_LINK = location.hash.indexOf('#friend=') === 0;
const launch = handleLaunch();
if (!window.Chart) {
  document
    .querySelector('main')
    .insertAdjacentHTML(
      'afterbegin',
      '<p class="err">Charts could not load. Reload the page to try again.</p>',
    );
}
renderAll();
if (launch) launch();
instTipBtn();
checkMoveLink();
checkSeeLink();
checkFriendLink();
if (!launch && !MOVE_LINK && !SEE_LINK && !FRIEND_LINK) whatsNew();
