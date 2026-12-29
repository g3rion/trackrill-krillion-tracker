// Made-up dives and friends for the README screenshots.
// Every nickname, question, answer and score here is invented. Never put real dives or real players in this file.
'use strict';

// category: [skill 0-1, questions]; each question is followed by its answers for 10, 30, 60, 85 and 100 points
const POOL = {
  'Geography': [0.74, [
    'Name a country that touches the Baltic Sea|Sweden|Poland|Estonia|Latvia|Lithuania',
    'Name a city built on canals|Venice|Amsterdam|Bruges|Giethoorn|Aveiro',
    'Name a desert|Sahara|Gobi|Atacama|Namib|Taklamakan',
    'Name a lake you could sail on|Lake Geneva|Lake Garda|Lake Ohrid|Lake Titicaca|Lake Inari',
    'Name a country with a star on its flag|Vietnam|Chile|Somalia|Suriname|Nauru',
    'Name a place with an active volcano|Iceland|Sicily|Vanuatu|Réunion|Tristan da Cunha',
    'Name a peninsula|Italy|Crimea|Jutland|Kola|Gaspé',
    'Name a city that hosted a world fair|Paris|Seville|Osaka|Hanover|Knoxville',
    'Name a landlocked country|Switzerland|Austria|Bolivia|Lesotho|Eswatini',
    'Name a strait or a channel|English Channel|Gibraltar|Bosphorus|Skagerrak|Menai',
    'Name a mountain range|Alps|Andes|Carpathians|Drakensberg|Sudetes']],
  'Brands & tech': [0.6, [
    'Name a brand you would find in a garage|Bosch|Michelin|Makita|Karcher|Stihl',
    'Name a programming language|Python|Java|Haskell|Elixir|COBOL',
    'Name a brand of headphones|Sony|Bose|Sennheiser|Koss|Grado',
    'Name a file extension|.pdf|.png|.flac|.webp|.ics',
    'Name a brand with an animal in its logo|Puma|Lacoste|Penguin Books|Dove|Slazenger',
    'Name a brand of watch|Rolex|Casio|Tissot|Nomos|Zodiac',
    'Name a website for learning something|YouTube|Wikipedia|Khan Academy|Codecademy|OpenLearn',
    'Name a brand of outdoor clothing|The North Face|Patagonia|Fjällräven|Haglöfs|Norrøna',
    'Name a game console|PlayStation|Xbox|Dreamcast|Atari Lynx|Vectrex',
    'Name a brand of pen or pencil|Bic|Parker|Lamy|Staedtler|Blackwing']],
  'Entertainment': [0.5, [
    'Name a film set on a ship|Titanic|Jaws|Life of Pi|The Lighthouse|Das Boot',
    'Name a fictional detective|Sherlock Holmes|Hercule Poirot|Columbo|Miss Marple|Lord Peter Wimsey',
    'Name a musical|Cats|Hamilton|Chicago|Hadestown|Once',
    'Name an instrument with strings|Guitar|Violin|Lute|Balalaika|Hurdy-gurdy',
    'Name a film with a robot in it|The Terminator|WALL-E|Ex Machina|Short Circuit|Silent Running',
    'Name a fictional place you would visit|Hogwarts|Narnia|Rivendell|Moominvalley|Earthsea',
    'Name a puzzle game|Tetris|Candy Crush|Portal|Baba Is You|The Witness',
    'Name a song with a colour in its title|Yellow|Purple Rain|Blue Monday|Paint It Black|Green Onions',
    'Name an author of ghost stories|Stephen King|Edgar Allan Poe|M. R. James|Shirley Jackson|Sheridan Le Fanu',
    'Name a silent film|The Kid|Metropolis|Nosferatu|Sunrise|Wings']],
  'Sports': [0.2, [
    'Name a sport where you wear goggles|Swimming|Skiing|Motocross|Lacrosse|Skeleton',
    'Name a sport with a net|Tennis|Volleyball|Badminton|Sepak takraw|Padel',
    'Name a famous running race|London Marathon|Boston Marathon|Comrades|Western States|Barkley',
    'Name a sport you do on a board|Surfing|Snowboarding|Kitesurfing|Wakeboarding|Sandboarding',
    'Name an event in athletics|Long jump|Javelin|Steeplechase|Hammer throw|Race walk',
    'Name a sport that uses a horse|Polo|Show jumping|Dressage|Vaulting|Horseball',
    'Name a sport played in pairs|Doubles tennis|Figure skating|Beach volleyball|Pelota|Tandem cycling',
    'Name a martial art|Karate|Judo|Capoeira|Hapkido|Savate']],
  'Food & drink': [0.36, [
    'Name a soup|Tomato|Minestrone|Goulash|Borscht|Avgolemono',
    'Name a spice in your cupboard|Pepper|Cinnamon|Cumin|Cardamom|Sumac',
    'Name something you put on toast|Butter|Jam|Marmite|Labneh|Fig spread',
    'Name a pastry|Croissant|Éclair|Strudel|Kouign-amann|Sfogliatella',
    'Name a dumpling from anywhere|Gyoza|Pierogi|Momo|Manti|Kopytka',
    'Name a bean|Kidney|Black|Fava|Adzuki|Borlotti',
    'Name a dish served cold|Salad|Sushi|Gazpacho|Vitello tonnato|Aspic',
    'Name a street snack|Hot dog|Pretzel|Arancini|Zapiekanka|Takoyaki',
    'Name a leafy green|Spinach|Lettuce|Chard|Mizuna|Purslane']],
  'Nature & science': [0.82, [
    'Name an animal that glows|Firefly|Jellyfish|Anglerfish|Krill|Railroad worm',
    'Name a type of cloud|Cumulus|Cirrus|Stratus|Lenticular|Mammatus',
    'Name a mushroom|Champignon|Porcini|Chanterelle|Lion’s mane|Parasol',
    'Name a unit named after a person|Watt|Volt|Pascal|Henry|Siemens',
    'Name a constellation|Orion|Ursa Major|Cassiopeia|Lyra|Corvus',
    'Name an animal that builds something|Beaver|Bee|Weaver bird|Termite|Bowerbird',
    'Name a gemstone|Diamond|Ruby|Opal|Tourmaline|Spinel',
    'Name a sea creature with a shell|Crab|Turtle|Nautilus|Chiton|Limpet',
    'Name a gas|Oxygen|Helium|Argon|Xenon|Phosphine',
    'Name an owl or a bird of prey|Eagle|Barn owl|Kestrel|Osprey|Merlin']],
  'People & society': [0.55, [
    'Name an explorer|Columbus|Magellan|Amundsen|Nansen|Bellingshausen',
    'Name a job done at night|Nurse|Baker|Lighthouse keeper|Astronomer|Night porter',
    'Name a mythical sea creature|Mermaid|Kraken|Leviathan|Selkie|Hippocampus',
    'Name an inventor|Edison|Tesla|Nobel|Hedy Lamarr|Biró',
    'Name something people collect|Stamps|Coins|Vinyl records|Matchboxes|Beer mats',
    'Name a dance from a folk tradition|Flamenco|Polka|Mazurka|Hopak|Halling',
    'Name a job that has almost disappeared|Milkman|Blacksmith|Switchboard operator|Cooper|Knocker-up',
    'Name a family member in one word|Mother|Uncle|Niece|Godmother|Stepbrother']],
  'Everyday & general': [0.44, [
    'Name something you lose around the house|Keys|Socks|Remote|Hair ties|Tape measure',
    'Name something with buttons|Shirt|Remote|Calculator|Accordion|Lift',
    'Name a type of knot|Bow|Reef|Bowline|Sheepshank|Carrick bend',
    'Name something in a toolbox|Hammer|Screwdriver|Spirit level|Allen key|Awl',
    'Name something you do while waiting|Scroll|Read|Hum|Count tiles|Fold receipts',
    'Name a type of hat|Cap|Beanie|Fedora|Trilby|Tam o’ shanter',
    'Name something with a handle|Cup|Door|Suitcase|Watering can|Sickle',
    'Name a kind of paper|Newspaper|Toilet|Tracing|Blotting|Vellum',
    'Name something you would pack for camping|Tent|Torch|Stove|Tarp|Tent pegs']],
};
// plausible wrong answers, for the rounds that miss
const WRONG = ['Pancake', 'Blue', 'Umbrella', 'Gravity', 'Tuesday', 'Lamp'];
const TIERS = [10, 30, 60, 85, 100];

const ME = 'coral_comet';
// nickname: how good they are, and the share of days they play
const FRIENDS = {lantern_lou: [0.5, 1], tidepool_tess: [0.44, 0.9], captain_kelp: [0.38, 0.8], pebble_pete: [0.3, 0.95], moss_otter: [0.25, 0.7]};

// the same numbers on every run, so new screenshots differ only where the app does
function random(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const sum = a => a.reduce((x, y) => x + y, 0);

// `last` is the number of the newest dive, `count` how many there are
function makeDives(last, count) {
  const rnd = random(845), decks = {}, seen = {}, out = [];
  const points = (skill, bonus) => { const r = rnd(); if (r < 0.05) return 0; const x = r * 0.62 + skill * 0.55 + bonus; return x > 0.99 ? 100 : x > 0.86 ? 85 : x > 0.6 ? 60 : x > 0.42 ? 30 : 10; };
  const draw = cat => { if (!decks[cat]?.length) decks[cat] = POOL[cat][1].map(q => [rnd(), q]).sort((a, b) => a[0] - b[0]).map(x => x[1]); return decks[cat].pop(); };
  for (let i = 0; i < count; i++) {
    const cats = Object.keys(POOL).map(c => [rnd(), c]).sort((a, b) => a[0] - b[0]).slice(0, 7).map(x => x[1]);
    const day = (rnd() - 0.5) * 0.16 + i / count * 0.08;
    const rounds = cats.map(cat => {
      const [q, ...a] = draw(cat).split('|');
      let p = points(POOL[cat][0], day);
      if (p && seen[q + p]) p = TIERS[(TIERS.indexOf(p) + 1) % 4]; // a question that comes back gets another answer
      seen[q + p] = 1;
      const picks = p ? Math.round({10: 5200, 30: 1900, 60: 420, 85: 80, 100: 6}[p] * (0.7 + rnd() * 0.6)) : null;
      return {q, a: p ? a[TIERS.indexOf(p)] : WRONG[Math.floor(rnd() * WRONG.length)], p, picks, un: false, cat, pl: a[TIERS.indexOf(p)] === 'Kopytka' || a[TIERS.indexOf(p)] === 'Zapiekanka'};
    });
    const total = sum(rounds.map(r => r.p));
    out.push({day: last - count + 1 + i, total, pct: Math.max(4, Math.min(98, Math.round((total - 90) / 4.1 + rnd() * 6))), rounds});
  }
  return out;
}

// the text of krillion.io's friends leaderboard, for the given dives; `dateOf` turns a dive number into 2026-12-28
function makeLeaderboards(dives, dateOf) {
  const rnd = random(77), answers = {};
  Object.values(POOL).forEach(([, qs]) => qs.forEach(x => { const [q, ...a] = x.split('|'); answers[q] = a; }));
  return dives.map(d => {
    const players = [{name: ME, rounds: d.rounds}];
    for (const [name, [skill, often]] of Object.entries(FRIENDS)) {
      if (rnd() > often) continue;
      players.push({name, rounds: d.rounds.map(({q}) => { const r = rnd(), x = r * 0.62 + skill * 0.5 + 0.04; const p = r < 0.06 ? 0 : x > 0.9 ? 100 : x > 0.76 ? 85 : x > 0.52 ? 60 : x > 0.34 ? 30 : 10; return {q, p, a: p ? answers[q][TIERS.indexOf(p)] : WRONG[Math.floor(rnd() * WRONG.length)]}; })});
    }
    players.forEach(x => { x.total = sum(x.rounds.map(r => r.p)); });
    players.sort((a, b) => b.total - a.total);
    return ['BETTER WITH COMPANY', 'Friends', 'Today’s friends leaderboard', `${dateOf(d.day)} · Resets at midnight ET`,
      ...players.map((x, i) => `#${i + 1}\n@${x.name}\n${x.name === ME ? 'you\n' : ''}${x.total}\n` + x.rounds.map((r, j) => `Round${j + 1}\n${r.q}\n${r.a}\n${r.p}points`).join('\n')),
      `Your friends · ${Object.keys(FRIENDS).length}`].join('\n');
  }).join('\n');
}

// the text of a krillion.io results page
const makeResults = d => `KRILLION\nDive #${d.day} complete\n${d.total}\n-${(d.total * 10).toLocaleString('en')}m\nbetter than ${d.pct}% of today's players\nthe catch\ntap a round for every answer\n`
  + d.rounds.map((r, i) => `\n${i + 1}\n\n${r.q}\n\n${r.a}${r.picks == null ? '' : `\n\n${r.picks} other players chose this`}\n\n${r.p}\n+\n`).join('') + 'logbook\n';

module.exports = {ME, POOL, makeDives, makeLeaderboards, makeResults};
