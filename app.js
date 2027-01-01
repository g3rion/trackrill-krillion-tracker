const KEY='krillion-tracker-blank-v1';
const CATS=["Geography","Brands & tech","Entertainment","Sports","Food & drink","Nature & science","People & society","Everyday & general"];
const BASE_DAY=90, BASE_DATE=Date.UTC(2026,9,13);
const RULES=JSON.parse(document.getElementById('rules').textContent).map(([c,r])=>[c,new RegExp(r,'i')]);
// which sub-topics a question belongs to, remembered per question so long histories render quickly
const subMemo=new Map();
function subsOf(q){let v=subMemo.get(q);if(!v){v=SUBS.map(([,re])=>re.test(q));subMemo.set(q,v)}return v}
const LETTER=/letter|starts? with|starting with|ends? (?:in|with)|ending in|syllable|containing "|wordle|spell|in its name|one-word/i;
const SUBS=[["Movies & TV",/movie|film|\btv\b|show\b|series|netflix|imdb|comedy|horror|rom-com|sci-fi|anime|cartoon|acted|directed/i],
 ["Video games",/video game|\bgames?\b|pok[eé]mon|minecraft|fortnite|nintendo|smash bros|valorant|playable|\bwii\b/i],
 ["Music",/song|album|artist|rapper|music|spotify|boy band|instrument/i],
 ["Books & characters",/\bbooks?\b|author|novel|character|villain|superhero|protagonist|fictional/i],
 ["Countries",/countr/i],["Cities & places",/\bcity|cities|\btowns?\b|island|landmark|river|mountain|national park|capital/i],
 ["Languages",/language|thank you/i],
 ["Animals",/animal|\bbirds?\b|\bfish\b|insect|arachnid|mammal|reptile|dinosaur|whale|penguin|\bdogs?\b|\bcat\b/i],
 ["Human body & health",/\bbody\b|human|\bhead\b|bone|skin|blood|bodily|injury|medical|surgery/i],
 ["People (athletes, celebs, leaders)",/player|athlete|teammate|\bmvp\b|someone|billionaire|actor|director|author|person|campaigned/i],
 ["Brands & companies",/brand|\bchains?\b|compan(y|ies)|retailer|supermarket|\bbank\b/i],
 ["Apps & tech",/\bapps?\b|website|\bphone\b|device|setting|tiktok|program/i],
 ["Food & drink",/food|fruit|vegetable|\bdish|drink|coffee|\btea\b|dessert|sauce|bread|pasta|chocolate|ice cream|cookie|biscuit/i],
 ["Sports & fitness",/sport|\bteams?\b|league|\bgym\b|exercise|cardio|stadium|yoga|gymnastics/i]];
const TIER={0:'Miss',10:'Plankton',30:'Schooler',60:'Rare',85:'Deep cut',100:'One in a krillion'};
const TC={0:'#7b8494',10:'#8fa6bd',30:'#27c3e6',60:'#ef4f5a',85:'#9877ff',100:'#f4bf26'};
const BEAR=[{lo:0,hi:150,n:'Plankton',t:10,txt:'Plenty of ocean left down there.'},{lo:151,hi:250,n:'Schooler',t:30,txt:'Swimming with the school.'},{lo:251,hi:350,n:'Rare',t:60,txt:'Below the thermocline. Nice.'},{lo:351,hi:449,n:'Deep cut',t:85,txt:'Seriously deep dive.'},{lo:450,hi:700,n:'One in a krillion',t:100,txt:'Trench dweller. Absurd.'}];
const bearing=s=>BEAR.find(b=>s>=b.lo&&s<=b.hi)||BEAR[0];
const tierDot=t=>`<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${TC[t]};margin-right:5px;vertical-align:0"></span>`;
const PL_CHARS=/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const r0=x=>Math.round(x);
const dateOf=n=>new Date(BASE_DATE+(n-BASE_DAY)*864e5);
const fmtDate=n=>dateOf(n).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const EVERYDAY=/\bsomething|\ba type of\b|\bjobs?\b|holiday|tradition|\btool|\bwords?\b|\bperson\b|\bsomeone|household|\bhome\b|container|\bwear|machine|vehicle|airline|airport|school|universit|college|government|parliament|relig|christian|islam|judaism|buddhis|\bgods?\b|mytholog|astrolog|military|soldier|empire|dynasty|colou?r|receipt|glue|\btape\b|medicine|\bpets?\b|\bhair|\bbed\b|\bdress|balloon|\bfeel|advertis|\bbill\b|offence|offense|\bpowder|\bstation|billionaire|agency|\bmajor\b|instagram|first names?|\bway to\b|\bweapons?\b|\bcar\b|driving|banknote|laundry|lens|suction|\bscoop|needle|\bmatch\b|\bgrip\b|legal|wordle|krillion|ending in/i;
const ruleCat=q=>{for(const [c,r] of RULES) if(r.test(q)) return c; return null};
const STOPW=new Set(['name','something','type','types','that','with','from','have','your','like','count','only','word','words','what','which','they','their','this','there','than','more','most','other','also','over','under','into','used','uses','does','dont','don’t','doesn','isn','aren','named','name’s','called','known','thing','things','someone','anything','each','every','least','some']);
const qWords=q=>[...new Set((q.toLowerCase().match(/\p{L}{4,}/gu)||[]).filter(w=>!STOPW.has(w)))];
// learns from saved days: same question -> same category; words from questions whose category you changed; answers you tagged Polish
function learnIdx(){const q=new Map(),a=new Map(),w=Object.create(null),all=Object.create(null);
  for(const d of sorted())for(const r of d.rounds||[]){if(r.chk)continue;q.set(r.q.trim().toLowerCase(),r.cat);
    if(!r.un&&r.a)a.set(r.a.trim().toLowerCase(),!!r.pl);
    const ws=qWords(r.q);ws.forEach(x=>{(all[x]=all[x]||{})[r.cat]=(all[x][r.cat]||0)+1});
    const rc=ruleCat(r.q)||'Everyday & general';if(rc!==r.cat)ws.forEach(x=>{(w[x]=w[x]||{})[r.cat]=1})}
  // a learned word only counts if most saved questions containing it share that category
  for(const x in w)for(const c in w[x]){const tot=Object.values(all[x]).reduce((s,n)=>s+n,0);if(all[x][c]/tot<0.6)delete w[x][c]}
  return {q,a,w}}
const guessCatInfo=(q,L)=>{
  if(L){const k=q.trim().toLowerCase();if(L.q.has(k))return {cat:L.q.get(k),sure:true};
    const sc={};qWords(q).forEach(x=>{const m=L.w[x];if(m)for(const c in m)sc[c]=(sc[c]||0)+1});
    const s=Object.entries(sc).filter(([c])=>CATS.includes(c)).sort((a,b)=>b[1]-a[1]);
    if(s.length&&s[0][1]>=2&&(s.length<2||s[0][1]>s[1][1]))return {cat:s[0][0],sure:true};
    const rc=ruleCat(q);if(rc)return {cat:rc,sure:true};
    if(s.length&&(s.length<2||s[0][1]>s[1][1]))return {cat:s[0][0],sure:false};}
  const rc=ruleCat(q);if(rc)return {cat:rc,sure:true};
  return {cat:"Everyday & general",sure:EVERYDAY.test(q)}};
const PL_WORD=/\bpol(and|ish|ska|ski|skie|sk[ai])\b/i, PL_MAYBE=/(sz|cz|rz|dz|wicz)|(ski|cki|ska|cka|owo|ice)\b/i, NOT_PL=/czech|czar/i;
// migrate older saved data: v1 had no "People & society"
const DATA_V=2;
function migrate(d){if((+d.v||1)<2){const P=RULES.find(x=>x[0]==='People & society');if(P)d.days.forEach(x=>(x.rounds||[]).forEach(r=>{if(r.cat==='Everyday & general'&&P[1].test(r.q))r.cat='People & society'}))}d.v=DATA_V;return d}
const guessCat=q=>guessCatInfo(q).cat;
const TOUCH=(()=>{try{return matchMedia('(pointer: coarse)').matches}catch(_){return false}})(),tap=TOUCH?'tap':'click',Tap=TOUCH?'Tap':'Click';
const APP_VERSION='1.8.8';
const CHANGELOG=[
['1.8.8','2 Jan 2027',[
 ['New','Sea background',['A living sea|behind every page, and '+tap+'ing the animals makes them react','Your score sets the depth:|coral reef, kelp forest, shipwreck, deep sea or trench. You start at the surface until today’s dive is saved','Your answers swim along|as creatures in the colours of their tiers. '+Tap+' one to see the answer and its points','Day, night and seasons|change the light and the animals, with extras for Halloween, Christmas and New Year','Look around the sea,|the button at the end of each page, hides the page so you can explore']],
 ['New','Settings',['Sea background:|moving, still or off','Detail|adjusts to how smoothly the app runs, or you pick low, medium or high']]]],
['1.8.7','29 Dec 2026',[
 ['New','Friends',['History|has a list and a calendar, and the calendar shows your score and place for each day']],
 ['Changed','Friends',['The paste box|stays after a paste, smaller, so you can paste another day right away. “Done, close the box” puts it away','Your own dive|is saved straight away when it’s in a paste in Friends, and Undo takes back both']],
 ['Changed','Everywhere',['Settings|has an ✕, and pressing Settings again closes it. Both take you back to where you were','Opening and closing|move the same way: days, cards, forms, chart options, calendars and deleted rows','Icons|on the list and calendar switches, the theme, the answers view and the chart options']],
 ['Fixed','Friends',['A paste that can’t be read|no longer takes the summary on screen away','“Paste another day”|no longer shows under a box that’s already open','A leaderboard without its date|is no longer mixed into another day from the same paste','Quoted text|with > in front of each line can be read','Paste messages|say when line breaks are missing, when it’s a backup, and which day something is about']],
 ['Fixed','Everywhere',['Messages at the bottom|use the full width on phones','Restoring a backup|says how many leaderboards were added','Badge and import windows|have an ✕, and Escape closes every window','The page you’re on|no longer comes in again when you press it in the menu']]]],
['1.8.6','23 Dec 2026',[
 ['Changed','Day summary',['The paste box|shrinks away after a paste instead of vanishing, and the summary slides in below it','The calendar|highlights the days with a saved leaderboard, and only those can be picked','The page|stays where it is if the summary is already in view']]]],
['1.8.5','23 Dec 2026',[
 ['New','Friends',['Compare answers:|pick “By question” in Day summary to see what everyone answered to each question, best first','Answers are saved|with every leaderboard you paste. For days pasted earlier, paste them again to add the answers','Compare answers from History|and Rankings too, with one tap on a day']],
 ['Fixed','Day summary',['The calendar|shows the leaderboard saved for the day you pick. Before, it moved the leaderboard on screen to that day']],
 ['Changed','Day summary',['Arrows|next to the calendar go to the previous and next saved day','The latest saved day|is shown as soon as you open it','A paste without a date|asks which day it’s from']]]],
['1.8.4','23 Dec 2026',[
 ['New','Friends',['Your Krillion name:|Trackrill asks for it once, so it always knows which player is you. You can change it at the bottom of Friends']],
 ['Fixed','Friends',['You can’t end up under Hidden players|anymore. If you were there, you’re back once Trackrill knows your name','Unticking yourself|under Players only leaves you out of that one summary','You’re no longer picked|as your own rival']],
 ['Changed','My stats',['Personal records:|gold, silver and bronze dots show the places, and ties say so. Before, a blue background marked every first place, so ties made it look random']],
 ['Changed','Day summary',['The summary|shows right after you paste: places, answers with points, and remarks','Copy as text|is an option below it, and you can still edit the text first','The paste box|closes once the day is saved, with links to Rankings, the rival and History','Paste another leaderboard|opens the box again']]]],
['1.8.3','23 Dec 2026',[
 ['New','Menu',['Sidebar|on wide screens, with an icon for each page; the button at the top shrinks it to icons only','Parts of a page|open under it in the sidebar, like Stat builder under Explore','Five tabs on phones,|with Settings as an icon at the top','My stats|is the new name for Dashboard','New logo,|also as the app icon','Add day|stands out as a button, first in the sidebar and in the middle on phones']],
 ['Changed','Questions in Explore',['Questions that got away|have their own list, by category or month, with what you typed lined up','Each category|is split by tier, best answers first, or by month','Order|also sorts the categories, by your average','Filters|are folded on phones','Long questions|are cut after two lines, and open when you '+tap+' them']]]],
['1.8.2','23 Dec 2026',[
 ['Changed','Dashboard',['Latest dive|comes first, with your main figures in one row under it','Strengths and weaknesses:|one card for the skill web, categories, question types and sub-topics','Goals|show up once you set one','Last 14 or 30 dives|next to the ones before, in place of first half and second half','Fun stats|skip facts that say nothing']],
 ['Changed','Moved to Explore',['Month vs month|is under Compare periods','Questions that got away|are at the top of Questions','Averages by weekday|are under Compare periods, and only show when the difference is more than chance']],
 ['Changed','Friends',['Day summary:|the text and Copy come first, with the rival, players and remarks folded below','Shared answers|are marked when you compare with a rival','Friend cards|are behind a link under Rankings; the ones you have still work','Style points|are gone']],
 ['Changed','Notices',['Badge pop-ups|only for secrets and level 4 and up; the rest share one line','Backup reminder|comes after 7 dives that aren’t in a backup','What’s new|opens only for big versions']],
 ['Fixed','',['Adding only a score starts on today’s dive','The calendar starts on Monday, like the weekly stats','History keeps “better than” on one line on phones','Question types use the full width on phones','Your own results cut up in a paste are read from the leaderboard when it’s in the same paste']]]],
['1.8.1','23 Dec 2026',[
 ['New','Friends',['Rankings from pasted leaderboards:|every player’s score is kept, and your friends don’t need Trackrill','Your record against each player:|days won, rounds won and averages on the days you both played','History:|every leaderboard you pasted, day by day','One friend’s result:|under History, for comparing an older dive with one person']],
 ['Changed','Pasting',['One paste box|reads your results, the friends leaderboard, or both at once','The leaderboard alone|is enough: your own dive is saved from it too','Pasting a day again|adds anyone who played later and keeps the rival you picked','Cut-off copies|are pointed out, with what’s missing and how to fix it']],
 ['Changed','',['Friend cards|are optional and have their own part','Backups|include the leaderboards you pasted','Version notes|are sorted into new, changed and fixed']],
 ['Fixed','',['Correcting the day of a pasted leaderboard could delete the rival result saved for the first day']]]],
['1.8.0','22 Dec 2026',[
 ['New','Friends: rankings',['Friend cards:|send friends a link with your overall numbers, and add theirs','Rankings:|see who leads on average, best dive, deep cuts, total depth and every category; tap a friend to compare side by side','Rivalry history:|every card a friend sends is kept next to your numbers from that day, so you can see when the lead changed','Names and hiding:|give friends your own names, or hide a player without removing them on Krillion']],
 ['New','Friends: day summary',['Day summary:|paste the friends leaderboard and get a text for your group; pick the remarks, add your own and edit it before copying','Rival of the day:|Trackrill picks someone to compare with, by closest score or liveliest match, or you choose','Record against each rival:|rounds won and the biggest swing, saved day by day','Style points:|a second score for how you played, with bonuses for hard rounds, answering back and no misses; the ? explains the rules']],
 ['Changed','',['Backups|include friends and your history, with a switch in Settings to leave them out','Badge pop-ups|take you straight to that badge and highlight it','What’s new|stays on top of everything until you close it','Windows|fade out when they close']]]],
['1.7.1','22 Dec 2026',[
 ['New','',['Answers behind badges:|open a badge to see which answers earned it, the latest dive first']],
 ['Changed','Compare periods',['Fairer comparison|with the dives before, not with all dives, which already included the ones you picked','Result in one sentence|at the top','Average points per category|sorted by what changed most, replace the skill web there','Charts and tables|use the same order and the same two colours']],
 ['Changed','Everywhere',['Folding|sections, lists and dashboard cards slide open and closed','Version history|is shorter: versions are grouped, and older ones fold away']],
 ['Fixed','',['Picking another month could empty the Recap card when last week had no dives','Updates that come out minutes apart always load the newest files']]]],
['1.7.0','22 Dec 2026',[
 ['New','Explore tab',['Questions:|every question you’ve had by category, with search and filters','Compare periods:|your last 7, 30 or 90 dives, all time or any two dates, next to another period','Stat builder:|pick what to measure, how to split it and which answers to count','Reused answers:|the full list, with the questions each one answered']],
 ['New','Dashboard',['Category pages:|tap a category in the skill web or the table','Month recap:|switch the Recap card from last week to a month, and share it as an image','Month vs month:|compare any two months','Daily score chart:|drag across it to zoom in, and pick the lines under Options, including a 30-dive average']],
 ['New','Badges',['20 new secret badges|to find','Own icons|for every secret badge, shown once you earn it']],
 ['Changed','',['Badge count|badges and their levels are counted separately','Tutorial|has four practice dives instead of one','Switching inside a page|stretches the card and fades the old content into the new']],
 ['Fixed','',['Restarting the tutorial right after finishing it could make it disappear']]]],
['1.6.5','22 Dec 2026',[
 ['Changed','',['Switching tabs|on a wide window slides the old page all the way off the screen','Hover colours|on tabs, buttons, links and badge rows fade in and out','Fun facts|show dates instead of dive numbers; hover, or press and hold on a phone, to see the number','Date box|over a dive number fades in and out']]]],
['1.6.4','22 Dec 2026',[
 ['New','',['Badge pop-ups:|new badges appear at the bottom after you save, one after another','Buttons after saving:|Back to dashboard and Open the saved day, when you add older or several days']],
 ['Changed','',['Saving your newest dive|slides straight to the dashboard','Switching tabs|slides the pages in the order of the tabs, unless your device asks for less motion']]]],
['1.6.3','22 Dec 2026',[
 ['New','',['Clashing days|when a paste or a backup differs from a day you saved, Trackrill shows both copies and lets you choose']],
 ['Changed','',['Backups|include your goals and which dashboard cards you keep open','What’s new|also lists the versions you skipped','Dive numbers|on the dashboard and the badges page show their date','Shorter dashboard on phones|the lower cards are folded; tap the title or the arrow to open one']],
 ['Fixed','',['With Trackrill open in two windows, a dive saved in one is no longer lost when you save in the other','Delete all data also deletes your goals','Download image works right after opening or flipping a card']]]],
['1.6.2','21 Dec 2026',[
 ['New','Share cards',['Two sides:|a spoiler-free front, and a side with the questions, answers and points','Badge cards:|the answers side shows the dive that earned the badge','Answers link:|sent with the spoiler-free side; it shows the answers only when tapped, and never changes the opener’s own dives']],
 ['Changed','',['Depth landmarks|say what is being compared: “Your total depth just passed the height of Mount Everest (8,849 m)”','New landmarks:|the Golden Gate Bridge, the Seine, Warsaw to Brussels, the Rhine, the Don, the Columbia and Warsaw to Lisbon replace the Tesla wiring, the length of Italy, the Elbe, the Platte and the Tigris']],
 ['Fixed','',['Landmark figures:|corrected for the Challenger Deep, the ISS, the Po, the Loire, the Fraser, the Limpopo, the Orinoco, the Amu Darya, the Zambezi, the Paraguay River and the Mediterranean','Hovering a dive number in the calendar shows its date']]]],
['1.6.1','21 Dec 2026',[
 ['New','',['Dates on dive numbers:|hover over any dive number to see its date; on phones, press and hold']],
 ['Changed','',['Badges take less room|the dashboard shows your latest badges and what’s next, and All badges opens the full list','Creatures|sit centred in their squares','What’s new and the version history|list one change per line']]]],
['1.6.0','20 Dec 2026',[
 ['New','Badges',['25 badges|each growing through 8 pixel creatures from Krill to Leviathan, counting your whole log','8 secret badges|stay hidden until you earn them','Badge details:|tap a badge to see its levels and the dive that earned each one, and share it as an image','After saving:|new badges show right away']],
 ['New','Goals and records',['Your goals:|set your own targets, such as a month’s average or a dive of a set score','Depth journey:|a card with the landmarks you’ve passed and the next one','Personal records|keep your top 3, each linked to its dive','Latest dive|says when a dive makes a top 3']]]],
['1.5.4','14 Dec 2026',[
 ['Changed','',['“Copy as text” is gone|from Backup; use Send backup or Download backup file (Paste copied backup still restores older copies)']]]],
['1.5.3','13 Dec 2026',[
 ['Changed','',['Moving dives|now works only with a backup file; the “send a link” option is gone, and links sent earlier still open','Back up now|on the reminder opens the send sheet straight away, on phones that can share files']],
 ['Fixed','',['Opening a move link on a device that never had Trackrill no longer loses the “Add dives?” question']]]],
['1.5.2','13 Dec 2026',[
 ['Changed','',['Import backup|is the new name of “Open backup file”','Backup and restore|is split into Save a backup, Restore and Your answers']],
 ['Fixed','',['Picking a backup file no longer asks for microphone or camera access on Android']]]],
['1.5.1','13 Dec 2026',[
 ['Changed','',['Version history|is a short list of versions: open one to see what changed','Buttons and tips|say “tap” on phones and “click” on computers','Depth landmarks|come about a month apart for the first few years, each with a line saying what it is']],
 ['Fixed','',['Skill web names no longer cut off on narrow phones','Buttons you can’t use right now look faded','Wide tables fade at the edge while there’s more to scroll to','The calendar no longer marks days you didn’t log']]]],
['1.5.0','13 Dec 2026',[
 ['New','Getting started',['Tutorial:|step by step, with a practice dive that isn’t saved; replay it from Settings','Example dashboard|with made-up dives','Install tip|after your first save, matched to your browser','Next unlock:|a line on the dashboard']],
 ['New','Moving to a new phone',['Backup file:|send it from the old phone, then share it into Trackrill or use Import backup','Move your dives here:|a step-by-step guide','One link|with all your dives, or only recent ones']],
 ['Changed','',['Updates|have a clearer prompt, and a “What’s new” note after each one','Unreadable pastes|show what’s missing','Days played|shows total depth instead of a streak']]]],
['1.4.0','13 Dec 2026',[
 ['New','',['Share into Trackrill:|send the results text straight to the installed app (Android)','Edit or delete a saved day:|deleting asks first and can be undone','Notes|on a day, searchable in History','App icon shortcuts:|press and hold the icon']],
 ['Changed','Tabs',['Settings tab|with the theme switch','Calendar|moved into History as a List / Calendar switch']],
 ['Changed','Everywhere',['Add day|has clearer steps, and reads text from the keyboard’s clipboard straight away','Faster History|with long logs','Better-than-% chart:|removed','Changelog|has no dates']]]],
['1.3.2','13 Dec 2026',[
 ['Fixed','',['“Last backup” counts calendar days, so a backup from last night shows as yesterday, not today; it also shows the date']]]],
['1.3.1','12 Dec 2026',[
 ['Changed','',['“Your catch” pop-up|is clearer, opens over the whole column and shows decimals under 1%','Fade animations|unless your device asks for less motion']],
 ['Fixed','',['Month and week stats follow today’s date','The calendar reaches the current month']]]],
['1.3.0','12 Dec 2026',[
 ['New','Dashboard',['Share card:|a spoiler-free image of any dive','New cards:|better-than-% chart, last-week recap and personal records','Fun stats:|new ones, “since you last checked”, and fresher sets that skip zero results','Skill web|has a last-30-days line and tier rings']],
 ['New','Backup',['Backup reminders|and saving through the share sheet','iPhone storage note|about Safari’s limit']],
 ['New','Categories',['People & society:|a new category; older data moves over by itself','Learns from you:|categories and Polish tags follow your own corrections','“Polish?”:|a one-tap suggestion']],
 ['Changed','',['Paste preview|has Save first and aligned columns','Phones|have the tabs at the bottom']]]],
['1.2.0','12 Dec 2026',[
 ['New','',['Trackrill website:|you can install it as an app; it works offline and updates itself','Paste from clipboard:|a button, and pasted text is read straight away','“✓ OK” button|keeps a guessed category']],
 ['Changed','',['Results copied on a phone|are read too']]]],
['1.1.0','7 Dec 2026',[
 ['New','Days',['Calendar|with a full view of any day','History filters|by tier, category and Polish answers','Category check|after pasting','Reminder|when today’s dive isn’t logged yet']],
 ['New','Dashboard',['Month vs month:|a new card','Depth landmarks|on the way down','More fun stats|and a richer latest dive card']],
 ['New','Look',['Phone layout|and a theme switch','Game colours|and day bearing','Version number|and changelog']]]],
['1.0.1','6 Dec 2026',[
 ['New','',['Latest dive card','First-run guide','Stats that unlock as you add days','Rotating fun stats','Copy and restore a backup']]]],
['1.0.0','6 Dec 2026',[
 ['New','',['Add a day:|paste the results, or just the score','Dashboard:|score trend, skill web, tiers, categories and fun stats','History|with search','Backup|and CSV export']]]]
];
// each version: number, date (not shown), groups of [kind, part of the app or '', entries]; "Name|text" puts the name in bold
// a version's notes: New, Changed and Fixed, split by part of the app where there are many
function verNotes(e){let last='';return `<div class="vn">${e[2].map(([kind,part,L])=>{const h=kind===last?'':`<h3 class="vk ${kind.toLowerCase()}">${kind}</h3>`;last=kind;
  return `${h}${part?`<h4>${esc(part)}</h4>`:''}<ul class="tight">${L.map(x=>{const [a,b]=x.split('|');return `<li>${b?`<b>${esc(a)}</b> ${esc(b)}`:esc(a)}</li>`}).join('')}</ul>`}).join('')}</div>`}
// limits for anything read from outside; real dives are far below them
const DAY_MAX=999999, TXT_MAX=500, PICKS_MAX=1e9, FILE_MAX=20*1024*1024;
const txt=v=>typeof v==='string'||typeof v==='number'?String(v).slice(0,TXT_MAX):'';
const inRange=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
function normDay(d){if(!d||!inRange(d.day,0.5,DAY_MAX)||typeof d.total!=='number'||!isFinite(d.total))return null;
  const rounds=Array.isArray(d.rounds)?d.rounds.filter(r=>r&&typeof r==='object').map(r=>({q:txt(r.q),a:txt(r.a),p:[0,10,30,60,85,100].includes(+r.p)?+r.p:0,picks:inRange(r.picks,0,PICKS_MAX)?r.picks:null,un:!!r.un,cat:CATS.includes(r.cat)?r.cat:guessCat(txt(r.q)),pl:!!r.pl,...(r.chk?{chk:true}:{})})):[];
  const note=typeof d.note==='string'?d.note.trim().slice(0,NOTE_MAX):'';
  return {day:Math.round(d.day),total:Math.min(700,Math.max(0,Math.round(d.total))),pct:inRange(d.pct,0,100)?d.pct:null,rounds:rounds.length===7?rounds:[],...(note?{note}:{})}}
const NOTE_MAX=300;

let DEMO=false,realStore=null;
// the saved text this window last read or wrote; if storage holds something else, another window changed it
const rawGet=()=>{try{return localStorage.getItem(KEY)}catch(_){return null}};
let lastRaw=rawGet();
let store=load();
function seed(){return migrate({v:1,days:JSON.parse(document.getElementById('seed').textContent)}).days}
function load(){try{const s=localStorage.getItem(KEY);if(s){const d=JSON.parse(s);if(Array.isArray(d.days)){d.days=d.days.map(normDay).filter(Boolean);if((+d.v||1)<DATA_V){migrate(d);d._mig=1}const have=new Set(d.days.map(x=>x.day));seed().forEach(x=>{if(!have.has(x.day))d.days.push(x)});return d}}}catch(e){}return {v:DATA_V,days:seed()}}
let saveWarned=false;
if(store._mig){delete store._mig;save()}
// picks up changes made in another window; damaged or missing storage never replaces what's on screen
function syncStore(){if(DEMO)return false;const s=rawGet();if(s===null||s===lastRaw)return false;try{if(!Array.isArray(JSON.parse(s).days))return false}catch(_){return false}
  store=load();delete store._mig;lastRaw=s;return true}
function save(){if(DEMO)return;try{const s=JSON.stringify(store);localStorage.setItem(KEY,s);lastRaw=s}catch(e){if(!saveWarned){saveWarned=true;alertMsg('dataMsg','Could not save in this browser. Use Download backup file to keep your data.',true)}}}
function sorted(){return [...store.days].sort((a,b)=>a.day-b.day)}

const REDUCED=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
// hide an element after a short fade (instant when reduced motion is on)
function fadeHide(el,cls){if(!el||el.classList.contains('hidden'))return;if(REDUCED()){el.classList.add('hidden');return}
  const k=cls||'fading';el.classList.add(k);setTimeout(()=>{if(!el.classList.contains(k))return;el.classList.remove(k);el.classList.add('hidden')},k==='closing'?240:150)}
// swaps what a box shows: the old content fades out, the box stretches or shrinks to the new height while the new content fades in.
// change() draws the new content from the current state, so a second click during a swap just carries on from where the box is
function morph(box,change){const old=box._mo;
  if(REDUCED()||!box.animate||!box.offsetParent){if(old)old.end();change();return}
  const h0=box.getBoundingClientRect().height,o0=+getComputedStyle(box).opacity;if(old)old.end();
  const out=box.animate([{opacity:o0},{opacity:0}],{duration:110,easing:'ease-out',fill:'forwards'}),A=[out];let tm=0;
  const me=box._mo={end(){clearTimeout(tm);A.forEach(a=>a.cancel());box.style.overflow=box.style.pointerEvents='';box._mo=null}};
  box.style.pointerEvents='none';
  tm=setTimeout(()=>{change();if(box._mo!==me)return;box.style.pointerEvents='';if(!box.offsetParent){me.end();return}
    const h1=box.getBoundingClientRect().height,ms=Math.abs(h1-h0)<2?0:260;box.style.overflow='clip';
    if(ms)A.push(box.animate([{height:h0+'px'},{height:h1+'px'}],{duration:ms,easing:'cubic-bezier(.3,.7,.2,1)'}));
    const fin=box.animate([{opacity:0},{opacity:1}],{duration:220,delay:ms?60:0,easing:'ease-out',fill:'backwards'});A.push(fin);out.cancel();
    tm=setTimeout(()=>{if(box._mo===me)me.end()},300)},110)}
// opening and closing, the same way everywhere: the height and the opacity move together, and a second click turns it around midway
const EASE='cubic-bezier(.4,0,.2,1)',MOVE=300,I_SLID='<svg class="ti" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 7.5h8.2M17 7.5h3.5M3.5 16.5H7M12.3 16.5h8.2"/><circle cx="14.4" cy="7.5" r="2.6"/><circle cx="9.6" cy="16.5" r="2.6"/></svg>';
const still=el=>REDUCED()||!el.animate||!el.offsetParent;
// folds: .open is set at once when opening and at the end when closing, so the content is there while it moves
function fold(d,on){if((d._to??d.open)===on)return;const h0=d.getBoundingClientRect().height;if(d._fold)d._fold();if(still(d)){d.open=on;return}
  const A=[];let tm=0;const end=d._fold=()=>{clearTimeout(tm);A.forEach(a=>a.cancel());d.classList.remove('folding');d.style.overflow=d.style.height='';d._fold=null;d._to=undefined};
  const run=()=>{if(d._fold!==end)return;d.style.height='';if(!on)d.classList.add('foldm');const h1=d.getBoundingClientRect().height,o={duration:MOVE,easing:EASE,fill:'both'};d.classList.remove('foldm');d.classList.toggle('folding',!on);
    A.push(d.animate([{height:h0+'px'},{height:h1+'px'}],o),...[...d.children].filter(x=>x.tagName!=='SUMMARY').map(x=>x.animate(on?[{opacity:0},{opacity:1}]:[{opacity:1},{opacity:0}],o)));tm=setTimeout(()=>{end();if(!on)d.open=false},MOVE)};
  d._to=on;d.style.overflow='clip';if(!on||d.open)return run();
  // some folds are filled when they open, so the new height is known only after that
  d.style.height=h0+'px';d.addEventListener('toggle',run,{once:true});d.open=true}
document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('summary'),d=s&&s.parentNode;if(!d||d.tagName!=='DETAILS'||e.defaultPrevented||e.target.closest('a,button,input,select,textarea,label'))return;if(still(d)&&!d._fold)return;e.preventDefault();fold(d,!(d._to??d.open))});
// shows or puts away one element; done runs once it's away or in place
function reveal(el,on,done){const shut=el.classList.contains('hidden');if((el._on??!shut)===on){if(done&&el._on==null)done();return}
  const K=['paddingTop','paddingBottom','marginTop','marginBottom','borderTopWidth','borderBottomWidth'],now=()=>{const c=getComputedStyle(el),o={height:el.getBoundingClientRect().height+'px',opacity:c.opacity};K.forEach(k=>o[k]=c[k]);return o},nil={height:'0px',opacity:0};K.forEach(k=>nil[k]='0px');
  const from=shut?nil:now();if(el._rv)el._rv();el.classList.remove('hidden');const put=()=>{el.classList.toggle('hidden',!on);if(done)done()};if(still(el))return put();
  const a=el.animate([from,on?now():nil],{duration:MOVE,easing:EASE,fill:'both'});el.style.overflow='clip';el._on=on;
  const tm=setTimeout(()=>{el._rv();put()},MOVE);el._rv=()=>{clearTimeout(tm);a.cancel();el.style.overflow='';el._rv=null;el._on=undefined}}
// a deleted row closes first, then the change is made
function goneThen(el,fn){if(!el)return fn();if(el.inert)return;el.inert=true;reveal(el,false,()=>{el.inert=false;fn()})}
// moves a box from the height it had to the one it has now
function settle(box,h0,fade){if(box._gr)box._gr();if(still(box))return;const h1=box.getBoundingClientRect().height,A=[],o={duration:MOVE,easing:EASE};if(fade)A.push(box.animate([{opacity:0},{opacity:1}],o));
  if(Math.abs(h1-h0)>1){box.style.overflow='clip';A.push(box.animate([{height:h0+'px'},{height:h1+'px'}],o))}const tm=setTimeout(()=>box._gr&&box._gr(),MOVE);box._gr=()=>{clearTimeout(tm);A.forEach(a=>a.cancel());box.style.overflow='';box._gr=null}}
function grow(box,change){const h=box.getBoundingClientRect().height;change();settle(box,h)}
// the next or previous month or day comes in from its side
function slideIn(el,dir){if(!still(el))el.animate([{opacity:0,transform:`translateX(${dir*12}px)`},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'})}
const segOn=b=>b.parentNode.querySelectorAll('button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});
function replay(el,cls){if(!el)return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)}
function alertMsg(id,t,bad){const el=$(id);el.textContent=t;el.className='msg '+(bad?'err':'ok');el.style.animation='none';void el.offsetWidth;el.style.animation=''}

/* ---------- parsing ---------- */
// the > in front of every line of a quoted message
const QUOTE=/^(?:>\s*)+/;
const tidy=(t,max=3e6,line=1000)=>String(t).slice(0,max).split(/[\r\n]+/).map(s=>s.slice(0,line*2).trim().replace(QUOTE,'').slice(0,line)).filter(Boolean).join('\n');
const isLink=v=>v.length<5000&&/^\S*https?:\/\/\S+$/.test(v);
function parseText(t){
  t=tidy(t);
  const blocks=t.split(/(?=KRILLION\s*(?:⟲\s*)?(?:Day|Dive)\s*#\d+)/).filter(b=>/^(KRILLION)/.test(b.trim()));
  const out=[],problems=[],LX=learnIdx();
  for(const blk of blocks){
    const m=blk.match(/(?:Day|Dive)\s*#(\d+)/); if(!m) continue;
    const day=+m[1];if(!inRange(day,1,DAY_MAX)){problems.push('A day number that can’t be right, skipped');continue}
    const tf=blk.match(/\n\s*(\d+)(?:\/700)?\s*-[\d,]+m/), tm=tf&&+tf[1]<=700?tf:null;
    const pf=blk.match(/better than (\d+)%/), pm=pf&&+pf[1]<=100?pf:null;
    const parts=blk.split('tap a round for every answer');
    const rounds=[];
    if(parts[1]){
      const L=parts[1].split('\n').map(s=>s.trim().replace(/^[*\-•]\s+/,'')).filter(s=>s&&s!=='+'); // phone copies add a '+' line after each round
      let i=0;
      while(i<L.length && rounds.length<7 && /^[1-7]$/.test(L[i])){
        const q=L[i+1], a=L[i+2]; let j=i+3, picks=null;
        const pk=(L[j]||'').match(/^([\d\s  ]+) other players? chose this$/);
        if(pk){picks=+pk[1].replace(/\D/g,'');if(picks>PICKS_MAX)picks=null;j++}
        const pts=parseInt((L[j]||'').replace(/\D/g,''),10);
        if(q===undefined||a===undefined||isNaN(pts)) break;
        const un=/^".*"$/.test(a)||a==='—'||a==='-';
        const ans=a.replace(/^"(.*)"$/,'$1');
        const gi=guessCatInfo(q,LX),ak=ans.trim().toLowerCase(),known=LX.a.get(ak),pl=!un&&(known===true||(known!==false&&(PL_CHARS.test(ans)||PL_WORD.test(ans)||PL_WORD.test(q))));
        rounds.push({q:txt(q),a:txt(ans),p:[0,10,30,60,85,100].includes(pts)?pts:0,picks,un,cat:gi.cat,pl,...(gi.sure?{}:{chk:true}),...(!pl&&!un&&known===undefined&&PL_MAYBE.test(ans)&&!NOT_PL.test(ans)?{plq:true}:{})});
        i=j+1;
      }
    }
    const sum=rounds.reduce((x,r)=>x+r.p,0);
    const total=tm?+tm[1]:sum;
    if(rounds.length!==7){
      if(!tm){problems.push(`Day #${day}: no score or answers found, skipped`);continue}
      problems.push(`Day #${day}: found ${rounds.length} of 7 rounds, so it will be saved as score only (${total})`);
      out.push({day,total,pct:pm?+pm[1]:null,rounds:[]});continue}
    if(sum!==total) problems.push(`Day #${day}: rounds add up to ${sum}, page says ${total}`);
    out.push({day,total,pct:pm?+pm[1]:null,rounds});
  }
  return {days:out,problems};
}

/* ---------- stats ---------- */
function allRounds(days){const o=[];for(const d of days)(d.rounds||[]).forEach((r,i)=>o.push({...r,day:d.day,rnd:i+1}));return o}

const charts={};
function chart(id,cfg){if(charts[id])charts[id].destroy();if(!window.Chart)return;if(REDUCED())Chart.defaults.animation=false;else if(Chart.defaults.animation)Chart.defaults.animation.duration=0;if(!REDUCED())cfg.options=Object.assign({},cfg.options,{plugins:Object.assign({},cfg.options&&cfg.options.plugins,{tooltip:Object.assign({animation:{duration:160,easing:'easeOutQuad'}},cfg.options&&cfg.options.plugins&&cfg.options.plugins.tooltip)})});charts[id]=new Chart($(id),cfg)}
// bar charts: hovering or tapping an axis label below a bar shows that bar's tooltip too
const labelHover={id:'labelHover',afterEvent(c,args){const e=args.event,a=c.chartArea;if(c.config.type!=='bar'||!c.scales.x)return;
  if(e.type==='mouseout'){return}if(e.y<=a.bottom||e.x<a.left||e.x>a.right)return;
  const i=c.scales.x.getValueForPixel(e.x);if(i==null||i<0||i>=c.data.labels.length)return;
  const act=c.data.datasets.map((d,di)=>({datasetIndex:di,index:i}));c.tooltip.setActiveElements(act,{x:e.x,y:a.bottom});c.setActiveElements(act);args.changed=true}};
if(window.Chart)Chart.register(labelHover);
function css(v){return getComputedStyle(document.documentElement).getPropertyValue(v).trim()}

const GATE={trend:3,avg7:7,dist:1,radar:5,cat:5,sw:10,sub:10,prev:28,week:21,pct:3};
function lockHtml(have,need,what){const left=need-have;return `<div class="lock"><b>Unlocks at ${need} days</b><br>${esc(what)} needs ${left} more day${left>1?'s':''} of answers.<div class="bar"><i style="width:${Math.min(100,r0(have/need*100))}%"></i></div></div>`}
function gate(id,have,need,what){const el=$(id),ok=have>=need;el.querySelector('.gbody').classList.toggle('hidden',!ok);const l=el.querySelector('.glock');l.innerHTML=ok?'':lockHtml(have,need,what);return ok}
let funNext=false;
const P3=Math.floor(Date.now()/864e5/3)+1;
// spaced so a regular player passes one every few weeks in the first two years (about 3 km a day);
// the Burj Khalifa stays so even a weak first dive gets a "Passed" chip; d says what each one is
const lmName=l=>l.d?`${l.n} (${l.d})`:l.n, lmKm=v=>v>=10000?`${(v/1000).toLocaleString('en',{maximumFractionDigits:v>=1e5?0:1})} km`:`${v.toLocaleString('en')} m`, lmChip=l=>`${l.n} (${lmKm(l.m)})`;
const LANDMARKS=[{n:'the height of the Burj Khalifa',d:'in Dubai, the world’s tallest building',m:828},{n:'the depth of Lake Baikal',d:'in Siberia, the world’s deepest lake',m:1642},{n:'the length of the Golden Gate Bridge',d:'in San Francisco, end to end',m:2737},{n:'the height of Mount Everest',d:'the world’s highest mountain',m:8849},{n:'the depth of the Challenger Deep',d:'the deepest known point of any ocean',m:10935},{n:'one lap of the Nürburgring Nordschleife',d:'the “Green Hell” race track in Germany',m:20832},{n:'a marathon',d:'the Olympic running race',m:42195},{n:'the edge of space',d:'the Kármán line, 100 km up',m:100000},{n:'the length of the Berlin Wall',d:'all the way round West Berlin',m:155000},{n:'the length of the Paris Métro',d:'every line laid end to end',m:245600},{n:'the length of the Thames',d:'the longest river entirely in England',m:346000},{n:'the altitude of the ISS’s orbit',d:'the International Space Station, about 400 km up',m:400000},{n:'the length of the Wall in Game of Thrones',d:'300 miles of ice, per the books',m:483000},{n:'the length of the English Channel',d:'from end to end',m:560000},{n:'the length of Lake Baikal',d:'end to end',m:636000},{n:'the length of the Po',d:'Italy’s longest river',m:652000},{n:'the length of the Seine',d:'the river through Paris',m:777000},{n:'the Proclaimers’ 500 miles',d:'“I would walk 500 miles”',m:805000},{n:'the length of the Oder',d:'187 km of it form the Polish–German border',m:840000},{n:'the length of the Meuse',d:'from France through Belgium to the Netherlands',m:925000},{n:'the length of the Loire',d:'France’s longest river',m:1006000},{n:'the length of the Vistula',d:'Poland’s longest river',m:1047000},{n:'the distance from Warsaw to Brussels',d:'as the crow flies',m:1160000},{n:'the length of the Rhine',d:'from the Swiss Alps to the North Sea',m:1232000},{n:'the length of the Trans-Alaska Pipeline',d:'the oil pipeline across Alaska',m:1288000},{n:'the length of the Fraser',d:'the longest river within British Columbia',m:1375000},{n:'the length of the Oka',d:'the Volga’s largest right-bank tributary',m:1500000},{n:'the Proclaimers’ 500 more',d:'“…and I would walk 500 more”',m:1609000},{n:'the length of the Limpopo',d:'Kipling’s “great grey-green, greasy” river',m:1750000},{n:'the length of the Don',d:'the Russian river that flows into the Sea of Azov',m:1870000},{n:'the length of the Columbia',d:'from the Canadian Rockies to the Pacific',m:2000000},{n:'the length of the Orinoco',d:'one of South America’s longest rivers',m:2140000},{n:'the length of the Dnieper',d:'the river through Kyiv',m:2201000},{n:'the length of the Great Barrier Reef',d:'the world’s largest coral reef system',m:2300000},{n:'the length of the Amu Darya',d:'the river that once fed the Aral Sea',m:2400000},{n:'the whole 1903 Tour de France',d:'the very first Tour',m:2428000},{n:'the length of the Zambezi',d:'the river of Victoria Falls',m:2574000},{n:'the length of the Paraguay River',d:'the river of Asunción',m:2621000},{n:'the distance from Warsaw to Lisbon',d:'as the crow flies',m:2759000},{n:'the length of the Danube',d:'Europe’s second-longest river',m:2850000},{n:'Mark Watney’s drive in The Martian',d:'across Mars to Schiaparelli crater',m:3235000},{n:'the length of the Mediterranean',d:'from Gibraltar to the coast of Turkey',m:4000000},{n:'the distance to the centre of the Earth',d:'',m:6371000},{n:'the diameter of the Earth',d:'straight through the planet',m:12742000},{n:'the length of the Great Wall of China',d:'all its branches',m:21196000},{n:'the edge of a Minecraft world',d:'counting a block as a metre',m:29999984},{n:'the length of the Equator',d:'all the way round the Earth',m:40075000},{n:'Captain Nemo’s voyage',d:'in 20,000 Leagues Under the Seas',m:80000000},{n:'the distance to the Moon',d:'',m:384400000}];
function seededShuffle(a,seed){a=[...a];let s=seed>>>0||1;for(let i=a.length-1;i>0;i--){s=(s*1103515245+12345)>>>0;const j=s%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}

function todayNum(){try{const s=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());const ms=Date.parse(s+'T00:00:00Z');return Number.isFinite(ms)?BASE_DAY+Math.round((ms-BASE_DATE)/864e5):null}catch(_){return null}}
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
let calYM=null;
function ymOf(n){const d=dateOf(n);return d.getUTCFullYear()*12+d.getUTCMonth()}
function renderReminder(days){const tn=todayNum(),el=$('reminder');
  if(DEMO||tn==null||!days.length||days.some(d=>d.day===tn)||days.at(-1).day>tn){el.innerHTML='';return}
  el.innerHTML=`<div class="banner"><span>Today's dive <b>#${tn}</b> (${fmtDate(tn)}) isn't logged yet.</span><button class="o" id="goAdd" style="padding:4px 10px">Add it</button></div>`;
  $('goAdd').onclick=()=>document.querySelector('#nav button[data-v=add]').click()}
function renderCal(days){
  const map=new Map(days.map(d=>[d.day,d])); const tn0=todayNum(), first=ymOf(days[0].day), lastLogged=ymOf(days.at(-1).day), last=Math.max(lastLogged,tn0!=null?ymOf(tn0):lastLogged);
  if(calYM==null||calYM<first||calYM>last) calYM=lastLogged;
  const y=Math.floor(calYM/12), m=calYM%12;
  $('calTitle').textContent=`${MONTHS[m]} ${y}`; $('calPrev').disabled=calYM<=first; $('calNext').disabled=calYM>=last;
  const start=Date.UTC(y,m,1), dim=new Date(Date.UTC(y,m+1,0)).getUTCDate(), lead=(new Date(start).getUTCDay()+6)%7;
  const tn=todayNum();
  let h=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(w=>`<div class="h">${w}</div>`).join('')+'<div class="c blank"></div>'.repeat(lead);
  for(let i=1;i<=dim;i++){const n=BASE_DAY+Math.round((Date.UTC(y,m,i)-BASE_DATE)/864e5), d=map.get(n);
    if(d){const b=bearing(d.total);h+=`<div class="c has" tabindex="0" role="button" data-open="${n}" aria-label="Day #${n}, ${d.total} points" style="border-color:${TC[b.t]};background:${TC[b.t]}1f" title="Day #${n} · ${d.total} · ${b.n}"><div>${i} <span class="muted dn" data-dn="${n}">#${n}</span></div><b style="color:${TC[b.t]}">${d.total}</b></div>`}
    else h+=`<div class="c off"><div>${i}${n>=1?` <span class="muted dn" data-dn="${n}">#${n}</span>`:''}</div></div>`}
  $('calGrid').innerHTML=`<div class="cal">${h}</div><p class="muted" style="margin:8px 0 0;font-size:12px">${BEAR.map(b=>`${tierDot(b.t)}${b.n} ${b.lo}${b.hi<700?'–'+b.hi:'+'}`).join(' &nbsp; ')}</p>`}
// fade the right edge of a table that scrolls sideways, until it's scrolled to the end
function tableHints(){document.querySelectorAll('.tscroll').forEach(el=>{const f=()=>el.classList.toggle('more',el.scrollWidth-el.clientWidth-el.scrollLeft>4);if(!el.dataset.hint){el.dataset.hint='1';el.addEventListener('scroll',f,{passive:true})}f()})}
addEventListener('resize',()=>tableHints());
function renderDash(){
  const days=sorted(); const full=days.filter(d=>d.rounds&&d.rounds.length===7); const R=allRounds(full); const tot=days.map(d=>d.total);
  const empty=!days.length;
  $('emptyMsg').classList.toggle('hidden',!empty); $('dashBody').classList.toggle('hidden',empty);
  if(empty){Object.keys(charts).forEach(k=>{charts[k].destroy();delete charts[k]});return}
  const N=days.length, F=full.length;
  renderReminder(days); renderBkReminder(days);
  const grid=css('--line'), sub=css('--sub'), acc=css('--acc'), acc2=css('--acc2');
  const avgAll=mean(R.map(r=>r.p));
  const stat=(name,arr)=>({c:name,n:arr.length,avg:mean(arr.map(r=>r.p)),hi:arr.filter(r=>r.p>=85).length,lo:arr.filter(r=>r.p<=10).length,z:arr.filter(r=>r.p===0).length});
  const kill=id=>{if(charts[id]){charts[id].destroy();delete charts[id]}};

  // KPIs
  const best=Math.max(...tot), KN=N>=60?30:14, bestDays=days.filter(d=>d.total===best).map(d=>'#'+d.day);
  const pcts=days.filter(d=>d.pct!=null).map(d=>d.pct);
  const lk=(need,have)=>['–',`unlocks at ${need} days`];
  const dm=tot.reduce((a,x)=>a+x,0)*10, dk=dm>=1000?`${(dm/1000).toLocaleString('en',{maximumFractionDigits:dm>=1e5?0:1})} km`:`${dm} m`;
  const k=[['Days played',N,`${dk} dived`],['Average',r0(mean(tot)),N>=3?`median ${median(tot)}`:'per day'],['Best',best,bestDays.at(-1)+(bestDays.length>1?` and ${bestDays.length-1} more`:'')],
    N>=GATE.avg7+1?['Last 7 dives',r0(mean(tot.slice(-7))),deltaTxt(mean(tot.slice(-7))-mean(tot))+' vs overall']:['Last 7 dives',...lk(GATE.avg7+1,N)],
    N>=GATE.prev?[`Last ${KN} dives`,r0(mean(tot.slice(-KN))),`${deltaTxt(mean(tot.slice(-KN))-mean(tot.slice(-2*KN,-KN)))} vs the ${KN} before`]:[`Last ${KN} dives`,...lk(GATE.prev,N)],
    pcts.length>=GATE.pct?['Better than (avg)',r0(mean(pcts))+'%','of players']:['Better than (avg)',pcts.length?pcts.at(-1)+'%':'–',pcts.length?'latest day; average after 3 days':'shown on results pages']];
  renderNextUnlock(N,F);
  $('kpis').innerHTML=k.map(([l,v,s])=>`<div class="kpi"><div class="l">${esc(l)}</div><div class="v">${esc(v)}</div><div class="s">${esc(s)}</div></div>`).join('');

  const MINC=4;
  // latest dive
  if(gate('gLatest',F,1,'The latest dive card')){
    const d=full.at(-1), rs=d.rounds, idx=days.findIndex(x=>x.day===d.day), prevD=days[idx-1];
    const others=days.filter(x=>x.day!==d.day).map(x=>x.total);
    const top=Math.max(...rs.map(r=>r.p)), stars=rs.filter(r=>r.p===top&&top>0);
    const chips=[];
    const sign=x=>`<b style="color:${x>0?'var(--good)':x<0?'var(--bad)':'var(--ink)'}">${deltaTxt(x)}</b>`;
    if(prevD&&prevD.day===d.day-1) chips.push(d.total===prevD.total?'same as yesterday':`${sign(d.total-prevD.total)} vs yesterday`);
    if(others.length>=2) chips.push(`${sign(d.total-mean(others))} vs your average`);
    if(others.length){const rank=1+others.filter(x=>x>d.total).length, ties=others.some(x=>x===d.total);
      if(rank===1) chips.push(`<span class="pill">${ties?'Ties your best':'New personal best'}</span>`);
      else if(rank<=3) chips.push(`<span class="pill">Your ${ordinal(rank)} best dive</span>`);
      else if(N>=5) chips.push(`${ordinal(rank)} best of ${N}`);}
    if(N>=5){// top 3 of the other records this dive made
      const top3chip=(vals,mine,first,tie,nth)=>{if(!vals.length)return;const p=1+vals.filter(v=>v>mine).length;if(p>3)return;chips.push(`<span class="pill">${p===1?(vals.includes(mine)?tie:first):nth(ordinal(p))}</span>`)};
      const dc=rs.filter(r=>r.p>=85).length;
      if(dc>0) top3chip(full.filter(x=>x.day!==d.day).map(x=>x.rounds.filter(r=>r.p>=85).length),dc,'Most deep cuts in a dive yet','Ties your most deep cuts in a dive',o=>`${o} most deep cuts in a dive`);
      if(d.pct!=null) top3chip(days.filter(x=>x.day!==d.day&&x.pct!=null).map(x=>x.pct),d.pct,'Your best “better than” yet','Ties your best “better than”',o=>`Your ${o}-best “better than”`);}
    const pcts2=days.filter(x=>x.pct!=null&&x.day!==d.day).map(x=>x.pct);
    const pctTxt=d.pct!=null?` · better than ${d.pct}%${pcts2.length>=3?` (usually ${r0(mean(pcts2))}%)`:''}`:'';
    let catLine='';
    const before=days.filter(x=>x.day<d.day).reduce((a,x)=>a+x.total,0)*10, after=before+d.total*10;
    const passed=LANDMARKS.filter(l=>l.m>before&&l.m<=after);
    if(passed.length&&d.day===days.at(-1).day) chips.push(`<span class="pill">Your total depth just passed ${esc(lmChip(passed.at(-1)))}</span>`);
    if(F>=GATE.cat){const ca={};CATS.forEach(c=>{const a=R.filter(r=>r.cat===c&&r.day!==d.day);if(a.length>=MINC)ca[c]=mean(a.map(r=>r.p))});
      const ds=rs.filter(r=>ca[r.cat]!=null).map(r=>({r,x:r.p-ca[r.cat]})).sort((a,b)=>b.x-a.x);
      const up=ds.length&&ds[0].x>=15?ds[0]:null, dn=ds.length&&ds.at(-1).x<=-15?ds.at(-1):null;
      const f=o=>`${esc(o.r.cat)} (${deltaTxt(o.x)}, “${esc(o.r.a)}”)`;
      if(up&&dn&&up.r.cat===dn.r.cat) catLine=`<p class="muted" style="margin:6px 0 0">${esc(up.r.cat)} went both ways: “${esc(up.r.a)}” (${deltaTxt(up.x)} vs your usual) and “${esc(dn.r.a)}” (${deltaTxt(dn.x)}).</p>`;
      else if(up||dn) catLine=`<p class="muted" style="margin:6px 0 0">${up?`Above your usual: ${f(up)}`:''}${up&&dn?'. ':''}${dn?`Below your usual: ${f(dn)}`:''}.</p>`;}
    $('latest').innerHTML=`<p style="margin:0 0 6px"><b style="font-size:26px">${d.total}</b> <span style="font-weight:600;color:${TC[bearing(d.total).t]}">${bearing(d.total).n}</span> <span class="muted">· day #${d.day} · ${fmtDate(d.day)}${pctTxt}</span></p>
      ${chips.length?`<p style="margin:0 0 8px;font-size:14px">${chips.join(' <span class="muted">·</span> ')}</p>`:''}
      <p style="margin:0 0 6px">${[100,85,60,30,10,0].filter(tt=>rs.some(r=>r.p===tt)).map(tt=>`${tierDot(tt)}${rs.filter(r=>r.p===tt).length}× ${TIER[tt]}`).join(' &nbsp;')}</p>
      ${stars.length?`<p style="margin:0" class="muted">${stars.length>2?`Best catches (${TIER[top]}): ${stars.map(r=>`<b style="color:var(--ink)">${esc(r.a)}</b>`).join(', ')}`:`Best catch: ${stars.map(r=>`<b style="color:var(--ink)">${esc(r.a)}</b> for “${esc(r.q)}”`).join('; ')}`}</p>`:''}${catLine}`;
  }

  // catch chart
  const tiers=[0,10,30,60,85,100];
  if(gate('gDist',F,GATE.dist,'Your catch')) chart('cDist',{type:'bar',data:{labels:tiers.map(t=>t===100?['One in a','krillion','100 pts']:[TIER[t],t+' pts']),datasets:[{data:tiers.map(t=>R.filter(r=>r.p===t).length),backgroundColor:tiers.map(t=>TC[t]),borderRadius:4,maxBarThickness:40}]},
    options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',axis:'x',intersect:false},plugins:{legend:{display:false},tooltip:{callbacks:{title:it=>`${TIER[tiers[it[0].dataIndex]]} (${tiers[it[0].dataIndex]} pts)`,label:c=>`${c.raw} answer${c.raw===1?'':'s'} · ${pctTxt(c.raw/R.length*100)} of all`}}},scales:{x:{ticks:{color:sub,maxRotation:0,autoSkip:false,callback:function(v,i){return this.chart.width<480?String(tiers[i]):this.chart.data.labels[i]}},grid:{display:false}},y:{ticks:{color:sub,precision:0},grid:{color:grid}}}}}); else kill('cDist');

  renderTrend(days);

  renderRecap(days); renderMonthRecap(days); renderRecords(days,full); renderBadges(days); renderGoals(days); renderDepth(days);

  // categories
  const byCat=CATS.map(c=>stat(c,R.filter(r=>r.cat===c)));
  if(gate('gRadar',F,GATE.radar,'The skill web')){
    const lastD=days.at(-1).day, rr30=R.filter(r=>r.day>lastD-30), by30=CATS.map(c=>stat(c,rr30.filter(r=>r.cat===c)));
    const show30=F>=10&&rr30.length<R.length&&by30.filter(x=>x.n>=3).length>=3;
    const ds=[{label:'All time',data:byCat.map(x=>x.n>=MINC?r0(x.avg):null),spanGaps:true,borderColor:acc,backgroundColor:acc+'26',borderWidth:2,pointBackgroundColor:acc,pointRadius:3,pointHitRadius:12}];
    if(show30)ds.push({label:'Last 30 days',data:by30.map(x=>x.n>=3?r0(x.avg):null),spanGaps:true,borderColor:acc2,backgroundColor:'transparent',borderDash:[5,4],borderWidth:2,pointBackgroundColor:acc2,pointRadius:3,pointHitRadius:12});
    const NARROW=innerWidth<480,lab=x=>[...(NARROW&&x.c.includes(' & ')?x.c.replace(' & ',' &\n').split('\n'):[x.c]),x.n>=MINC?`${r0(x.avg)} avg`:'too few yet'];
    const TICKS=[10,30,60,85,100], top=Math.max(60,...byCat.filter(x=>x.n>=MINC).map(x=>x.avg),...(show30?by30.filter(x=>x.n>=3).map(x=>x.avg):[]));
    const rmax=TICKS.find(v=>v>=top)||100;
    chart('cRadar',{type:'radar',data:{labels:byCat.map(lab),datasets:ds},
      options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'nearest',intersect:false},
        onClick:(e,els)=>{if(els.length)openCat(CATS[els[0].index])},
        onHover:(e,els)=>{e.native&&e.native.target&&(e.native.target.style.cursor=els.length?'pointer':'default')},
        plugins:{legend:{display:show30,labels:{color:sub,boxWidth:14}},tooltip:{callbacks:{title:it=>byCat[it[0].dataIndex].c,
          label:c=>{const x=(c.datasetIndex?by30:byCat)[c.dataIndex];return `${c.dataset.label}: ${c.raw} avg · ${x.n} answers`},footer:()=>`${Tap} to open its page`}}},
        scales:{r:{min:0,max:rmax,afterBuildTicks:s=>{s.ticks=TICKS.filter(v=>v<=rmax).map(v=>({value:v}))},
          ticks:{display:true,backdropColor:'transparent',color:sub,font:{size:10},callback:v=>`${v} ${TIER[v]||''}`},grid:{color:grid},angleLines:{color:grid},pointLabels:{color:sub,font:{size:NARROW?11:12}}}}}});
  } else kill('cRadar');
  $('gCat').classList.toggle('hidden',F<GATE.cat);$('gSub').classList.toggle('hidden',F<GATE.sub);
  if(gate('gCat',F,GATE.cat,'The category table'))
    $('catTable').innerHTML=`<table><tr><th>Category</th><th class="n">Answers</th><th class="n">Avg</th><th class="n">85+</th><th class="n">10 or less</th><th class="n">Miss</th></tr>`+
      [...byCat].sort((a,b)=>(b.n>=MINC)-(a.n>=MINC)||b.avg-a.avg).map(x=>x.n>=MINC?`<tr><td><button class="lnk" data-cat="${esc(x.c)}">${esc(x.c)}</button></td><td class="n">${x.n}</td><td class="n">${r0(x.avg)}</td><td class="n">${pc(x.hi,x.n)}</td><td class="n">${pc(x.lo,x.n)}</td><td class="n">${x.z}</td></tr>`
        :`<tr class="muted"><td>${x.n?`<button class="lnk" data-cat="${esc(x.c)}">${esc(x.c)}</button>`:esc(x.c)}</td><td class="n">${x.n}</td><td class="n" colspan="4">needs ${MINC-x.n} more question${MINC-x.n>1?'s':''}</td></tr>`).join('')+`</table>`;

  // question types
  const minSub=Math.max(5,Math.ceil(R.length*0.03));
  const subStats=SUBS.map(([n],i)=>stat(n,R.filter(r=>subsOf(r.q)[i])));
  if(gate('gSw',F,GATE.sw,'Strong and weak question types')){
    const pool=subStats.filter(x=>x.n>=minSub).sort((a,b)=>b.avg-a.avg);
    const pl=R.filter(r=>r.pl), npl=R.filter(r=>!r.pl);
    const fmt=[["Questions with an example (“like X”)",R.filter(r=>/\(like |like the |like an? /i.test(r.q))],
      ["Letter and word rules (starts with, ends in…)",R.filter(r=>LETTER.test(r.q))],
      ["Questions with a number threshold (1M people, 1,000+ votes…)",R.filter(r=>/\d/.test(r.q))]].map(([n,a])=>stat(n,a)).filter(x=>x.n>=8);
    const li=x=>`<li><b>${esc(x.c)}</b>: ${r0(x.avg)} avg, ${pc(x.hi,x.n)} at 85+ <span class="muted">(${x.n} questions)</span></li>`;
    const k2=Math.min(3,Math.floor(pool.length/2));
    $('sw').innerHTML=(k2>=1?`<div class="sw"><div><h3>Question types where you score</h3><ul class="tight">${pool.slice(0,k2).map(li).join('')}
        ${pl.length>=8&&npl.length>=8?`<li><b>When a Polish answer fits</b>: ${r0(mean(pl.map(r=>r.p)))} avg vs ${r0(mean(npl.map(r=>r.p)))} otherwise <span class="muted">(${pl.length} answers)</span></li>`:''}</ul></div>
      <div><h3>Question types where you struggle to go deep</h3><ul class="tight">${pool.slice(-k2).reverse().map(li).join('')}</ul></div></div>`
      :`<p class="muted" style="margin:0">Not enough questions per topic yet; each topic needs at least ${minSub}.</p>`)+
      (fmt.length?`<h3 style="font-size:13px;color:var(--sub);font-weight:500;margin:14px 0 6px">By question format (overall average ${r0(avgAll)})</h3><ul class="tight">${fmt.map(x=>`<li>${esc(x.c)}: ${r0(x.avg)} avg <span class="muted">(${x.n} questions)</span></li>`).join('')}</ul>`:'');
  }
  if(gate('gSub',F,GATE.sub,'The sub-topic table'))
    $('subTable').innerHTML=`<table><tr><th>Sub-topic</th><th class="n">Questions</th><th class="n">Avg</th><th class="n">85+</th><th class="n">10 or less</th></tr>`+
      subStats.filter(x=>x.n>=minSub).sort((a,b)=>b.avg-a.avg).map(x=>`<tr><td>${esc(x.c)}</td><td class="n">${x.n}</td><td class="n">${r0(x.avg)}</td><td class="n">${pc(x.hi,x.n)}</td><td class="n">${pc(x.lo,x.n)}</td></tr>`).join('')+
      `</table><p class="muted" style="margin:8px 0 0">Topics with fewer than ${minSub} questions are hidden. A question can count in more than one sub-topic.</p>`;

  // fun stats: a pool, each with its own requirement; a rotating subset is shown
  const fun=[], locked=[];
  // each stat: id, group (sets mix groups), unlock check, days needed, text builder, fresh (about the latest dive)
  const add=(id,g,ok,need,fn,fresh)=>{if(ok){let t='';try{t=fn()}catch(e){t=''}if(t)fun.push({id,g,t,fresh:!!fresh})}else if(need&&need>F)locked.push(need)};
  const upDown=(x,unit)=>{x=r0(x);return x>0?`${x}${unit} above`:x<0?`${-x}${unit} below`:'level with'};
  const mKey=n=>{const d=dateOf(n);return d.getUTCFullYear()*12+d.getUTCMonth()};
  const mName=n=>dateOf(n).toLocaleDateString('en-GB',{month:'long',timeZone:'UTC'});
  const last=days.at(-1), TODAY=Math.max(todayNum()??last.day,last.day), curM=mKey(TODAY), mDays=days.filter(d=>mKey(d.day)===curM), mR=allRounds(mDays.filter(d=>d.rounds&&d.rounds.length===7));
  const sum=tot.reduce((a,b)=>a+b,0);
  const fk=x=>x>=1000?`${(x/1000).toLocaleString('en',{maximumFractionDigits:x>=1e5?0:1})} km`:`${r0(x)} m`;
  const lmText=m=>{const ref=[...LANDMARKS].reverse().find(l=>m>=l.m)||LANDMARKS[0];const times=m/ref.m, tt=times>=10?r0(times):times.toLocaleString('en',{maximumFractionDigits:1});
    return m<ref.m?`${pc(m,ref.m)} of ${lmName(ref)}`:times<1.15?`just past ${lmName(ref)}`:`${tt}× ${lmName(ref)}`};
  const sd=a=>{const m=mean(a);return Math.sqrt(mean(a.map(x=>(x-m)**2)))};
  const WD=['Sundays','Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays'];

  // your journey
  add('since','journey',N>=1,1,()=>`You've been diving since ${sDate(days[0].day)}: ${N} dive${N>1?'s':''} logged, ${sum.toLocaleString('en')} points in total.`);
  add('milestone','journey',N>=10,10,()=>{const ms=[10,25,50,75,100,150,200,250,300,365,400,500,750,1000],m=ms.filter(x=>x<=N).at(-1),nx=ms.find(x=>x>N),d=days[m-1];
    return `Your ${ordinal(m)} logged dive was on ${sDate(d.day)}, and you scored ${d.total} on it.${nx?` Dive number ${nx} is ${nx-N} away.`:''}`},N===10||N===25||N===50||N%50===0);
  add('pb','journey',N>=3,3,()=>{let mx=tot[0],c=0,li=0;for(let i=1;i<N;i++)if(tot[i]>mx){mx=tot[i];c++;li=i}
    if(!c)return '';return `You've set a new personal best ${c} time${c>1?'s':''}. The latest: <b>${tot[li]}</b> on ${sDate(days[li].day)}, ${tot[li]>=700?'a perfect 700':`${700-tot[li]} short of the 700 maximum`}.`},(()=>{let mx=-1,li=-1;tot.forEach((t,i)=>{if(t>mx){mx=t;li=i}});return li===N-1&&N>1})());
  add('typical','journey',F>=3,3,()=>{const a=avgAll,T=[0,10,30,60,85,100];if(T.includes(r0(a)))return `Your average answer is worth exactly ${r0(a)} points: a ${TIER[r0(a)]}.`;
    const lo=[...T].reverse().find(t=>t<=a),hi=T.find(t=>t>a);return `Your average answer is worth ${r0(a)} points, between ${TIER[lo]} (${lo}) and ${TIER[hi]} (${hi}).`});
  add('bestworst','journey',N>=2,2,()=>{const worst=Math.min(...tot), worstDays=days.filter(d=>d.total===worst).map(d=>'#'+d.day);return best>worst?`Best day: <b>${best}</b> (${sDates(bestDays.slice(-4))}). Worst day: <b>${worst}</b> (${sDates(worstDays.slice(-4))}).`:''});
  add('bearing','journey',N>=7,7,()=>`Your days by bearing: ${[...BEAR].reverse().map(b=>[tot.filter(x=>x>=b.lo&&x<=b.hi).length,b.n]).filter(([n])=>n>0).map(([n,b])=>`${n} ${b}`).join(', ')}.`);

  // form and streaks
  add('form','form',N>=10,10,()=>{const a=mean(tot.slice(-5)),u=mean(tot.slice(0,-5)),d=a-u;
    return Math.abs(d)<5?`Last 5 dives: ${r0(a)} average, right in line with your usual ${r0(u)}.`:`Last 5 dives: ${r0(a)} average, ${upDown(d,'')} your usual ${r0(u)}.`},true);
  add('run251','form',N>=7,7,()=>{const l=longest(tot,x=>x>=251);let c=0;for(let i=N-1;i>=0&&tot[i]>=251;i--)c++;
    if(c>=2)return c>=l?`You're on a ${c}-dive run of Rare-or-deeper scores (251+), your longest yet.`:`You're on a ${c}-dive run of Rare-or-deeper scores (251+). Your longest is ${l}.`;
    return l>=2?`Longest run of Rare-or-deeper days (251+): ${l}.`:''},(()=>N>=2&&tot[N-1]>=251&&tot[N-2]>=251)());
  add('stretch','streak',N>=5,5,()=>{const bw=w=>{let b=-1,bi=0;for(let i=w-1;i<N;i++){const a=mean(tot.slice(i-w+1,i+1));if(a>b){b=a;bi=i}}return `<b>${r0(b)}</b> average (${sRange(days[bi-w+1].day,days[bi].day)})`};
    return `Best 3 dives in a row: ${bw(3)}.${N>=10?` Best 7 in a row: ${bw(7)}.`:''}`});
  add('beat','form',N>=7,7,()=>{const m=mean(tot),c=tot.filter(x=>x>m).length;return c?`You beat your own average (${r0(m)}) on ${pc(c,N)} of your dives.`:''});
  add('selfpct','form',N>=10,10,()=>{const t=last.total,o=tot.slice(0,-1),b=o.filter(x=>x<t).length;
    return b===o.length?`Your latest dive (<b>${t}</b>, ${sDate(last.day)}) is your best yet.`:`Your latest dive (<b>${t}</b>, ${sDate(last.day)}) beats ${pc(b,o.length)} of your other dives.`},true);
  add('repeat','streak',N>=10,10,()=>{const c={};tot.forEach(x=>c[x]=(c[x]||0)+1);const s=Object.entries(c).filter(([,n])=>n>=3).sort((a,b)=>b[1]-a[1]||b[0]-a[0])[0];return s?`You've scored exactly ${s[0]} ${s[1]} times.`:''});
  add('clean','streak',F>=5,5,()=>{const c=full.filter(d=>d.rounds.every(r=>r.p>=60)).map(d=>'#'+d.day);return c.length?`Clean sheets (every round 60+): <b>${c.length}</b>, latest ${sDates(c.slice(-3))}.`:''});
  add('r60','streak',F>=3,3,()=>{const l=longest(R.map(r=>r.p),x=>x>=60);return l>=2?`Longest run of rounds at 60+: ${l} in a row (across days).`:''});
  add('nomiss','streak',F>=3,3,()=>{const l=longest(R.map(r=>r.p),x=>x>0);return l>=2?`Longest run of rounds without a miss: ${l}.`:''});
  const az=[];R.forEach((r,i)=>{if(r.p===0&&R[i+1]&&R[i+1].rnd!==1)az.push(R[i+1].p)});
  add('tilt','streak',F>=14&&az.length>=8,14,()=>`Tilt check: the round right after a miss averages ${r0(mean(az))}, against ${r0(avgAll)} overall (${az.length} cases).`);
  add('swing','streak',N>=7,7,()=>{const sw=[];for(let i=1;i<N;i++)if(days[i].day-days[i-1].day===1)sw.push(Math.abs(tot[i]-tot[i-1]));return sw.length>=5?`Your score swings ${r0(mean(sw))} points from one day to the next on average; biggest jump ${Math.max(...sw)}.`:''});
  add('climb','streak',N>=7,7,()=>{let b=0,c=0;for(let i=1;i<N;i++){c=tot[i]>tot[i-1]?c+1:0;b=Math.max(b,c)}return b>=2?`Longest climb: ${b} days in a row each beating the one before.`:''});
  add('bounce','streak',N>=14,14,()=>{const bad=mean(tot)-60,nx=[];for(let i=0;i<N-1;i++)if(tot[i]<bad&&days[i+1].day===days[i].day+1)nx.push(tot[i+1]);return nx.length>=4?`Bounce-back: after one of your weaker days (under ${r0(bad)}), the next day averages ${r0(mean(nx))} (${nx.length} times).`:''});
  // since you last checked: compares with what the app saw before your latest dives (kept in this browser)
  add('lastcheck','form',N>=5,5,()=>{const SK=KEY+'-snap',today=todayNum();let st={};try{st=JSON.parse(localStorage.getItem(SK))||{}}catch(e){}
    const cats={};CATS.forEach(c=>{const a=R.filter(r=>r.cat===c);if(a.length>=5)cats[c]=mean(a.map(r=>r.p))});
    const now={s:today,n:N,avg:mean(tot),cats};
    if(!st.cur)st.cur=now;else if(st.cur.n!==N){if(st.cur.s!==today||!st.prev)st.prev=st.cur;st.cur=now}
    try{localStorage.setItem(SK,JSON.stringify(st))}catch(e){}
    const p=st.prev;if(!p||p.n>=N||!Number.isFinite(p.avg))return '';
    const d=now.avg-p.avg,moved=r0(now.avg)!==r0(p.avg);let s=moved?` Your average is ${d>0?'up':'down'} from ${r0(p.avg)} to ${r0(now.avg)}.`:'';
    const ch=Object.keys(cats).filter(c=>p.cats&&p.cats[c]!=null).map(c=>({c,d:cats[c]-p.cats[c]})).sort((a,b)=>b.d-a.d);
    if(ch.length&&r0(ch[0].d)>=1)s+=` Biggest gain: ${esc(ch[0].c)} (${deltaTxt(ch[0].d)} per answer).`;
    if(ch.length>1&&r0(ch.at(-1).d)<=-1)s+=` Biggest drop: ${esc(ch.at(-1).c)} (${deltaTxt(ch.at(-1).d)}).`;
    return s&&`Since you last checked (${fmtDate(p.s)}):${s.replace(/^ (Your|Biggest)/,(m,w)=>' '+w.toLowerCase())}`},true);

  // calendar
  const wdOf=d=>dateOf(d.day).getUTCDay();
  add('weekend','cal',N>=10,10,()=>{const we=days.filter(d=>[0,6].includes(wdOf(d))).map(d=>d.total),wk=days.filter(d=>![0,6].includes(wdOf(d))).map(d=>d.total);
    return we.length>=3&&wk.length>=3&&realGap(days,d=>[0,6].includes(wdOf(d)))?`Weekends average ${r0(mean(we))}, weekdays ${r0(mean(wk))}.`:''});
  add('weekday','cal',N>=14,14,()=>{const v=[0,1,2,3,4,5,6].map(i=>{const a=days.filter(d=>wdOf(d)===i).map(d=>d.total);return {i,n:a.length,v:mean(a)}}).filter(x=>x.n>=2).sort((a,b)=>b.v-a.v);
    return v.length>=4&&wdReal(days)?`${WD[v[0].i]} are your best day (${r0(v[0].v)} average), ${WD[v.at(-1).i]} your toughest (${r0(v.at(-1).v)}).`:''});
  add('month','cal',N>=10,10,()=>{const g={};days.forEach(d=>(g[mKey(d.day)]=g[mKey(d.day)]||[]).push(d));
    const ms=Object.entries(g).filter(([,a])=>a.length>=5).map(([k,a])=>({k:+k,n:mName(a[0].day),v:mean(a.map(d=>d.total))}));if(ms.length<2)return '';
    const s=[...ms].sort((a,b)=>b.v-a.v),b=s[0],w=s.at(-1),c=ms.find(m=>m.k===curM);
    if(c&&c===b)return `${c.n} is your best month yet: ${r0(c.v)} average (next best: ${s[1].n}, ${r0(s[1].v)}).`;
    if(c&&c===w)return `${c.n} is your toughest month so far: ${r0(c.v)} average. Your best is ${b.n} (${r0(b.v)}).`;
    return `Your best month so far: ${b.n}, ${r0(b.v)} average${c?`. This month: ${r0(c.v)}`:''}.`});
  add('thisweek','cal',N>=3,3,()=>{const ws=TODAY-((dateOf(TODAY).getUTCDay()+6)%7);const a=days.filter(d=>d.day>=ws).map(d=>d.total),b=days.filter(d=>d.day>=ws-7&&d.day<ws).map(d=>d.total);
    const d=mean(a)-mean(b);if(a.length<3||b.length<3||Math.abs(d)<5)return '';return `This week so far: ${r0(mean(a))} average, ${upDown(d,'')} last week (${r0(mean(b))}).`},true);
  add('monthago','cal',N>=10,10,()=>{const dt=dateOf(last.day),pv=Date.UTC(dt.getUTCFullYear(),dt.getUTCMonth()-1,dt.getUTCDate()),n=last.day-Math.round((dt-pv)/864e5),o=days.find(d=>d.day===n);
    if(!o)return '';const d=last.total-o.total;return `A month ago, on ${sDate(o.day)}, you scored ${o.total}. Latest: ${last.total} (${d===0?'the same':d>0?`${d} higher`:`${-d} lower`}).`},true);

  // tiers
  add('catch','tier',F>=1,1,()=>`Your catch so far: ${[100,85,60,30,10,0].filter(t=>R.some(r=>r.p===t)).map(t=>`${R.filter(r=>r.p===t).length}× ${TIER[t]}`).join(', ')}.`);
  add('deepday','tier',F>=2,2,()=>{const t=full.map(d=>({d,c:d.rounds.filter(r=>r.p>=85).length})).sort((a,b)=>b.c-a.c)[0];return t.c?`Most deep cuts or better in one day: <b>${t.c}</b>, on ${sDate(t.d.day)}.`:''});
  add('no10','tier',F>=5,5,()=>{const c=full.filter(d=>d.rounds.every(r=>r.p>10)).length;return c?`Days with no round at 10 or below: ${c} of ${F}.`:''});
  add('common','tier',F>=3,3,()=>{const c={};R.forEach(r=>c[r.p]=(c[r.p]||0)+1);const t=+Object.keys(c).sort((a,b)=>c[b]-c[a])[0];return `Your most common catch: ${TIER[t]} (${t} pts), ${pc(c[t],R.length)} of your answers.`});
  add('krillion','tier',F>=1,1,()=>{const h=R.filter(r=>r.p>=100);if(!h.length)return '';
    if(h.length===1)return `Your first one in a krillion: “${esc(h[0].a)}” on ${sDate(h[0].day)}.`;
    if(h.length<=4)return `One in a krillion answers: ${h.map(r=>`${esc(r.a)} (${sDate(r.day)})`).join(', ')}.`;
    return `${h.length} one in a krillion answers so far. The first: “${esc(h[0].a)}” (${sDate(h[0].day)}); the latest: “${esc(h.at(-1).a)}” (${sDate(h.at(-1).day)}).`});
  add('trend','tier',F>=14,14,()=>{const g={};R.forEach(r=>(g[mKey(r.day)]=g[mKey(r.day)]||[]).push(r));
    let ks=Object.keys(g).map(Number).filter(k=>g[k].length>=21).sort((a,b)=>a-b),A,B,la,lb;
    if(ks.length>=2){A=g[ks[0]];B=g[ks.at(-1)];la='in '+mName(A[0].day);lb='in '+mName(B[0].day)}
    else{const h=Math.floor(F/2);A=allRounds(full.slice(0,h));B=allRounds(full.slice(h));la=`in your first ${h} days`;lb=`in the last ${F-h}`}
    const ra=(x,t)=>x.filter(r=>r.p>=t).length/x.length*100, mv=(a,b)=>r0(b)>r0(a)?'went up':r0(b)<r0(a)?'went down':'held';
    const a6=ra(A,60),b6=ra(B,60),a8=ra(A,85),b8=ra(B,85);
    return `Rare-or-better answers (60+) ${mv(a6,b6)}: ${r0(a6)}% ${la}, ${r0(b6)}% ${lb}. Deep cuts (85+) ${mv(a8,b8)}: ${r0(a8)}% to ${r0(b8)}%.`});
  add('deepshare','tier',F>=5,5,()=>{const c=full.filter(d=>d.rounds.some(r=>r.p>=85)).length;return c?`You landed at least one deep cut on ${c} of ${F} days (${pc(c,F)}).`:''});
  add('deepfrom','tier',F>=5,5,()=>{const d=R.filter(r=>r.p>=85);if(d.length<5)return '';const c={};d.forEach(r=>c[r.cat]=(c[r.cat]||0)+1);const s=Object.entries(c).sort((a,b)=>b[1]-a[1]);
    if(s.length>1&&s[0][1]===s[1][1])return '';return `Your deep cuts come most often from ${esc(s[0][0])} (${s[0][1]} of ${d.length}).`});

  // categories
  add('catmonth','cat',mR.length>=21,null,()=>{const by=CATS.map(c=>stat(c,mR.filter(r=>r.cat===c))).filter(x=>x.n>=3).sort((a,b)=>b.avg-a.avg);
    if(by.length<2||r0(by[0].avg)===r0(by.at(-1).avg))return '';return `${mName(TODAY)}'s best category so far: ${esc(by[0].c)} (${r0(by[0].avg)} avg). Toughest: ${esc(by.at(-1).c)} (${r0(by.at(-1).avg)}).`});
  add('steady','cat',F>=10,10,()=>{const by=CATS.map(c=>{const a=R.filter(r=>r.cat===c).map(r=>r.p);return {c,n:a.length,s:sd(a),avg:mean(a),lo:Math.min(...a),hi:Math.max(...a)}}).filter(x=>x.n>=8).sort((a,b)=>a.s-b.s);
    if(by.length<2)return '';const a=by[0],b=by.at(-1);return `Steadiest category: ${esc(a.c)}, where answers stay closest to the ${r0(a.avg)} average. Boom or bust: ${esc(b.c)}, anywhere from ${b.lo} to ${b.hi}.`});
  add('asks','cat',F>=5,5,()=>{const s=CATS.map(c=>[c,R.filter(r=>r.cat===c).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
    return s.length>=2&&s[0][1]>s.at(-1)[1]?`Krillion has asked you ${s[0][1]} ${esc(s[0][0])} questions so far, the most of any category. Fewest: ${esc(s.at(-1)[0])} (${s.at(-1)[1]}).`:''});
  add('no100','cat',F>=10,10,()=>{const c=CATS.map(c=>{const a=R.filter(r=>r.cat===c);return {c,n:a.length,mx:a.length?Math.max(...a.map(r=>r.p)):0}}).filter(x=>x.n>=8&&x.mx<100&&x.mx>0);
    if(!c.length)return '';const x=seededShuffle(c,P3)[0];return `No one in a krillion in ${esc(x.c)} yet. Your best there is ${x.mx} (${TIER[x.mx]}).`});
  add('improved','cat',F>=20,20,()=>{const h=Math.floor(F/2),a=allRounds(full.slice(0,h)),b=allRounds(full.slice(h));
    const ch=CATS.map(c=>{const x=a.filter(r=>r.cat===c),y=b.filter(r=>r.cat===c);return {c,ok:x.length>=6&&y.length>=6,d:mean(y.map(r=>r.p))-mean(x.map(r=>r.p))}}).filter(x=>x.ok).sort((p,q)=>q.d-p.d);
    if(ch.length<2)return '';const up=r0(ch[0].d)>0?ch[0]:null,dn=r0(ch.at(-1).d)<0?ch.at(-1):null;
    if(up)return `Most improved category: ${esc(up.c)} (${deltaTxt(up.d)} pts per answer, first half to second)${dn?`. Biggest drop: ${esc(dn.c)} (${deltaTxt(dn.d)})`:''}.`;
    return dn?`Biggest drop from your first half to your second: ${esc(dn.c)} (${deltaTxt(dn.d)} pts per answer).`:''});
  add('nevermiss','cat',F>=10,10,()=>{const ok=CATS.map(c=>stat(c,R.filter(r=>r.cat===c))).filter(x=>x.n>=8&&x.z===0).sort((a,b)=>b.n-a.n);return ok.length?`Never missed: ${ok.map(x=>`${esc(x.c)} (${x.n} questions)`).join(', ')}. Every one got at least 10.`:''});

  // questions and answers
  add('rematch','q',F>=3,3,()=>{const g=Object.create(null);R.forEach(r=>{const k=r.q.trim().toLowerCase();(g[k]=g[k]||[]).push(r)});const a=Object.values(g).filter(x=>x.length>1);if(!a.length)return '';
    const x=seededShuffle(a,P3)[0],f=x[0].p,l=x.at(-1).p;return `Rematch: you've had “${esc(x[0].q)}” ${x.length} times. ${f} the first time, ${l} the latest${l>f?', an upgrade':l<f?', a step down':''}.`});
  add('fmtmonth','q',mR.length>=21,null,()=>{const fm=[['questions with an example (“like X”)',r=>/\(like |like the |like an? /i.test(r.q)],['letter and word rules',r=>LETTER.test(r.q)],['questions with a number threshold',r=>/\d/.test(r.q)]]
      .map(([n,f])=>({n,a:mR.filter(f)})).filter(x=>x.a.length>=4).map(x=>({n:x.n,v:mean(x.a.map(r=>r.p))})).sort((a,b)=>b.v-a.v);
    return fm.length>=2&&r0(fm[0].v)>r0(fm.at(-1).v)?`This month you score best on ${fm[0].n} (${r0(fm[0].v)} avg) and lowest on ${fm.at(-1).n} (${r0(fm.at(-1).v)}).`:''});
  add('reused','ans',F>=3,3,()=>{const rep=Object.create(null);R.filter(r=>!r.un).forEach(r=>{const k3=r.a.trim().toLowerCase();(rep[k3]=rep[k3]||[]).push(r)});const a=Object.values(rep).filter(x=>x.length>1).sort((x,y)=>y.length-x.length);
    if(!a.length)return '';const pick=a.length>4?seededShuffle(a,P3).slice(0,4).sort((x,y)=>y.length-x.length):a;return `Answers you've reused: ${a.length} different ones. For example ${pick.map(x=>`${esc(x[0].a)} ×${x.length} (${x.map(r=>r.p).join('/')})`).join(', ')}. <button class="lnk" data-go="reused">See all</button>`});
  add('archive','ans',F>=5,5,()=>{const d=R.filter(r=>r.p>=85);if(d.length<3)return '';const g=seededShuffle(d,P3)[0];return `From your archive: “${esc(g.a)}” for “${esc(g.q)}”, ${g.p} points on ${sDate(g.day)}. One of your ${d.length} deep cuts so far.`});
  add('letters','ans',F>=10,10,()=>{const c={};R.filter(r=>!r.un).forEach(r=>{const l=r.a.trim()[0];if(l&&/\p{L}/u.test(l)){const k=l.toUpperCase();c[k]=(c[k]||0)+1}});const s=Object.entries(c).sort((a,b)=>b[1]-a[1]);return s.length>=2?`Your answers most often start with “${esc(s[0][0])}” (${s[0][1]} times), then “${esc(s[1][0])}”.`:''});

  // Polish
  add('plavg','pl',R.filter(r=>r.pl).length>=8&&R.filter(r=>!r.pl).length>=8,null,()=>`Polish answers average ${r0(mean(R.filter(r=>r.pl).map(r=>r.p)))}, against ${r0(mean(R.filter(r=>!r.pl).map(r=>r.p)))} for the rest.`);
  add('pldeep','pl',R.filter(r=>r.pl).length>=5&&R.filter(r=>r.p>=85).length>=5,null,()=>{const d=R.filter(r=>r.p>=85),a=R.filter(r=>r.pl).length/R.length*100,b=d.filter(r=>r.pl).length/d.length*100;
    return `Polish answers are ${r0(a)}% of your answers ${r0(b)>r0(a)?'but':'and'} ${r0(b)}% of your deep cuts.`});

  // depth
  add('depth','depth',N>=1,1,()=>{const m=sum*10, per=mean(tot)*10;if(!m)return '';const next=LANDMARKS.find(l=>l.m>m);
    let s=`Total depth of all your dives: ${fk(m)}, ${lmText(m)}.`;
    if(next&&per>0){const d=Math.ceil((next.m-m)/per);s+=` Next landmark: ${lmChip(next)}, about ${d.toLocaleString('en')} more dive${d>1?'s':''} at your average.`}
    return s});
  add('depthmonth','depth',mDays.length>=3,null,()=>{const m=mDays.reduce((a,d)=>a+d.total,0)*10;return m?`Your dives this month add up to ${fk(m)} of depth, ${lmText(m)}.`:''});
  add('deepest','depth',N>=3,3,()=>best?`Your deepest single dive (${sDate(bestDays.at(-1))}) went <b>${fk(best*10)}</b>, ${lmText(best*10)}.`:'');

  // pick a set: new each day or after a new dive; prefer stats not seen lately, mix groups, favour latest-dive stats on dive day
  const SHOW=6, seed=Math.floor(Date.now()/864e5), SEEN=KEY+'-funseen', SETK=KEY+'-funset';
  const lsJ=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}, lsW=(k,v)=>{if(DEMO)return;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  const ids=fun.map(f=>f.id);
  let seen=lsJ(SEEN,[]).filter(x=>x&&ids.includes(x.id)), set=lsJ(SETK,null);
  const want=Math.min(SHOW,fun.length);
  const valid=!funNext&&set&&set.date===seed&&set.n===N&&Array.isArray(set.ids)&&set.ids.length===want&&set.ids.every(i=>ids.includes(i));
  if(!valid){
    const prev=set&&Array.isArray(set.ids)?set.ids:[];
    seen=[...seen.filter(x=>!prev.includes(x.id)),...prev.filter(i=>ids.includes(i)).map(i=>({id:i,n:set.n}))].slice(-Math.floor(fun.length/2));
    const diveDay=last.day===todayNum(), sh=seededShuffle(fun,seed+(funNext?Date.now()%1e6:0));
    const rank=f=>{const si=seen.findIndex(x=>x.id===f.id),s=seen[si];if(diveDay&&f.fresh&&!(s&&s.n===N))return 0;return si<0?1:2+si/1000};
    let pool=sh.map((f,i)=>({f,r:rank(f),i})).sort((a,b)=>a.r-b.r||a.i-b.i).map(x=>x.f);
    if(funNext&&fun.length-prev.length>=SHOW)pool=pool.filter(f=>!prev.includes(f.id)).concat(pool.filter(f=>prev.includes(f.id)));
    const out=[];for(const [lim,cap] of [[2,1],[2,2],[99,1],[99,2],[99,99]]){const gc={};out.forEach(f=>gc[f.g]=(gc[f.g]||0)+1);for(const f of pool){if(rank(f)>=lim)continue;if(out.length>=want)break;if(out.includes(f)||(gc[f.g]||0)>=cap)continue;out.push(f);gc[f.g]=(gc[f.g]||0)+1}}
    set={date:seed,n:N,ids:out.map(f=>f.id)};lsW(SETK,set);lsW(SEEN,seen);
  }
  const setChanged=!valid;funNext=false;
  const shown=set.ids.map(i=>fun.find(f=>f.id===i));
  $('btnRotate').classList.toggle('hidden',fun.length<=SHOW);
  const nextNeed=locked.filter(n=>n>F).sort((a,b)=>a-b)[0];
  const lockedCount=locked.length;
  $('curio').innerHTML=`<ul class="tight${setChanged?' swap':''}">${shown.map(x=>`<li>${x.t}</li>`).join('')}</ul>`+
    (lockedCount?`<p class="muted" style="margin:10px 0 0">${lockedCount} more stat${lockedCount>1?'s':''} to unlock${nextNeed?`; the next one at ${nextNeed} days of answers`:' as your history grows'}.</p>`:'')+
    (fun.length>SHOW?`<p class="muted" style="margin:6px 0 0">${fun.length} stats in the pool. A new set comes each day and after each dive you add, starting with ones you haven't seen lately.</p>`:'');
;requestAnimationFrame(tableHints)}
function barOpts(sub,grid,lab){return {responsive:true,maintainAspectRatio:false,interaction:{mode:'index',axis:'x',intersect:false},plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>`${c.raw} ${lab}`}}},scales:{x:{ticks:{color:sub},grid:{display:false}},y:{beginAtZero:true,ticks:{color:sub},grid:{color:grid}}}}}
function ordinal(n){const s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0])}
function median(a){if(!a.length)return 0;const s=[...a].sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:r0((s[m-1]+s[m])/2)}
// small shares get decimals so they never show as 0%: 0.25%, 3%, 41%
function pctTxt(x){if(!(x>0))return '0%';if(x>=1)return r0(x)+'%';return (x>=0.1?x.toFixed(1):x.toPrecision(1)).replace(/\.?0+$/,'')+'%'}
function pc(a,b){return b?pctTxt(a/b*100):'–'}
function deltaTxt(x){x=r0(x);return (x>=0?'+':'')+x}
function bestOf(a){return a.filter(x=>x.n>=5).sort((x,y)=>y.avg-x.avg)[0]||{c:'–',avg:0}}
function worstOf(a){return a.filter(x=>x.n>=5).sort((x,y)=>x.avg-y.avg)[0]||{c:'–',avg:0}}
function longest(a,f){let b=0,c=0;for(const x of a){c=f(x)?c+1:0;b=Math.max(b,c)}return b}
function band(a,lo,hi){return a.filter(x=>x>=lo&&x<=hi).length}

/* ---------- add day ---------- */
let pending=[];
function roundRow(r,di,ri,prefix){
  const cls='';
  return `<tr><td class="n">${ri+1}</td><td>${esc(r.q)}</td><td>${esc(r.a)}${r.un?' <span class="pill">no match</span>':''}${r.picks!=null?` <span class="muted">· ${r.picks.toLocaleString('en')} picks</span>`:''}</td><td class="n" style="color:${TC[r.p]||'inherit'};font-weight:600">${r.p}</td>
  <td><div class="catc">${r.chk?`<button type="button" class="pill chkok" data-k="${prefix}" data-d="${di}" data-r="${ri}" title="Category is right: keep it">check · ✓ OK</button>`:''}<select data-k="${prefix}" data-d="${di}" data-r="${ri}" data-f="cat">${CATS.map(c=>`<option${c===r.cat?' selected':''}>${esc(c)}</option>`).join('')}</select></div></td>
  <td><input type="checkbox" data-k="${prefix}" data-d="${di}" data-r="${ri}" data-f="pl"${r.pl?' checked':''} title="Polish answer">${r.plq?`<button type="button" class="pill plq" data-k="${prefix}" data-d="${di}" data-r="${ri}" title="Looks Polish: ${tap} to tag it">Polish?</button>`:''}</td></tr>`;
}
const roundCols='<colgroup><col class="c1"><col class="c2"><col class="c3"><col class="c4"><col class="c5"><col class="c6"></colgroup>';
const roundHead=roundCols+`<tr><th class="n">#</th><th>Question</th><th>Answer</th><th class="n">Pts</th><th>Category</th><th>PL</th></tr>`;
// your own dives in a pasted text, from your results page and from the leaderboards in it, and which of them differ from what's saved
function ownIn(raw){
  const {days,problems}=parseText(raw),found={},bds=boardsIn(raw,days.some(d=>d.rounds.length)),twice=[];
  // the same day more than once in one paste: the fullest copy counts, then the last one
  for(let i=0;i<days.length;i++){const k=days.findIndex((d,j)=>j>i&&d.day===days[i].day);if(k<0)continue;const a=days[i],b=days[k],A=fullDay(a),B=fullDay(b),same=A&&B?a.rounds.every((r,x)=>r.p===b.rounds[x].p&&low(r.a)===low(b.rounds[x].a)):A!==B||a.total===b.total;if(!same)twice.push(a.day);days[k]=mergeDay(a,b);days.splice(i--,1);
    if(fullDay(days[k-1]))for(let x=problems.length-1;x>=0;x--)if(/: found \d of 7/.test(problems[x])&&problems[x].startsWith(`Day #${a.day}:`))problems.splice(x,1)}
  twice.forEach(n=>problems.push(`Day #${n} is in there twice with different results, so the last copy is used`));
  for(const bOwn of bds.map(boardOwn))if(bOwn&&!days.some(d=>d.day===bOwn.day&&d.rounds.length&&(d.total!==bOwn.total||d.rounds.reduce((a,r)=>a+r.p,0)===d.total))){const i=days.findIndex(d=>d.day===bOwn.day);if(i>=0)days.splice(i,1);for(let k=problems.length-1;k>=0;k--)if(problems[k].startsWith(`Day #${bOwn.day}:`))problems.splice(k,1);days.push(bOwn)}
  problems.forEach(p=>{const m=p.match(/^Day #(\d+): found (\d) of 7/);if(m)found[m[1]]=+m[2]});
  const clash=clashes(days,n=>found[n]??null),cutN=new Set(clash.filter(c=>c.why==='cut').map(c=>c.day));
  for(let i=problems.length-1;i>=0;i--){const m=problems[i].match(/^Day #(\d+): found/);if(m&&cutN.has(+m[1]))problems.splice(i,1)}
  return {days,problems,found,bds,clash}}
$('btnParse').onclick=()=>{showGains([]);
  pasteLen=$('paste').value.length;
  syncStore();const raw=$('paste').value,{days,problems,found,bds,clash}=ownIn(raw),bd=bds.at(-1)||null;
  pending=days;
  sampleMode=$('paste').value===SAMPLE_TXT;$('pasteHelp').innerHTML='';
  if(bd&&!days.length){$('btnClear').click();openSummary(raw);if(problems.length&&bd.page)$('fsHelp').insertAdjacentHTML('afterbegin',`<div class="diag warnbox" role="alert"><b>Your own results couldn’t be read</b><ul>${problems.map(x=>`<li>${esc(x)}.</li>`).join('')}</ul><div class="muted">The leaderboard is fine. Copy your results page again, all of it, and paste it here or in Add day.</div></div>`);return}
  if(!days.length&&!problems.length&&/friends leaderboard/i.test(raw)){$('preview').innerHTML='';alertMsg('parseMsg','That’s the friends leaderboard, but no scores were found on it. Copy it again once someone has played.',true);return}
  if(!days.length&&problems.length){alertMsg('parseMsg',problems.join('; ')+'.',true);$('preview').innerHTML='';$('pasteHelp').innerHTML=pasteDiag($('paste').value);return}
  if(!days.length){const v=$('paste').value.trim();alertMsg('parseMsg',isLink(v)?'That’s only a link, not the results text. On krillion.io, select the whole results text and share or copy that instead.':'No Krillion results found in the pasted text. Copy the whole results page, including the "KRILLION … Day #" header.',true);$('preview').innerHTML='';if(!isLink(v))$('pasteHelp').innerHTML=pasteDiag($('paste').value);return}
  const have=new Set(store.days.map(d=>d.day));
  const dup=days.filter(d=>have.has(d.day)&&!clash.some(c=>c.day===d.day)).map(d=>'#'+d.day);
  let m=`Found ${days.length} day${days.length>1?'s':''}.`;
  if(dup.length) m+=` Already saved (will be replaced): ${dup.join(', ')}.`;
  if(clash.length) m+=` ${clash.length===1?'One day clashes':`${clash.length} days clash`} with what you’ve saved; compare them below.`;
  if(bd)m+=' '+(bds.length>1?`Leaderboards of ${bds.length} days are in there too.`:`The friends leaderboard is in there too, with ${bd.players.length} player${bd.players.length>1?'s':''}.`);
  if(problems.length) m+=' Check: '+problems.join('; ')+'.';
  const nchk=days.reduce((a,d)=>a+d.rounds.filter(r=>r.chk).length,0);
  if(nchk) m+=` ${nchk} question${nchk>1?'s':''} matched no category keyword and got “Everyday & general”; ${nchk>1?'they’re':'it’s'} marked “check” below.`;
  if(sampleMode)m='Found the practice dive. '+m.replace(/^Found 1 day\.\s*/,'');
  alertMsg('parseMsg',m,problems.length+clash.length>0);
  if(days.some(d=>!d.rounds.length))$('pasteHelp').innerHTML=pasteDiag($('paste').value);
  if(tourStep==='copy'||tourStep==='paste')setTour('check');
  if(bd)$('pasteHelp').innerHTML+=issueHtml(bds.flatMap(r=>boardIssues(r).map(s=>bds.length>1&&r.day!=null?`${duDay(r.day)}: ${s}`:s)));
  const lbTxt=bds.length>1?'the leaderboards':'the leaderboard',saveTxt=n=>n?`Save ${n} day${n>1?'s':''}${bd?' and '+lbTxt:''}`:bd?'Save '+lbTxt:'Keep what’s saved';
  $('preview').innerHTML=`<div class="row savebar"><button class="b" id="btnSave">${saveTxt(days.length)}</button><button class="o" id="btnDiscard">Discard</button></div>${clashHtml(clash,'this paste')}`+days.map((d,di)=>`<div style="margin-top:16px"><div class="row"><b>Day #${d.day}</b><span class="muted">${fmtDate(d.day)} · ${d.total} points${d.pct!=null?` · better than ${d.pct}%`:''}</span></div>
    <div class="tscroll">${d.rounds.length?`<table class="pv" style="margin-top:6px">${roundHead}${d.rounds.map((r,ri)=>roundRow(r,di,ri,'p')).join('')}</table>`:'<p class="muted" style="margin:6px 0 0">Score only: the answers were incomplete.</p>'}</div></div>`).join('');
  settle($('preview'),0,true);
  const willSave=()=>pending.filter(d=>pickOf(clash)(d.day)!=='old');
  clashWire($('preview'),clash,()=>{const n=willSave().length;$('btnSave').textContent=saveTxt(n)});
  $('btnDiscard').onclick=()=>$('btnClear').click();
  $('preview').scrollIntoView({block:'start',behavior:'smooth'});
  $('btnSave').onclick=()=>{
    if(sampleMode){pending=[];$('preview').innerHTML='';$('paste').value='';pasteLen=0;sampleMode=false;alertMsg('parseMsg','That was the practice dive, so it wasn’t saved. Your log is unchanged.',false);if(tourStep)setTour('done',{sample:true});return}
    const list=willSave(),n=list.length;if(!n&&bd){$('btnClear').click();openSummary(raw);return}if(!n){$('btnClear').click();alertMsg('parseMsg','Nothing changed. The saved copy stays.',false);return}
    const wasB=lsGet(BD_KEY),wasD=lsGet(DU_KEY),picked=pickOf(clash),first=!store.days.length,pre=badgeEval(sorted());
    commit(`Saved ${n} day${n>1?'s':''}${bd&&!DEMO?' and '+lbTxt:''}.`,()=>{for(const d of list){d.rounds.forEach(r=>delete r.plq);const old=store.days.find(x=>x.day===d.day);store.days=store.days.filter(x=>x.day!==d.day);store.days.push(mergeDay(old,d,picked(d.day)))}},bd&&(()=>{bdPut(wasB);duPut(wasD);$('fsClear').click();renderFriends()}));
    const toSum=bd&&!DEMO;if(toSum){frTab='sum';$('fsPaste').value=raw;frRead(true)}
    if(IS_SITE)askPersist();alertMsg('parseMsg',`Saved ${n} day${n>1?'s':''}${toSum?' and '+lbTxt:''}.`,false);
    pending=[];$('preview').innerHTML='';$('paste').value='';pasteLen=0;prefillQuick();
    showGains(badgeGains(pre,badgeEval(sorted())));
    const svLast=Math.max(...list.map(d=>d.day)),svNewest=svLast>=Math.max(...store.days.map(d=>d.day));
    if((toSum||n===1&&svNewest)&&!first&&!tourStep&&!DEMO){$('savedNext').classList.add('hidden');setTimeout(()=>{if(!$('v-add').classList.contains('hidden'))showView(toSum?'friends':'dash')},350)}
    else{$('savedNext').classList.remove('hidden');replay($('savedNext'),'savednext');$('goSavedDay').textContent=toSum?'Open the friends summary':n>1?`Open day #${svLast}`:'Open the saved day';$('goSavedDay').onclick=()=>toSum?showView('friends'):openDay(svLast)}
    afterFirstSave(first);
  };
};
$('paste').addEventListener('paste',()=>setTimeout(()=>{if($('paste').value.trim())$('btnParse').click()},0));
// keyboards like Gboard insert clipboard text without a paste event: read any big insert that looks like a results page
let pasteLen=0;$('paste').addEventListener('input',e=>{const v=$('paste').value,grew=v.length-pasteLen;pasteLen=v.length;
  if(e.inputType==='insertFromPaste')return;
  if(grew>=40&&(/KRILLION/i.test(v)&&/(Day|Dive)\s*#\d+/i.test(v)||/friends leaderboard/i.test(v)))setTimeout(()=>$('btnParse').click(),0)});
$('btnClear').onclick=()=>{showGains([]);$('paste').value='';pasteLen=0;grow($('preview'),()=>{$('preview').innerHTML=''});$('parseMsg').textContent='';$('pasteHelp').innerHTML='';pending=[];sampleMode=false};
document.addEventListener('change',e=>{
  const t=e.target;if(!t.dataset||!t.dataset.k)return;
  if(t.dataset.k!=='p')syncStore();
  const list=t.dataset.k==='p'?pending:null;
  const day=list?list[+t.dataset.d]:store.days.find(d=>d.day===+t.dataset.d);
  if(!day)return; const r=day.rounds[+t.dataset.r];
  if(t.dataset.f==='cat'){r.cat=t.value;clearChk(t,day,r)} else {r.pl=t.checked;delete r.plq;const q=t.parentNode.querySelector('.plq');if(q)q.remove()}
  if(!list)save();
});
function clearChk(el,day,r){delete r.chk;const det=el.closest('details'),b=el.closest('td').querySelector('.chkok');if(b)b.remove();
  if(det&&!day.rounds.some(x=>x.chk)){const s=[...det.querySelectorAll('summary .pill')].find(x=>x.textContent==='category check');if(s)s.remove()}}
document.addEventListener('click',e=>{const q=e.target.closest('.plq');if(!q)return;const day=pending[+q.dataset.d];if(!day)return;const r=day.rounds[+q.dataset.r];r.pl=true;delete r.plq;const cb=q.parentNode.querySelector('input[data-f="pl"]');if(cb)cb.checked=true;q.remove()});
document.addEventListener('click',e=>{
  const t=e.target.closest('.chkok');if(!t)return;
  if(t.dataset.k!=='p')syncStore();
  const list=t.dataset.k==='p'?pending:null;
  const day=list?list[+t.dataset.d]:store.days.find(d=>d.day===+t.dataset.d);
  if(!day)return;clearChk(t,day,day.rounds[+t.dataset.r]);
  if(!list)save();
});
// today's dive, or the next free day after the one just saved when you're filling in older ones
function prefillQuick(prev){const d=sorted(),t=todayNum(),free=x=>!d.some(y=>y.day===x),n=prev&&t!=null&&prev<t&&free(prev+1)?prev+1:t!=null&&free(t)?t:d.length?d.at(-1).day+1:BASE_DAY;$('qDay').value=n;$('qDate').textContent=fmtDate(n)}
$('qDay').oninput=()=>{const n=+$('qDay').value;const ok=$('qDay').value!==''&&Number.isInteger(n)&&n>=1;$('qDate').textContent=ok?fmtDate(n):'';$('qDay').style.borderColor=ok||$('qDay').value===''?'':'var(--bad)'};
$('qDay').onkeydown=e=>{if(e.key==='-'||e.key==='e'||e.key==='E'||e.key==='+'||e.key==='.'||e.key===',')e.preventDefault()};
$('btnQuick').onclick=()=>{
  const n=Number($('qDay').value), s=Number($('qScore').value);
  if($('qDay').value===''||!Number.isInteger(n)||n<1||n>DAY_MAX){alertMsg('quickMsg',n>DAY_MAX?'That day number is too high.':'Enter a day number of 1 or higher.',true);return}
  if($('qScore').value===''||!Number.isInteger(s)||s<0||s>700||s%5){alertMsg('quickMsg','Enter a score between 0 and 700, in steps of 5.',true);return}
  const ex=store.days.find(d=>d.day===n);
  if(ex&&ex.rounds&&ex.rounds.length){alertMsg('quickMsg',`Day #${n} already has full answers saved; not overwritten.`,true);return}
  const first=!store.days.length;
  commit(`Saved day #${n}.`,()=>{store.days=store.days.filter(d=>d.day!==n);store.days.push({day:n,total:s,pct:null,rounds:[],...(ex&&ex.note?{note:ex.note}:{})})});
  alertMsg('quickMsg',`Saved day #${n}: ${s} points.`,false);$('qScore').value='';prefillQuick(n);
  afterFirstSave(first);
};

/* ---------- history ---------- */
let histMode='list';const HIST_STEP=60;let histMax=HIST_STEP;
const dayRows=d=>d.rounds&&d.rounds.length?`<div class="tscroll"><table class="pv" style="margin:8px 0">${roundHead}${d.rounds.map((r,ri)=>roundRow(r,d.day,ri,'h')).join('')}</table></div>`:'';
const noteHtml=d=>d.note?`<div class="note" style="margin:8px 0">${esc(d.note)}</div>`:'';
const histBtns=d=>`<div class="row" style="margin:4px 0 8px"><button class="o" data-open="${d.day}">Open day view</button><button class="o danger" data-del="${d.day}">Delete day #${d.day}</button></div>`;
function renderHist(){subOn('hist',histMode);
  if(histMode==='cal'){const ds=sorted();if(ds.length)renderCal(ds);else{$('calTitle').textContent='';$('calPrev').disabled=$('calNext').disabled=true;$('calGrid').innerHTML='<p class="muted">No days logged yet. Add a day first.</p>'}return}
  const q=$('search').value.trim().toLowerCase(), ft=$('fTier').value, fc=$('fCat').value, fp=$('fPl').checked, fk=$('fChk').checked;
  const filt=!!(q||ft!==''||fc||fp||fk), onlyQ=!(ft!==''||fc||fp||fk);
  const match=r=>(!q||(r.q+' '+r.a).toLowerCase().includes(q))&&(ft===''||r.p===+ft)&&(!fc||r.cat===fc)&&(!fp||r.pl)&&(!fk||r.chk);
  const noteHit=d=>!!(q&&onlyQ&&d.note&&d.note.toLowerCase().includes(q));
  const days=sorted().reverse().filter(d=>!filt||noteHit(d)||(d.rounds||[]).some(match));
  const shown=days.slice(0,histMax);
  const nr=filt?days.reduce((a,d)=>a+(d.rounds||[]).filter(match).length,0):0, nn=filt?days.filter(noteHit).length:0;
  $('fCount').textContent=filt?`${nr} answer${nr===1?'':'s'}${nn?` and ${nn} note${nn===1?'':'s'}`:''} on ${days.length} day${days.length===1?'':'s'}`:'';
  // unfiltered: each day's table is built only when it is opened, so long histories stay quick
  $('histList').innerHTML=days.length?shown.map(d=>`<details data-day="${d.day}"${filt?' open':''}><summary><b class="hday">#${d.day}</b><span class="muted hdt">${fmtDate(d.day)}</span><b style="color:${TC[bearing(d.total).t]}">${d.total}</b>${d.pct!=null?`<span class="muted hpc">better than ${d.pct}%</span>`:''}${d.rounds&&d.rounds.length?'':'<span class="pill">score only</span>'}${d.note?'<span class="pill">note</span>':''}${(d.rounds||[]).some(r=>r.chk)?'<span class="pill">category check</span>':''}</summary>
    ${filt?`${noteHtml(d)}${(d.rounds||[]).some(match)?`<div class="tscroll"><table class="pv" style="margin:8px 0">${roundHead}${d.rounds.map((r,ri)=>match(r)?roundRow(r,d.day,ri,'h'):'').join('')}</table></div>`:''}${histBtns(d)}`:''}</details>`).join('')+(shown.length<days.length?`<button class="o" id="histMore" style="margin-top:10px">Show ${Math.min(HIST_STEP,days.length-shown.length)} more of ${days.length-shown.length} days</button>`:''):'<p class="muted">Nothing found.</p>';
  if($('histMore'))$('histMore').onclick=()=>{histMax+=HIST_STEP;grow($('histList'),renderHist)};
}
$('histList').addEventListener('toggle',e=>{const det=e.target;if(!det.open||det.dataset.filled||det.querySelector('[data-open]'))return;
  const d=store.days.find(x=>x.day===+det.dataset.day);if(!d)return;det.dataset.filled='1';det.insertAdjacentHTML('beforeend',noteHtml(d)+dayRows(d)+histBtns(d))},true);
$('fTier').innerHTML+= [100,85,60,30,10,0].map(x=>`<option value="${x}">${TIER[x]} (${x})</option>`).join('');
$('fCat').innerHTML+= CATS.map(c=>`<option>${esc(c)}</option>`).join('');
const refilter=()=>{histMax=HIST_STEP;renderHist()};
['fTier','fCat','fPl','fChk'].forEach(id=>$(id).onchange=refilter);
$('fReset').onclick=()=>{$('search').value='';$('fTier').value='';$('fCat').value='';$('fPl').checked=false;$('fChk').checked=false;refilter()};
let searchT=null;$('search').oninput=()=>{clearTimeout(searchT);searchT=setTimeout(refilter,150)};
$('btnRotate').onclick=()=>{funNext=true;renderDash()};
function setHistMode(m){histMode=m;subOn('hist',m);$('histCalWrap').classList.toggle('hidden',m!=='cal');$('histListWrap').classList.toggle('hidden',m==='cal');
  $('histSeg').querySelectorAll('button').forEach(b=>{const on=b.dataset.hm===m;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});renderHist()}
$('histSeg').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.hm!==histMode){const m=b.dataset.hm;if(m==='cal')calYM=null;histMode=m;segOn(b);morph($('histBody'),()=>setHistMode(histMode))}};
const calGo=k=>{calYM+=k;grow($('calGrid'),()=>renderCal(sorted()));slideIn($('calGrid'),k)};$('calPrev').onclick=()=>calGo(-1);$('calNext').onclick=()=>calGo(1);
$('calGrid').onclick=e=>{const c=e.target.closest('[data-open]');if(c)openDay(+c.dataset.open)};
$('calGrid').onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.dataset.open){e.preventDefault();openDay(+e.target.dataset.open)}};
$('histList').onclick=e=>{
  const o=e.target.closest('[data-open]');if(o){openDay(+o.dataset.open);return}
  const b=e.target.closest('[data-del]');if(b&&armDel(b))goneThen(DEMO?null:b.closest('details'),()=>deleteDay(+b.dataset.del));
};

/* ---------- edit, delete, undo ---------- */
let undoSnap=null,toastT=null;
// every change to saved days goes through here, so it can be undone from the toast
function commit(msg,fn,after){if(DEMO){showToast('These are example stats, so nothing can be changed here.',null);return}syncStore();const was=dayTexts();fn();save();renderAll();showToast(msg,dayDiff(was,dayTexts()),after)}
// what a change did, day by day, so Undo puts back only those days and keeps anything saved since in another window
const dayTexts=()=>new Map(store.days.map(d=>[d.day,JSON.stringify(d)]));
const dayDiff=(was,now)=>[...new Set([...was.keys(),...now.keys()])].filter(n=>was.get(n)!==now.get(n)).map(n=>[n,was.get(n)||null]);
function undoDays(diff){syncStore();const m=new Map(store.days.map(d=>[d.day,d]));diff.forEach(([n,s])=>{const d=s&&normDay(JSON.parse(s));if(d)m.set(n,d);else m.delete(n)});store.days=[...m.values()]}
function showToast(msg,snap,after){undoSnap=snap?{snap,after}:null;$('toastTxt').textContent=msg;$('toastUndo').classList.toggle('hidden',!snap);const el=$('toast');el.classList.remove('hidden','fading');replay(el,'viewin');
  clearTimeout(toastT);toastT=setTimeout(hideToast,snap?10000:2500)}
function hideToast(){clearTimeout(toastT);undoSnap=null;fadeHide($('toast'))}
$('toastUndo').onclick=()=>{if(!undoSnap)return;showGains([]);if(undoSnap.fn){const f=undoSnap.fn;undoSnap=null;f();showToast('Undone.',null);return}const u=undoSnap;undoSnap=null;undoDays(u.snap);save();if(u.after)u.after();renderAll();prefillQuick();showToast('Undone.',null)};
// delete asks first: the first tap turns the button into “Tap again to delete” for 4 seconds
function armDel(b){if(b.dataset.armed==='1')return true;const was=b.textContent;b.dataset.armed='1';b.textContent=`${Tap} again to delete`;b.classList.add('b');
  setTimeout(()=>{if(b.isConnected){b.dataset.armed='';b.textContent=was;b.classList.remove('b')}},4000);return false}
function deleteDay(n){const back=!$('v-day').classList.contains('hidden');
  commit(`Day #${n} deleted.`,()=>{store.days=store.days.filter(d=>d.day!==n)},back?()=>{dayOpen=n;showView('day')}:null);
  if(back)showView(lastView||'dash')}
/* ---------- weekly recap and records ---------- */
const weekStart=n=>n-((dateOf(n).getUTCDay()+6)%7);
const fmtShort=n=>dateOf(n).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
function renderRecap(days){
  const tn=todayNum(), ref=tn!=null?tn:days.at(-1).day, lastMon=weekStart(ref)-7;
  const inW=m=>days.filter(d=>d.day>=m&&d.day<m+7), lw=inW(lastMon), pw=inW(lastMon-7);
  $('gRecap').classList.toggle('hidden',!lw.length); if(!lw.length){$('recap').innerHTML='';return}
  $('recapTitle').textContent=`Last week · ${fmtShort(lastMon)} – ${fmtShort(lastMon+6)}`;
  const avg=mean(lw.map(d=>d.total)), top=Math.max(...lw.map(d=>d.total)), topD=lw.filter(d=>d.total===top).map(d=>'#'+d.day);
  const rr=allRounds(lw.filter(d=>d.rounds&&d.rounds.length===7));
  const li=[`Average <b>${r0(avg)}</b> per dive${pw.length?` (${deltaTxt(avg-mean(pw.map(d=>d.total)))} vs the week before)`:''}`,
    `Best dive: <b>${top}</b> <span class="muted">(${sDates(topD)})</span>`];
  if(rr.length){const mp=Math.max(...rr.map(r=>r.p));if(mp>0){const r=rr.find(x=>x.p===mp);li.push(`Best catch: <b>${esc(r.a)}</b> for “${esc(r.q)}” <span class="muted">(${mp}, ${TIER[mp]})</span>`)}
    const by=CATS.map(c=>{const a=rr.filter(r=>r.cat===c);return {c,n:a.length,avg:mean(a.map(r=>r.p))}}).filter(x=>x.n>=2).sort((a,b)=>b.avg-a.avg);
    if(by.length>=2) li.push(`Strongest: <b>${esc(by[0].c)}</b> (${r0(by[0].avg)} avg) · Toughest: <b>${esc(by.at(-1).c)}</b> (${r0(by.at(-1).avg)} avg)`)}
  $('recap').innerHTML=`<ul class="tight" style="margin:0">${li.map(x=>`<li>${x}</li>`).join('')}</ul>`}
/* ---------- badges ---------- */
// pixel creatures, 16×16, one per badge level (own drawings)
const SPR={"Krill":[["#ff4b5c","M2 1h1v1h-1zM3 2h1v1h-1zM8 2h2v1h-2zM4 3h1v1h-1zM7 3h4v1h-4zM5 4h3v1h-3zM9 4h3v1h-3zM4 5h1v1h-1zM6 5h4v1h-4zM11 5h2v1h-2zM3 6h8v1h-8zM12 6h1v1h-1zM2 7h2v1h-2zM6 7h4v1h-4zM11 7h1v1h-1zM13 7h1v1h-1zM10 8h2v1h-2zM13 8h1v1h-1zM10 9h2v1h-2zM9 10h2v1h-2zM12 10h1v1h-1zM7 11h3v1h-3zM11 11h1v1h-1zM5 12h2v1h-2zM8 12h2v1h-2zM4 13h1v1h-1zM6 13h1v1h-1zM8 13h1v1h-1zM3 14h1v1h-1z"],["#b8283a","M8 4h1v1h-1zM10 5h1v1h-1zM11 6h1v1h-1zM12 7h1v1h-1zM12 8h1v1h-1zM12 9h1v1h-1zM11 10h1v1h-1zM10 11h1v1h-1zM7 12h1v1h-1z"],["#10141c","M5 5h1v1h-1z"],["#ff9aa5","M5 7h1v1h-1zM5 8h1v1h-1z"]],"Fish":[["#45c8f0","M6 4h4v1h-4zM4 5h8v1h-8zM3 6h1v1h-1zM5 6h8v1h-8zM2 7h1v1h-1zM5 7h8v1h-8zM2 8h1v1h-1zM5 8h8v1h-8zM2 9h1v1h-1zM6 9h6v1h-6zM3 10h1v1h-1zM7 10h5v1h-5zM4 11h7v1h-7z"],["#1f7fb8","M14 5h1v1h-1zM13 6h2v1h-2zM13 7h2v1h-2zM13 8h2v1h-2zM12 9h3v1h-3zM13 10h2v1h-2zM14 11h1v1h-1zM6 12h3v1h-3z"],["#bff0ff","M4 6h1v1h-1zM4 7h1v1h-1zM3 8h2v1h-2zM3 9h3v1h-3zM4 10h3v1h-3z"],["#10141c","M3 7h1v1h-1z"]],"Squid":[["#ef3b4f","M8 1h1v1h-1zM7 2h3v1h-3zM6 3h5v1h-5zM5 4h2v1h-2zM8 4h4v1h-4zM5 5h4v1h-4zM10 5h2v1h-2zM5 6h7v1h-7zM5 7h1v1h-1zM7 7h3v1h-3zM11 7h1v1h-1zM5 8h7v1h-7zM6 9h5v1h-5zM5 10h1v1h-1zM7 10h1v1h-1zM9 10h1v1h-1zM11 10h1v1h-1zM4 11h1v1h-1zM7 11h1v1h-1zM9 11h1v1h-1zM12 11h1v1h-1zM4 12h1v1h-1zM6 12h1v1h-1zM9 12h1v1h-1zM11 12h1v1h-1zM3 13h1v1h-1zM6 13h1v1h-1zM9 13h1v1h-1zM12 13h1v1h-1zM3 14h1v1h-1zM5 14h1v1h-1zM9 14h1v1h-1zM12 14h1v1h-1zM5 15h1v1h-1zM10 15h1v1h-1z"],["#8f1d2c","M7 4h1v1h-1zM9 5h1v1h-1z"],["#10141c","M6 7h1v1h-1zM10 7h1v1h-1z"]],"Angler":[["#ffe066","M5 2h1v1h-1zM4 3h1v1h-1z"],["#6f86b3","M6 3h1v1h-1zM7 4h1v1h-1zM5 5h6v1h-6zM3 6h10v1h-10zM2 7h3v1h-3zM6 7h7v1h-7zM1 8h11v1h-11zM2 9h1v1h-1zM4 9h1v1h-1zM6 9h1v1h-1zM8 9h4v1h-4zM3 10h1v1h-1zM5 10h1v1h-1zM7 10h5v1h-5zM3 11h10v1h-10zM4 12h8v1h-8z"],["#10141c","M5 7h1v1h-1z"],["#41537d","M13 7h1v1h-1zM12 8h3v1h-3zM12 9h3v1h-3zM12 10h2v1h-2zM14 11h1v1h-1zM6 13h3v1h-3z"],["#e9eef5","M1 9h1v1h-1zM3 9h1v1h-1zM5 9h1v1h-1zM7 9h1v1h-1zM2 10h1v1h-1zM4 10h1v1h-1zM6 10h1v1h-1z"]],"Mantis":[["#3fd08a","M2 2h1v1h-1zM3 3h1v1h-1zM9 3h2v1h-2zM4 4h1v1h-1zM7 4h2v1h-2zM10 4h2v1h-2zM5 5h6v1h-6zM12 5h1v1h-1zM4 6h1v1h-1zM6 6h2v1h-2zM11 6h2v1h-2zM4 7h9v1h-9zM3 8h2v1h-2zM6 8h2v1h-2zM12 8h2v1h-2zM3 9h1v1h-1zM6 9h1v1h-1zM10 9h3v1h-3zM14 9h1v1h-1zM10 10h3v1h-3zM9 11h3v1h-3zM7 12h3v1h-3zM11 12h1v1h-1zM5 13h2v1h-2zM8 13h2v1h-2zM4 14h1v1h-1zM6 14h1v1h-1zM8 14h1v1h-1z"],["#1d8a55","M9 4h1v1h-1zM11 5h1v1h-1zM13 6h1v1h-1zM13 7h1v1h-1zM14 8h1v1h-1zM13 9h1v1h-1zM13 10h1v1h-1zM12 11h1v1h-1zM10 12h1v1h-1zM7 13h1v1h-1z"],["#10141c","M5 6h1v1h-1z"],["#ffb347","M8 6h3v1h-3zM9 8h3v1h-3z"]],"Ammonite":[["#8c6a43","M6 3h5v1h-5zM4 4h2v1h-2zM10 4h3v1h-3zM3 5h1v1h-1zM7 5h3v1h-3zM13 5h1v1h-1zM3 6h1v1h-1zM6 6h1v1h-1zM11 6h1v1h-1zM14 6h1v1h-1zM2 7h1v1h-1zM5 7h1v1h-1zM8 7h1v1h-1zM10 7h1v1h-1zM14 7h1v1h-1zM2 8h1v1h-1zM5 8h1v1h-1zM8 8h1v1h-1zM11 8h1v1h-1zM14 8h1v1h-1zM2 9h1v1h-1zM5 9h1v1h-1zM10 9h1v1h-1zM14 9h1v1h-1zM3 10h1v1h-1zM6 10h5v1h-5zM13 10h1v1h-1zM3 11h1v1h-1zM12 11h1v1h-1zM4 12h2v1h-2zM10 12h2v1h-2zM6 13h4v1h-4z"],["#d9b98c","M6 4h4v1h-4zM4 5h2v1h-2zM11 5h2v1h-2zM4 6h1v1h-1zM7 6h3v1h-3zM13 6h1v1h-1zM3 7h1v1h-1zM6 7h1v1h-1zM9 7h1v1h-1zM12 7h1v1h-1zM3 8h1v1h-1zM6 8h1v1h-1zM9 8h1v1h-1zM12 8h1v1h-1zM3 9h1v1h-1zM6 9h2v1h-2zM11 9h1v1h-1zM13 9h1v1h-1zM4 10h1v1h-1zM12 10h1v1h-1zM4 11h8v1h-8zM6 12h4v1h-4z"]],"Crystal":[["#c58cff","M2 1h1v1h-1zM3 2h1v1h-1zM4 3h1v1h-1zM8 5h1v1h-1zM5 7h1v1h-1zM8 7h1v1h-1zM5 8h1v1h-1zM11 9h1v1h-1zM11 11h1v1h-1z"],["#f2f5ff","M8 2h2v1h-2zM7 3h2v1h-2zM10 3h1v1h-1zM5 4h5v1h-5zM11 4h1v1h-1zM4 5h1v1h-1zM6 5h2v1h-2zM9 5h2v1h-2zM12 5h1v1h-1zM3 6h8v1h-8zM12 6h1v1h-1zM2 7h2v1h-2zM6 7h2v1h-2zM9 7h1v1h-1zM11 7h1v1h-1zM13 7h1v1h-1zM10 8h2v1h-2zM13 8h1v1h-1zM10 9h1v1h-1zM9 10h2v1h-2zM12 10h1v1h-1zM7 11h3v1h-3zM5 12h2v1h-2zM8 12h2v1h-2zM4 13h1v1h-1zM6 13h1v1h-1zM8 13h1v1h-1zM3 14h1v1h-1z"],["#b9c3e0","M9 3h1v1h-1zM10 4h1v1h-1zM11 5h1v1h-1zM11 6h1v1h-1zM12 7h1v1h-1zM12 8h1v1h-1zM12 9h1v1h-1zM11 10h1v1h-1zM10 11h1v1h-1zM7 12h1v1h-1z"],["#ff5050","M5 5h1v1h-1z"]],"Leviathan":[["#173d52","M9 2h2v1h-2zM12 3h1v1h-1zM13 4h1v1h-1zM14 5h1v1h-1zM4 12h1v1h-1zM11 12h2v1h-2zM7 13h4v1h-4zM13 13h1v1h-1zM13 14h1v1h-1z"],["#2b6f8f","M6 3h6v1h-6zM4 4h9v1h-9zM3 5h2v1h-2zM6 5h8v1h-8zM2 6h8v1h-8zM11 6h4v1h-4zM1 7h3v1h-3zM6 7h1v1h-1zM8 7h1v1h-1zM11 7h4v1h-4zM1 8h2v1h-2zM13 8h2v1h-2zM1 9h3v1h-3zM6 9h1v1h-1zM8 9h1v1h-1zM11 9h4v1h-4zM2 10h8v1h-8zM11 10h4v1h-4zM3 11h11v1h-11zM5 12h6v1h-6z"],["#10141c","M5 5h1v1h-1z"],["#7fe0c8","M10 6h1v1h-1zM10 10h1v1h-1z"],["#e9eef5","M5 7h1v1h-1zM7 7h1v1h-1zM9 7h1v1h-1zM5 9h1v1h-1zM7 9h1v1h-1zM9 9h1v1h-1z"]]};
// one icon per secret badge, 16×16 (own drawings)
Object.assign(SPR,{"s:hattrick":[["#ffffff","M4 0h1v1h-1zM9 0h1v1h-1zM3 1h1v1h-1zM5 1h1v1h-1zM8 1h1v1h-1zM10 1h1v1h-1zM3 2h1v1h-1zM5 2h1v1h-1zM8 2h1v1h-1zM10 2h1v1h-1zM3 3h1v1h-1zM5 3h4v1h-4zM10 3h1v1h-1zM4 4h6v1h-6zM4 5h1v1h-1zM6 5h2v1h-2zM9 5h1v1h-1zM4 6h2v1h-2zM8 6h2v1h-2z"],["#ff9aa5","M4 1h1v1h-1zM9 1h1v1h-1zM4 2h1v1h-1zM9 2h1v1h-1zM4 3h1v1h-1zM9 3h1v1h-1zM6 6h2v1h-2z"],["#10141c","M5 5h1v1h-1zM8 5h1v1h-1z"],["#ffe066","M13 5h1v1h-1zM12 6h3v1h-3zM13 7h1v1h-1z"],["#4d608a","M0 7h12v1h-12zM2 9h8v1h-8zM2 11h8v1h-8zM2 12h8v1h-8zM2 13h8v1h-8z"],["#2c3957","M0 8h12v1h-12zM10 9h1v1h-1zM10 11h1v1h-1zM10 12h1v1h-1zM10 13h1v1h-1zM2 14h9v1h-9z"],["#ff4b5c","M2 10h8v1h-8z"],["#b8283a","M10 10h1v1h-1z"]],"s:top1":[["#ff4b5c","M7 1h1v1h-1zM6 2h3v1h-3zM3 10h1v1h-1zM11 10h1v1h-1z"],["#ffe066","M7 3h1v1h-1zM7 4h1v1h-1zM1 5h1v1h-1zM6 5h3v1h-3zM13 5h1v1h-1zM1 6h2v1h-2zM6 6h3v1h-3zM12 6h2v1h-2zM1 7h3v1h-3zM5 7h5v1h-5zM11 7h3v1h-3zM1 8h13v1h-13zM1 9h13v1h-13zM1 10h2v1h-2zM4 10h3v1h-3zM8 10h3v1h-3zM12 10h2v1h-2zM1 11h13v1h-13zM1 13h13v1h-13z"],["#45c8f0","M1 4h1v1h-1zM13 4h1v1h-1zM7 10h1v1h-1z"],["#c99a1e","M1 12h13v1h-13z"]],"s:twins":[["#3fd08a","M9 1h3v1h-3zM7 2h3v1h-3zM11 2h2v1h-2zM7 3h2v1h-2zM10 3h2v1h-2z"],["#1d8a55","M10 2h1v1h-1zM6 3h1v1h-1zM9 3h1v1h-1zM6 4h1v1h-1zM8 4h2v1h-2zM5 5h1v1h-1zM9 5h1v1h-1zM4 6h1v1h-1zM10 6h1v1h-1zM4 7h1v1h-1zM10 7h1v1h-1zM4 8h1v1h-1zM10 8h1v1h-1z"],["#ff4b5c","M2 8h2v1h-2zM5 8h2v1h-2zM9 8h1v1h-1zM11 8h2v1h-2zM1 9h6v1h-6zM8 9h5v1h-5zM1 10h1v1h-1zM4 10h3v1h-3zM8 10h1v1h-1zM11 10h2v1h-2zM1 11h1v1h-1zM3 11h4v1h-4zM8 11h1v1h-1zM10 11h3v1h-3zM1 12h6v1h-6zM8 12h5v1h-5zM1 13h5v1h-5zM8 13h4v1h-4zM2 14h3v1h-3zM9 14h2v1h-2z"],["#b8283a","M7 9h1v1h-1zM13 9h1v1h-1zM7 10h1v1h-1zM13 10h1v1h-1zM7 11h1v1h-1zM13 11h1v1h-1zM7 12h1v1h-1zM13 12h1v1h-1zM6 13h2v1h-2zM12 13h2v1h-2zM5 14h2v1h-2zM11 14h2v1h-2z"],["#ffffff","M2 10h1v1h-1zM9 10h1v1h-1zM2 11h1v1h-1zM9 11h1v1h-1z"],["#ff9aa5","M3 10h1v1h-1zM10 10h1v1h-1z"]],"s:fullhouse":[["#ff4b5c","M7 1h2v1h-2zM6 2h4v1h-4zM5 3h6v1h-6zM4 4h8v1h-8zM3 5h10v1h-10zM2 6h12v1h-12z"],["#8c6a43","M11 1h2v1h-2zM11 2h2v1h-2zM11 3h2v1h-2zM12 4h1v1h-1zM7 10h2v1h-2zM7 11h2v1h-2zM7 12h1v1h-1zM7 13h2v1h-2z"],["#b8283a","M1 7h14v1h-14z"],["#d9b98c","M2 8h12v1h-12zM2 9h1v1h-1zM5 9h5v1h-5zM12 9h2v1h-2zM2 10h1v1h-1zM5 10h2v1h-2zM9 10h1v1h-1zM12 10h2v1h-2zM2 11h5v1h-5zM9 11h5v1h-5zM2 12h5v1h-5zM9 12h5v1h-5zM2 13h5v1h-5zM9 13h5v1h-5z"],["#ffe066","M3 9h2v1h-2zM10 9h2v1h-2zM3 10h2v1h-2zM10 10h2v1h-2zM8 12h1v1h-1z"],["#1d8a55","M1 14h14v1h-14z"]],"s:comeback":[["#ffb347","M2 0h2v1h-2zM1 1h1v1h-1zM4 1h1v1h-1zM1 2h2v1h-2zM5 2h1v1h-1zM2 3h2v1h-2zM6 3h1v1h-1zM3 4h6v1h-6zM4 5h3v1h-3zM8 5h2v1h-2zM5 6h2v1h-2zM9 6h2v1h-2zM6 7h3v1h-3zM10 7h2v1h-2zM7 8h4v1h-4zM12 8h1v1h-1zM8 9h6v1h-6zM7 10h6v1h-6zM5 11h5v1h-5zM2 12h3v1h-3zM7 12h1v1h-1zM2 13h1v1h-1zM5 13h2v1h-2z"],["#bff0ff","M9 0h1v1h-1zM10 1h1v1h-1zM11 2h1v1h-1zM11 3h1v1h-1zM11 4h1v1h-1zM1 11h1v1h-1zM11 13h1v1h-1zM10 14h1v1h-1z"],["#ffffff","M2 1h2v1h-2zM3 2h2v1h-2zM4 3h2v1h-2zM5 12h2v1h-2zM3 13h2v1h-2z"],["#d9722b","M1 3h1v1h-1zM2 4h1v1h-1zM3 5h1v1h-1zM4 6h1v1h-1zM5 7h1v1h-1zM6 8h1v1h-1zM7 9h1v1h-1zM6 10h1v1h-1zM13 10h1v1h-1zM4 11h1v1h-1zM10 11h2v1h-2zM8 12h2v1h-2zM7 13h1v1h-1zM3 14h4v1h-4z"],["#b8283a","M7 5h1v1h-1zM7 6h2v1h-2zM9 7h1v1h-1zM11 8h1v1h-1z"]],"s:escape":[["#ffe066","M4 1h4v1h-4zM3 2h6v1h-6zM2 3h2v1h-2zM8 3h2v1h-2zM2 4h2v1h-2zM8 4h2v1h-2zM2 5h2v1h-2zM8 5h2v1h-2zM2 6h2v1h-2zM8 6h2v1h-2zM3 7h7v1h-7zM4 8h7v1h-7zM8 9h3v1h-3zM9 10h3v1h-3zM9 11h4v1h-4zM8 12h2v1h-2zM11 12h3v1h-3zM9 13h2v1h-2zM12 13h2v1h-2zM10 14h1v1h-1z"],["#c99a1e","M4 3h1v1h-1zM7 3h1v1h-1zM4 6h1v1h-1zM7 6h1v1h-1zM6 9h1v1h-1z"]],"s:strong":[["#8c6a43","M2 1h1v1h-1zM2 2h1v1h-1zM2 3h1v1h-1zM2 4h1v1h-1zM2 5h1v1h-1zM2 6h1v1h-1zM2 7h1v1h-1zM2 8h1v1h-1zM2 9h1v1h-1zM2 10h1v1h-1zM2 11h1v1h-1zM2 12h1v1h-1zM2 13h1v1h-1zM1 14h2v1h-2z"],["#d9b98c","M3 1h1v1h-1zM3 10h1v1h-1zM3 11h1v1h-1zM3 12h1v1h-1zM3 13h1v1h-1zM3 14h2v1h-2z"],["#ffffff","M3 2h2v1h-2zM7 2h2v1h-2zM11 2h2v1h-2zM3 3h2v1h-2zM7 3h2v1h-2zM11 3h2v1h-2zM5 4h2v1h-2zM9 4h2v1h-2zM5 5h2v1h-2zM9 5h2v1h-2zM3 6h2v1h-2zM7 6h2v1h-2zM11 6h2v1h-2zM3 7h2v1h-2zM7 7h2v1h-2zM11 7h2v1h-2zM5 8h2v1h-2zM9 8h2v1h-2zM5 9h2v1h-2zM9 9h2v1h-2z"],["#10141c","M5 2h2v1h-2zM9 2h2v1h-2zM5 3h2v1h-2zM9 3h2v1h-2zM3 4h2v1h-2zM7 4h2v1h-2zM11 4h2v1h-2zM3 5h2v1h-2zM7 5h2v1h-2zM11 5h2v1h-2zM5 6h2v1h-2zM9 6h2v1h-2zM5 7h2v1h-2zM9 7h2v1h-2zM3 8h2v1h-2zM7 8h2v1h-2zM11 8h2v1h-2zM3 9h2v1h-2zM7 9h2v1h-2zM11 9h2v1h-2z"],["#2c3957","M13 2h1v1h-1zM13 3h1v1h-1zM13 4h1v1h-1zM13 5h1v1h-1zM13 6h1v1h-1zM13 7h1v1h-1zM13 8h1v1h-1zM13 9h1v1h-1z"]],"s:flying":[["#ff4b5c","M11 0h4v1h-4zM11 1h4v1h-4zM12 2h3v1h-3zM13 3h2v1h-2zM2 5h2v1h-2zM1 6h3v1h-3zM1 7h2v1h-2zM1 8h1v1h-1zM8 11h3v1h-3zM8 12h3v1h-3zM8 13h2v1h-2zM8 14h1v1h-1z"],["#ffffff","M9 1h2v1h-2zM8 2h4v1h-4zM7 3h6v1h-6zM6 4h3v1h-3zM11 4h3v1h-3zM5 5h3v1h-3zM12 5h2v1h-2zM4 6h4v1h-4zM12 6h1v1h-1zM3 7h6v1h-6zM11 7h2v1h-2zM3 8h9v1h-9zM4 9h7v1h-7zM5 10h5v1h-5zM6 11h2v1h-2z"],["#1f7fb8","M9 4h2v1h-2zM8 5h1v1h-1zM11 5h1v1h-1zM8 6h1v1h-1zM11 6h1v1h-1zM9 7h2v1h-2z"],["#45c8f0","M9 5h2v1h-2zM9 6h2v1h-2z"],["#9aa8bd","M3 9h1v1h-1zM4 10h1v1h-1zM5 11h1v1h-1zM6 12h1v1h-1z"],["#ffb347","M2 10h1v1h-1zM1 11h1v1h-1zM3 11h1v1h-1zM2 12h1v1h-1zM0 13h1v1h-1zM3 13h1v1h-1zM1 14h2v1h-2zM0 15h1v1h-1z"],["#ffe066","M2 11h1v1h-1zM1 12h1v1h-1zM3 12h1v1h-1zM1 13h2v1h-2z"]],"s:sandwich":[["#d9b98c","M4 2h8v1h-8zM2 3h2v1h-2zM5 3h2v1h-2zM8 3h2v1h-2zM11 3h3v1h-3zM1 4h14v1h-14zM1 5h14v1h-14zM1 11h14v1h-14zM2 12h12v1h-12z"],["#ffe066","M4 3h1v1h-1zM7 3h1v1h-1zM10 3h1v1h-1zM1 9h14v1h-14zM7 10h2v1h-2z"],["#3fd08a","M1 6h2v1h-2zM4 6h3v1h-3zM8 6h3v1h-3zM12 6h3v1h-3zM1 7h1v1h-1zM3 7h2v1h-2zM6 7h3v1h-3zM10 7h2v1h-2zM13 7h2v1h-2z"],["#1d8a55","M3 6h1v1h-1zM7 6h1v1h-1zM11 6h1v1h-1z"],["#ff4b5c","M1 8h14v1h-14z"],["#b8283a","M2 10h5v1h-5zM9 10h5v1h-5z"],["#8c6a43","M1 12h1v1h-1zM14 12h1v1h-1zM2 13h12v1h-12z"]],"s:bell":[["#c99a1e","M7 1h1v1h-1zM6 2h1v1h-1zM8 2h1v1h-1zM10 4h1v1h-1zM10 5h1v1h-1zM10 6h1v1h-1zM10 7h1v1h-1zM10 8h1v1h-1zM11 9h1v1h-1zM11 10h1v1h-1zM12 11h1v1h-1zM2 12h11v1h-11z"],["#ffe066","M7 2h1v1h-1zM5 3h5v1h-5zM4 4h1v1h-1zM6 4h4v1h-4zM4 5h1v1h-1zM6 5h4v1h-4zM4 6h1v1h-1zM6 6h4v1h-4zM4 7h1v1h-1zM6 7h4v1h-4zM4 8h6v1h-6zM3 9h8v1h-8zM3 10h8v1h-8zM2 11h10v1h-10z"],["#ffffff","M5 4h1v1h-1zM5 5h1v1h-1zM5 6h1v1h-1zM5 7h1v1h-1z"],["#45c8f0","M0 6h1v1h-1zM14 6h1v1h-1zM1 7h1v1h-1zM13 7h1v1h-1zM0 8h1v1h-1zM14 8h1v1h-1z"],["#d9722b","M6 13h3v1h-3zM7 14h1v1h-1z"]],"s:coaster":[["#45c8f0","M10 0h2v1h-2zM8 1h2v1h-2zM12 1h2v1h-2zM8 2h6v1h-6z"],["#ffe066","M10 1h2v1h-2z"],["#ff4b5c","M3 2h2v1h-2zM2 3h1v1h-1zM5 3h1v1h-1zM2 4h1v1h-1zM6 4h1v1h-1zM8 4h6v1h-6zM1 5h1v1h-1zM6 5h2v1h-2zM14 5h1v1h-1zM1 6h1v1h-1zM14 6h1v1h-1zM0 7h1v1h-1zM15 7h1v1h-1zM0 8h1v1h-1zM15 8h1v1h-1z"],["#ffb347","M9 3h2v1h-2zM12 3h2v1h-2z"],["#9aa8bd","M3 5h1v1h-1zM11 5h1v1h-1zM3 6h1v1h-1zM7 6h1v1h-1zM11 6h1v1h-1zM3 7h1v1h-1zM7 7h1v1h-1zM11 7h1v1h-1zM3 8h1v1h-1zM7 8h1v1h-1zM11 8h1v1h-1zM3 9h1v1h-1zM7 9h1v1h-1zM11 9h1v1h-1zM1 10h13v1h-13zM3 11h1v1h-1zM7 11h1v1h-1zM11 11h1v1h-1zM3 12h1v1h-1zM7 12h1v1h-1zM11 12h1v1h-1zM3 13h1v1h-1zM7 13h1v1h-1zM11 13h1v1h-1z"],["#5c6b84","M0 14h16v1h-16z"]],"s:stuck":[["#5c6b84","M5 0h6v1h-6zM3 1h2v1h-2zM11 1h2v1h-2zM2 2h1v1h-1zM13 2h1v1h-1zM2 3h1v1h-1zM13 3h1v1h-1zM1 4h1v1h-1zM14 4h1v1h-1zM0 5h1v1h-1zM15 5h1v1h-1zM0 6h1v1h-1zM15 6h1v1h-1zM0 7h1v1h-1zM15 7h1v1h-1zM0 8h1v1h-1zM15 8h1v1h-1zM0 9h1v1h-1zM15 9h1v1h-1zM0 10h1v1h-1zM15 10h1v1h-1zM1 11h1v1h-1zM14 11h1v1h-1zM2 12h1v1h-1zM13 12h1v1h-1zM2 13h1v1h-1zM13 13h1v1h-1zM3 14h2v1h-2zM11 14h2v1h-2zM5 15h6v1h-6z"],["#4d608a","M5 1h6v1h-6zM3 2h2v1h-2zM11 2h2v1h-2zM3 3h1v1h-1zM5 3h6v1h-6zM12 3h1v1h-1zM2 4h1v1h-1zM4 4h1v1h-1zM11 4h1v1h-1zM13 4h1v1h-1zM1 5h1v1h-1zM3 5h1v1h-1zM12 5h1v1h-1zM14 5h1v1h-1zM1 6h1v1h-1zM3 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM1 7h1v1h-1zM3 7h1v1h-1zM12 7h1v1h-1zM14 7h1v1h-1zM1 8h1v1h-1zM3 8h1v1h-1zM12 8h1v1h-1zM14 8h1v1h-1zM1 9h1v1h-1zM3 9h1v1h-1zM12 9h1v1h-1zM14 9h1v1h-1zM1 10h1v1h-1zM3 10h1v1h-1zM12 10h1v1h-1zM14 10h1v1h-1zM2 11h1v1h-1zM4 11h1v1h-1zM11 11h1v1h-1zM13 11h1v1h-1zM3 12h1v1h-1zM5 12h6v1h-6zM12 12h1v1h-1zM3 13h2v1h-2zM11 13h2v1h-2zM5 14h6v1h-6z"],["#2c3957","M5 2h6v1h-6zM4 3h1v1h-1zM11 3h1v1h-1zM3 4h1v1h-1zM5 4h6v1h-6zM12 4h1v1h-1zM2 5h1v1h-1zM4 5h2v1h-2zM10 5h2v1h-2zM13 5h1v1h-1zM2 6h1v1h-1zM4 6h1v1h-1zM11 6h1v1h-1zM13 6h1v1h-1zM2 7h1v1h-1zM4 7h1v1h-1zM11 7h1v1h-1zM13 7h1v1h-1zM2 8h1v1h-1zM4 8h1v1h-1zM11 8h1v1h-1zM13 8h1v1h-1zM2 9h1v1h-1zM4 9h1v1h-1zM11 9h1v1h-1zM13 9h1v1h-1zM2 10h1v1h-1zM4 10h2v1h-2zM10 10h2v1h-2zM13 10h1v1h-1zM3 11h1v1h-1zM5 11h6v1h-6zM12 11h1v1h-1zM4 12h1v1h-1zM11 12h1v1h-1zM5 13h6v1h-6z"],["#ff4b5c","M6 5h4v1h-4zM5 6h6v1h-6zM5 7h2v1h-2zM9 7h2v1h-2zM5 8h2v1h-2zM9 8h2v1h-2zM5 9h6v1h-6zM6 10h4v1h-4z"],["#ffffff","M7 7h2v1h-2zM7 8h2v1h-2z"]],"s:snake":[["#ffffff","M0 1h8v1h-8zM0 2h8v1h-8zM0 3h8v1h-8zM0 4h3v1h-3zM5 4h3v1h-3zM0 5h3v1h-3zM5 5h3v1h-3zM0 6h14v1h-14zM0 7h14v1h-14zM5 8h9v1h-9zM5 9h9v1h-9zM5 10h4v1h-4zM11 10h3v1h-3zM5 11h4v1h-4zM11 11h3v1h-3zM5 12h9v1h-9zM5 13h9v1h-9z"],["#9aa8bd","M8 2h1v1h-1zM8 3h1v1h-1zM8 4h1v1h-1zM8 5h1v1h-1zM14 7h1v1h-1zM1 8h4v1h-4zM14 8h1v1h-1zM14 9h1v1h-1zM14 10h1v1h-1zM14 11h1v1h-1zM14 12h1v1h-1zM14 13h1v1h-1zM6 14h9v1h-9z"],["#10141c","M3 4h2v1h-2zM3 5h2v1h-2zM9 10h2v1h-2zM9 11h2v1h-2z"]],"s:double":[["#ff9aa5","M7 0h3v1h-3zM5 1h7v1h-7zM4 2h2v1h-2zM7 2h6v1h-6zM4 3h9v1h-9zM4 4h7v1h-7zM12 4h1v1h-1z"],["#ffffff","M6 2h1v1h-1zM4 6h1v1h-1z"],["#b8283a","M11 4h1v1h-1z"],["#e9eef5","M3 5h10v1h-10zM2 6h2v1h-2zM5 6h9v1h-9zM2 7h9v1h-9zM12 7h2v1h-2zM2 8h11v1h-11z"],["#8c6a43","M11 7h1v1h-1zM3 9h10v1h-10z"],["#9aa8bd","M13 8h1v1h-1z"],["#ffb347","M4 10h1v1h-1zM6 10h2v1h-2zM9 10h2v1h-2zM4 11h3v1h-3zM8 11h2v1h-2zM11 11h1v1h-1zM6 12h2v1h-2zM9 12h2v1h-2zM6 13h1v1h-1zM8 13h2v1h-2zM7 14h1v1h-1z"],["#d9722b","M5 10h1v1h-1zM8 10h1v1h-1zM11 10h1v1h-1zM7 11h1v1h-1zM10 11h1v1h-1zM5 12h1v1h-1zM8 12h1v1h-1zM7 13h1v1h-1zM8 14h1v1h-1zM8 15h1v1h-1z"]],"s:phoenix":[["#ff4b5c","M7 0h1v1h-1zM6 1h2v1h-2zM0 2h1v1h-1zM6 2h1v1h-1zM8 2h1v1h-1zM14 2h1v1h-1zM0 3h2v1h-2zM5 3h1v1h-1zM13 3h2v1h-2zM0 4h3v1h-3zM5 4h1v1h-1zM9 4h1v1h-1zM12 4h3v1h-3zM0 5h1v1h-1zM2 5h2v1h-2zM5 5h1v1h-1zM11 5h2v1h-2zM14 5h1v1h-1zM0 6h1v1h-1zM3 6h2v1h-2zM11 6h1v1h-1zM14 6h1v1h-1zM1 7h1v1h-1zM5 7h1v1h-1zM9 7h2v1h-2zM14 7h1v1h-1zM1 8h1v1h-1zM13 8h1v1h-1zM2 9h1v1h-1zM13 9h1v1h-1zM3 10h1v1h-1zM12 10h1v1h-1zM4 11h1v1h-1zM11 11h1v1h-1zM5 12h1v1h-1zM9 12h1v1h-1zM4 13h2v1h-2zM10 13h1v1h-1zM3 14h2v1h-2zM7 14h1v1h-1zM11 14h1v1h-1zM6 15h1v1h-1zM9 15h1v1h-1z"],["#ffb347","M7 2h1v1h-1zM6 3h3v1h-3zM6 4h1v1h-1zM8 4h1v1h-1zM1 5h1v1h-1zM8 5h1v1h-1zM13 5h1v1h-1zM1 6h2v1h-2zM6 6h1v1h-1zM9 6h1v1h-1zM12 6h2v1h-2zM2 7h1v1h-1zM4 7h1v1h-1zM6 7h3v1h-3zM11 7h1v1h-1zM13 7h1v1h-1zM2 8h2v1h-2zM5 8h5v1h-5zM11 8h2v1h-2zM3 9h2v1h-2zM6 9h1v1h-1zM9 9h1v1h-1zM11 9h2v1h-2zM4 10h2v1h-2zM10 10h2v1h-2zM5 11h2v1h-2zM9 11h2v1h-2zM6 12h3v1h-3zM7 13h2v1h-2zM8 14h1v1h-1z"],["#ffe066","M7 4h1v1h-1zM7 5h1v1h-1zM7 6h2v1h-2zM3 7h1v1h-1zM12 7h1v1h-1zM4 8h1v1h-1zM10 8h1v1h-1zM5 9h1v1h-1zM7 9h2v1h-2zM10 9h1v1h-1zM6 10h4v1h-4zM7 11h2v1h-2z"],["#10141c","M6 5h1v1h-1z"]],"s:bullseye":[["#ff4b5c","M5 0h6v1h-6zM3 1h9v1h-9zM2 2h2v1h-2zM2 3h1v1h-1zM12 3h1v1h-1zM1 4h1v1h-1zM5 4h4v1h-4zM13 4h1v1h-1zM0 5h2v1h-2zM4 5h4v1h-4zM9 5h2v1h-2zM13 5h2v1h-2zM0 6h1v1h-1zM3 6h3v1h-3zM9 6h3v1h-3zM14 6h1v1h-1zM0 7h1v1h-1zM3 7h2v1h-2zM10 7h2v1h-2zM14 7h1v1h-1zM0 8h1v1h-1zM3 8h2v1h-2zM10 8h2v1h-2zM14 8h1v1h-1zM0 9h1v1h-1zM3 9h3v1h-3zM9 9h3v1h-3zM14 9h1v1h-1zM0 10h2v1h-2zM4 10h7v1h-7zM13 10h2v1h-2zM1 11h1v1h-1zM5 11h5v1h-5zM13 11h1v1h-1zM2 12h1v1h-1zM12 12h1v1h-1zM2 13h2v1h-2zM11 13h2v1h-2zM3 14h9v1h-9zM5 15h5v1h-5z"],["#45c8f0","M13 0h1v1h-1zM12 1h2v1h-2zM11 2h1v1h-1zM13 2h2v1h-2zM10 3h1v1h-1zM13 3h1v1h-1zM9 4h1v1h-1zM8 5h1v1h-1zM7 6h1v1h-1z"],["#ffe066","M14 0h1v1h-1zM14 1h2v1h-2zM12 2h1v1h-1z"],["#ffffff","M4 2h7v1h-7zM3 3h7v1h-7zM11 3h1v1h-1zM2 4h3v1h-3zM10 4h3v1h-3zM2 5h2v1h-2zM11 5h2v1h-2zM1 6h2v1h-2zM6 6h1v1h-1zM8 6h1v1h-1zM12 6h2v1h-2zM1 7h2v1h-2zM5 7h5v1h-5zM12 7h2v1h-2zM1 8h2v1h-2zM5 8h5v1h-5zM12 8h2v1h-2zM1 9h2v1h-2zM6 9h3v1h-3zM12 9h2v1h-2zM2 10h2v1h-2zM11 10h2v1h-2zM2 11h3v1h-3zM10 11h3v1h-3zM3 12h9v1h-9zM4 13h7v1h-7z"]],"s:friday":[["#4d608a","M13 0h1v1h-1zM0 1h1v1h-1zM5 1h1v1h-1zM13 1h2v1h-2zM0 2h2v1h-2zM4 2h2v1h-2zM14 2h1v1h-1zM0 3h6v1h-6zM14 3h1v1h-1zM0 4h1v1h-1zM2 4h2v1h-2zM5 4h1v1h-1zM13 4h2v1h-2zM0 5h1v1h-1zM2 5h2v1h-2zM5 5h1v1h-1zM12 5h2v1h-2zM0 6h2v1h-2zM4 6h2v1h-2zM11 6h2v1h-2zM1 7h4v1h-4zM6 7h7v1h-7zM2 8h10v1h-10zM2 9h10v1h-10zM2 10h10v1h-10zM2 11h2v1h-2zM5 11h4v1h-4zM10 11h2v1h-2zM2 12h2v1h-2zM5 12h1v1h-1zM8 12h1v1h-1zM10 12h2v1h-2zM2 13h2v1h-2zM5 13h1v1h-1zM8 13h1v1h-1zM10 13h2v1h-2z"],["#ffe066","M1 4h1v1h-1zM4 4h1v1h-1z"],["#10141c","M1 5h1v1h-1zM4 5h1v1h-1z"],["#ff9aa5","M2 6h2v1h-2z"],["#2c3957","M2 14h2v1h-2zM5 14h1v1h-1zM8 14h1v1h-1zM10 14h2v1h-2z"]],"s:needle":[["#bff0ff","M13 1h1v1h-1zM12 2h1v1h-1zM13 3h1v1h-1z"],["#ffffff","M14 1h1v1h-1zM14 2h1v1h-1zM12 3h1v1h-1zM11 4h1v1h-1zM10 5h1v1h-1zM9 6h1v1h-1zM8 7h1v1h-1zM7 8h1v1h-1zM6 9h1v1h-1zM5 10h1v1h-1zM4 11h1v1h-1zM3 12h1v1h-1z"],["#ffe066","M6 5h1v1h-1zM4 6h2v1h-2zM7 6h1v1h-1zM10 6h1v1h-1zM3 7h1v1h-1zM5 7h3v1h-3zM9 7h1v1h-1zM11 7h1v1h-1zM3 8h2v1h-2zM6 8h1v1h-1zM8 8h4v1h-4zM2 9h1v1h-1zM4 9h2v1h-2zM7 9h2v1h-2zM10 9h2v1h-2zM2 10h3v1h-3zM6 10h1v1h-1zM8 10h5v1h-5zM1 11h1v1h-1zM3 11h1v1h-1zM5 11h4v1h-4zM10 11h1v1h-1zM12 11h2v1h-2zM1 12h2v1h-2zM4 12h1v1h-1zM6 12h1v1h-1zM8 12h4v1h-4zM13 12h1v1h-1zM2 13h4v1h-4zM7 13h3v1h-3zM11 13h2v1h-2z"],["#ffb347","M6 6h1v1h-1zM4 7h1v1h-1zM10 7h1v1h-1zM5 8h1v1h-1zM3 9h1v1h-1zM9 9h1v1h-1zM12 9h1v1h-1zM7 10h1v1h-1zM2 11h1v1h-1zM9 11h1v1h-1zM11 11h1v1h-1zM5 12h1v1h-1zM7 12h1v1h-1zM12 12h1v1h-1z"],["#d9722b","M1 13h1v1h-1zM6 13h1v1h-1zM10 13h1v1h-1zM13 13h1v1h-1zM1 14h13v1h-13z"]],"s:mirror":[["#c99a1e","M5 0h5v1h-5zM3 1h2v1h-2zM10 1h2v1h-2zM2 2h1v1h-1zM12 2h1v1h-1zM2 3h1v1h-1zM12 3h1v1h-1zM1 4h1v1h-1zM13 4h1v1h-1zM1 5h1v1h-1zM13 5h1v1h-1zM1 6h1v1h-1zM13 6h1v1h-1zM1 7h1v1h-1zM13 7h1v1h-1zM2 8h1v1h-1zM12 8h1v1h-1zM2 9h1v1h-1zM12 9h1v1h-1zM3 10h2v1h-2zM10 10h2v1h-2zM5 11h5v1h-5zM6 12h1v1h-1zM8 12h1v1h-1zM6 13h1v1h-1zM8 13h1v1h-1zM6 14h1v1h-1zM8 14h1v1h-1zM7 15h1v1h-1z"],["#bff0ff","M5 1h5v1h-5zM3 2h6v1h-6zM10 2h2v1h-2zM3 3h5v1h-5zM9 3h3v1h-3zM2 4h5v1h-5zM8 4h2v1h-2zM11 4h2v1h-2zM2 5h4v1h-4zM7 5h2v1h-2zM10 5h3v1h-3zM2 6h3v1h-3zM6 6h2v1h-2zM9 6h4v1h-4zM2 7h10v1h-10zM3 8h7v1h-7zM3 9h6v1h-6z"],["#ffffff","M9 2h1v1h-1zM8 3h1v1h-1zM7 4h1v1h-1zM10 4h1v1h-1zM6 5h1v1h-1zM9 5h1v1h-1zM5 6h1v1h-1zM8 6h1v1h-1z"],["#45c8f0","M12 7h1v1h-1zM10 8h2v1h-2zM9 9h3v1h-3zM5 10h5v1h-5z"],["#ffe066","M7 12h1v1h-1zM7 13h1v1h-1zM7 14h1v1h-1z"]],"s:stairs":[["#ffe066","M13 0h1v1h-1zM12 1h3v1h-3zM11 2h5v1h-5zM13 3h1v1h-1zM13 4h1v1h-1z"],["#45c8f0","M12 5h4v1h-4zM12 6h1v1h-1zM9 7h4v1h-4zM9 8h1v1h-1zM6 9h4v1h-4zM6 10h1v1h-1zM3 11h4v1h-4zM3 12h1v1h-1zM0 13h4v1h-4zM0 14h1v1h-1z"],["#1f7fb8","M13 6h3v1h-3zM13 7h3v1h-3zM10 8h6v1h-6zM10 9h6v1h-6zM7 10h9v1h-9zM7 11h9v1h-9zM4 12h12v1h-12zM4 13h12v1h-12zM1 14h15v1h-15z"]],"s:anchor":[["#e9eef5","M6 0h3v1h-3zM5 1h1v1h-1zM9 1h1v1h-1zM5 2h1v1h-1zM9 2h1v1h-1zM6 3h3v1h-3zM7 4h1v1h-1zM4 5h7v1h-7zM7 6h1v1h-1zM7 7h1v1h-1zM7 8h1v1h-1zM1 9h1v1h-1zM7 9h1v1h-1zM13 9h1v1h-1zM0 10h3v1h-3zM7 10h1v1h-1zM12 10h3v1h-3zM1 11h2v1h-2zM7 11h1v1h-1zM12 11h2v1h-2zM2 12h2v1h-2zM7 12h1v1h-1zM11 12h2v1h-2zM3 13h10v1h-10zM6 14h3v1h-3z"],["#9aa8bd","M3 5h1v1h-1zM11 5h1v1h-1zM5 14h1v1h-1zM9 14h1v1h-1zM7 15h1v1h-1z"]],"s:bolt":[["#ffe066","M5 1h4v1h-4zM4 2h4v1h-4zM12 2h3v1h-3zM4 3h3v1h-3zM11 3h3v1h-3zM3 4h4v1h-4zM11 4h3v1h-3zM3 5h3v1h-3zM10 5h3v1h-3zM2 6h6v1h-6zM9 6h4v1h-4zM2 7h5v1h-5zM9 7h6v1h-6zM4 8h3v1h-3zM9 8h5v1h-5zM3 9h3v1h-3zM11 9h3v1h-3zM3 10h2v1h-2zM10 10h3v1h-3zM2 11h2v1h-2zM10 11h2v1h-2zM2 12h1v1h-1zM9 12h2v1h-2zM1 13h1v1h-1zM9 13h1v1h-1zM8 14h1v1h-1z"]],"s:balance":[["#ffe066","M7 0h1v1h-1zM6 1h3v1h-3zM1 2h13v1h-13zM2 3h1v1h-1zM7 3h1v1h-1zM12 3h1v1h-1zM1 4h1v1h-1zM3 4h1v1h-1zM7 4h1v1h-1zM11 4h1v1h-1zM13 4h1v1h-1zM1 5h1v1h-1zM3 5h1v1h-1zM7 5h1v1h-1zM11 5h1v1h-1zM13 5h1v1h-1zM0 6h1v1h-1zM4 6h1v1h-1zM7 6h1v1h-1zM10 6h1v1h-1zM14 6h1v1h-1zM0 7h1v1h-1zM4 7h1v1h-1zM7 7h1v1h-1zM10 7h1v1h-1zM14 7h1v1h-1zM0 8h5v1h-5zM7 8h1v1h-1zM10 8h5v1h-5zM7 9h1v1h-1zM7 10h1v1h-1zM7 11h1v1h-1zM7 12h1v1h-1zM5 13h5v1h-5z"],["#c99a1e","M1 9h3v1h-3zM11 9h3v1h-3zM4 14h7v1h-7z"]],"s:ship":[["#8c6a43","M7 0h1v1h-1zM7 1h1v1h-1zM7 2h1v1h-1zM7 3h1v1h-1zM7 4h1v1h-1zM7 5h1v1h-1zM7 6h1v1h-1zM7 7h1v1h-1zM7 8h1v1h-1zM7 9h1v1h-1zM1 10h14v1h-14zM2 11h1v1h-1zM12 11h2v1h-2zM3 12h10v1h-10z"],["#ff4b5c","M8 1h2v1h-2z"],["#ffffff","M5 2h1v1h-1zM8 2h1v1h-1zM4 3h2v1h-2zM8 3h3v1h-3zM3 4h3v1h-3zM8 4h4v1h-4zM3 5h3v1h-3zM8 5h5v1h-5zM2 6h4v1h-4zM8 6h5v1h-5zM2 7h4v1h-4zM8 7h5v1h-5zM1 8h5v1h-5zM8 8h6v1h-6z"],["#d9b98c","M3 11h9v1h-9z"],["#45c8f0","M0 13h2v1h-2zM3 13h3v1h-3zM7 13h3v1h-3zM11 13h3v1h-3zM15 13h1v1h-1zM1 14h3v1h-3zM5 14h3v1h-3zM9 14h3v1h-3zM13 14h3v1h-3z"],["#bff0ff","M2 13h1v1h-1zM6 13h1v1h-1zM10 13h1v1h-1zM14 13h1v1h-1z"],["#1f7fb8","M0 14h1v1h-1zM4 14h1v1h-1zM8 14h1v1h-1zM12 14h1v1h-1zM1 15h2v1h-2zM5 15h3v1h-3zM10 15h3v1h-3zM15 15h1v1h-1z"]],"s:pumpkin":[["#1d8a55","M8 0h2v1h-2zM7 1h2v1h-2zM7 2h1v1h-1zM7 3h1v1h-1z"],["#ffb347","M3 3h3v1h-3zM9 3h3v1h-3zM2 4h3v1h-3zM6 4h3v1h-3zM10 4h3v1h-3zM1 5h3v1h-3zM5 5h5v1h-5zM11 5h3v1h-3zM1 6h2v1h-2zM4 6h7v1h-7zM12 6h2v1h-2zM1 7h1v1h-1zM5 7h5v1h-5zM13 7h1v1h-1zM1 8h3v1h-3zM5 8h5v1h-5zM11 8h3v1h-3zM1 9h3v1h-3zM5 9h2v1h-2zM8 9h2v1h-2zM11 9h3v1h-3zM1 10h1v1h-1zM3 10h1v1h-1zM5 10h5v1h-5zM11 10h1v1h-1zM13 10h1v1h-1zM1 11h1v1h-1zM13 11h1v1h-1zM2 12h1v1h-1zM12 12h1v1h-1zM2 13h3v1h-3zM6 13h3v1h-3zM10 13h3v1h-3zM3 14h3v1h-3zM7 14h1v1h-1zM9 14h3v1h-3z"],["#d9722b","M6 3h1v1h-1zM8 3h1v1h-1zM5 4h1v1h-1zM9 4h1v1h-1zM4 5h1v1h-1zM10 5h1v1h-1zM4 8h1v1h-1zM10 8h1v1h-1zM4 9h1v1h-1zM10 9h1v1h-1zM4 10h1v1h-1zM10 10h1v1h-1zM5 13h1v1h-1zM9 13h1v1h-1zM6 14h1v1h-1zM8 14h1v1h-1z"],["#10141c","M3 6h1v1h-1zM11 6h1v1h-1zM2 7h3v1h-3zM10 7h3v1h-3zM7 9h1v1h-1zM2 10h1v1h-1zM12 10h1v1h-1zM2 11h2v1h-2zM5 11h2v1h-2zM8 11h2v1h-2zM11 11h2v1h-2zM3 12h9v1h-9z"],["#ffe066","M4 11h1v1h-1zM7 11h1v1h-1zM10 11h1v1h-1z"]],"s:tree":[["#ffe066","M7 0h1v1h-1zM6 1h3v1h-3zM7 2h1v1h-1zM8 8h1v1h-1zM4 12h1v1h-1z"],["#3fd08a","M6 3h3v1h-3zM5 4h2v1h-2zM8 4h2v1h-2zM4 5h7v1h-7zM6 6h3v1h-3zM5 7h1v1h-1zM7 7h3v1h-3zM4 8h4v1h-4zM9 8h2v1h-2zM3 9h9v1h-9zM5 10h5v1h-5zM4 11h4v1h-4zM9 11h2v1h-2zM3 12h1v1h-1zM5 12h7v1h-7zM2 13h5v1h-5zM8 13h5v1h-5z"],["#ff4b5c","M7 4h1v1h-1zM8 11h1v1h-1z"],["#45c8f0","M6 7h1v1h-1zM7 13h1v1h-1z"],["#8c6a43","M6 14h3v1h-3zM6 15h3v1h-3z"]],"s:pierogi":[["#ffffff","M5 1h1v1h-1zM10 1h1v1h-1zM4 2h1v1h-1zM9 2h1v1h-1zM5 3h1v1h-1zM10 3h1v1h-1zM4 8h1v1h-1zM2 12h12v1h-12z"],["#d9b98c","M5 5h6v1h-6zM3 6h2v1h-2zM11 6h2v1h-2zM2 7h1v1h-1zM13 7h1v1h-1zM1 8h1v1h-1zM14 8h1v1h-1zM1 9h1v1h-1zM14 9h1v1h-1zM0 10h1v1h-1zM2 10h1v1h-1zM4 10h1v1h-1zM6 10h1v1h-1zM8 10h1v1h-1zM10 10h1v1h-1zM12 10h1v1h-1zM14 10h1v1h-1z"],["#ffe066","M5 6h6v1h-6zM3 7h10v1h-10zM2 8h2v1h-2zM5 8h9v1h-9zM2 9h12v1h-12z"],["#8c6a43","M1 10h1v1h-1zM3 10h1v1h-1zM5 10h1v1h-1zM7 10h1v1h-1zM9 10h1v1h-1zM11 10h1v1h-1zM13 10h1v1h-1zM15 10h1v1h-1z"],["#45c8f0","M1 11h14v1h-14z"],["#9aa8bd","M4 13h8v1h-8z"]],"s:chest":[["#ffe066","M4 1h1v1h-1zM10 1h1v1h-1zM3 2h2v1h-2zM10 2h2v1h-2zM1 7h2v1h-2zM4 7h6v1h-6zM11 7h4v1h-4zM6 8h4v1h-4zM6 9h1v1h-1zM9 9h1v1h-1zM6 10h1v1h-1zM9 10h1v1h-1zM7 11h2v1h-2z"],["#bff0ff","M7 1h1v1h-1zM6 2h3v1h-3z"],["#ff4b5c","M12 2h1v1h-1zM3 7h1v1h-1z"],["#8c6a43","M2 3h12v1h-12zM1 4h1v1h-1zM14 4h1v1h-1zM1 5h1v1h-1zM13 5h2v1h-2zM1 8h5v1h-5zM10 8h5v1h-5zM1 9h1v1h-1zM14 9h1v1h-1zM1 10h1v1h-1zM14 10h1v1h-1zM1 11h1v1h-1zM14 11h1v1h-1zM1 13h1v1h-1zM14 13h1v1h-1zM1 14h14v1h-14z"],["#d9b98c","M2 4h12v1h-12zM2 5h11v1h-11zM2 9h4v1h-4zM10 9h4v1h-4zM2 10h4v1h-4zM10 10h4v1h-4zM2 11h5v1h-5zM9 11h5v1h-5zM2 13h12v1h-12z"],["#c99a1e","M1 6h14v1h-14zM1 12h14v1h-14z"],["#45c8f0","M10 7h1v1h-1z"],["#10141c","M7 9h2v1h-2zM7 10h2v1h-2z"]]});
const CRE=['Krill','Fish','Squid','Angler','Mantis','Ammonite','Crystal','Leviathan'];
const sprSvg=(name,px,dark)=>`<svg class="spr" width="${px}" height="${px}" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${SPR[name].map(([c,d])=>`<path fill="${dark?'#2c3d58':c}" d="${d}"/>`).join('')}</svg>`;
const LV=[1,3,5,10,20,35,50,75];
const pl=(n,w,ws)=>`${n.toLocaleString('en')} ${n===1?w:(ws||w+'s')}`;
// v: the badge's value from the running totals s; f: how one level reads; vt: the current value, short
const BADGES=[
  {id:'logbook',n:'Logbook',d:'Dives logged (not calendar days)',L:[10,25,50,100,200,365,500,730],v:s=>s.dives,f:t=>pl(t,'dive')},
  {id:'deep',n:'Deep cutter',d:'Answers worth 85 or 100, all time',L:[10,25,50,100,200,350,500,750],v:s=>s.deep,f:t=>pl(t,'deep cut')},
  {id:'rare',n:'Rare finder',d:'Answers worth 60 or more, all time',L:[50,100,200,400,700,1000,1500,2500],v:s=>s.rare,f:t=>pl(t,'answer')+' of 60+'},
  {id:'krill',n:'Krill hunter',d:'One in a krillion answers (100 points)',L:[1,2,3,4,5,7,10,15],v:s=>s.krill,f:t=>pl(t,'One in a krillion answer')},
  {id:'trench',n:'Trench dweller',d:'Dives of 450 or more',L:LV,v:s=>s.trench,f:t=>pl(t,'dive')+' of 450+'},
  {id:'haul',n:'Haul',d:'Dives with 3 or more deep cuts',L:LV,v:s=>s.haul,f:t=>pl(t,'dive')+' with 3+ deep cuts'},
  {id:'clean',n:'Clean sheet',d:'Dives where every round scored 60+',L:LV,v:s=>s.clean,f:t=>pl(t,'clean sheet')},
  {id:'fry',n:'No small fry',d:'Dives where every round scored 30+',L:LV,v:s=>s.fry,f:t=>pl(t,'dive')+' with every round 30+'},
  {id:'hands',n:'Steady hands',d:'Dives with no miss',L:[5,10,20,35,50,100,200,365],v:s=>s.nomiss,f:t=>pl(t,'dive')+' with no miss'},
  {id:'top10',n:'Top 10%',d:'Dives better than 90% of players',L:LV,v:s=>s.top10,f:t=>pl(t,'dive')+' better than 90%'},
  {id:'most',n:'Better than most',d:'Dives better than 75% of players',L:LV,v:s=>s.most,f:t=>pl(t,'dive')+' better than 75%'},
  {id:'current',n:'Steady current',d:'Longest run of logged dives scoring 251+ (Rare bearing or deeper)',L:[3,5,7,10,14,21,30,45],v:s=>s.bestRun,f:t=>`${t} in a row`,vt:v=>`best run ${v}`},
  {id:'bounce',n:'Bounce back',d:'Dives 100+ above your previous logged dive',L:LV,v:s=>s.bounce,f:t=>pl(t,'bounce')},
  {id:'record',n:'Record breaker',d:'Dives that beat each of your previous 20 dives (counts from your 21st dive)',L:[1,2,3,5,8,12,16,22],v:s=>s.rec,f:t=>pl(t,'20-dive high')},
  {id:'home',n:'Home ground',d:'Polish answers worth 85 or 100',L:[5,10,25,50,75,100,150,200],v:s=>s.home,f:t=>pl(t,'Polish deep cut')},
  {id:'depth',n:'Depth',d:'Total depth of all your dives',L:[100,245.6,400,805,1047,1609,2850,4000],v:s=>s.m/1000,
    f:t=>{const l=LANDMARKS.find(x=>x.m===Math.round(t*1000));return `${t.toLocaleString('en')} km in total${l?`, past ${l.n}`:''}`},
    vt:v=>`${v.toLocaleString('en',{maximumFractionDigits:1})} km`},
  {id:'allround',n:'All-rounder',d:'Deep cuts in your weakest category',L:LV,v:s=>Math.min(...CATS.map(c=>s.cat[c]||0)),f:t=>`${pl(t,'deep cut')} in every category`}
].concat(CATS.map(c=>({id:'c:'+c,n:c,cat:1,d:`Deep cuts in ${c}`,L:LV,v:s=>s.cat[c]||0,f:t=>pl(t,'deep cut')})));
const SECRETS=[
  {id:'hattrick',n:'Hat-trick',d:'3 deep cuts in a row in one dive',t:(d,P)=>!!P&&P.map(p=>p>=85?1:0).join('').includes('111')},
  {id:'top1',n:'Top 1%',d:'A dive better than 99% of players',t:d=>d.pct!=null&&d.pct>=99},
  {id:'twins',n:'Twins',d:'The same score as your previous logged dive',t:(d,P,s)=>s.prev!=null&&d.total===s.prev},
  {id:'fullhouse',n:'Full house',d:'All six tiers in one dive',t:(d,P)=>P&&new Set(P).size===6},
  {id:'comeback',n:'Comeback',d:'A miss in rounds 1–3 and still 300+',t:(d,P)=>P&&P.slice(0,3).includes(0)&&d.total>=300},
  {id:'escape',n:'Great escape',d:'A miss in rounds 1–3 and still 400+',t:(d,P)=>P&&P.slice(0,3).includes(0)&&d.total>=400},
  {id:'strong',n:'Strong finish',d:'Rounds 6 and 7 both 85+',t:(d,P)=>P&&P[5]>=85&&P[6]>=85},
  {id:'flying',n:'Flying start',d:'Rounds 1–3 all 85+',t:(d,P)=>P&&P[0]>=85&&P[1]>=85&&P[2]>=85},
  {id:'sandwich',n:'Miss sandwich',d:'A miss between two deep cuts',t:(d,P)=>P&&P.some((p,i)=>p===0&&P[i-1]>=85&&P[i+1]>=85)},
  {id:'bell',n:'Saved by the bell',d:'The only deep cut came in round 7',t:(d,P)=>P&&P.findIndex(p=>p>=85)===6},
  {id:'coaster',n:'Rollercoaster',d:'Scores went up and down in turn, all 7 rounds',t:(d,P)=>P&&P.slice(2).every((p,i)=>(P[i+1]-P[i])*(p-P[i+1])<0)},
  {id:'stuck',n:'Broken record',d:'The same points 5 rounds in a row',t:(d,P)=>P&&[0,1,2].some(i=>new Set(P.slice(i,i+5)).size===1)},
  {id:'snake',n:'Snake eyes',d:'Two misses in a row',t:(d,P)=>P&&P.some((p,i)=>p===0&&P[i+1]===0)},
  {id:'double',n:'Double dip',d:'At least twice the score of your previous logged dive',t:(d,P,s)=>s.prev>0&&d.total>=2*s.prev},
  {id:'phoenix',n:'Phoenix',d:'400+ right after a dive below 200',t:(d,P,s)=>s.prev!=null&&s.prev<200&&d.total>=400},
  {id:'bullseye',n:'Bullseye',d:'Exactly 300, 400 or 500 points',t:d=>[300,400,500].includes(d.total)},
  {id:'friday',n:'Black cat',d:'A dive on Friday the 13th',t:d=>dateOf(d.day).getUTCDay()===5&&dateOf(d.day).getUTCDate()===13},
  {id:'needle',n:'Needle in a haystack',d:'A scoring answer with fewer than 100 picks',t:(d,P)=>P&&d.rounds.some(r=>r.p>0&&r.picks!=null&&r.picks<100)},
  {id:'mirror',n:'Mirror, mirror',d:'Round scores that read the same both ways',t:(d,P)=>P&&P.every((p,i)=>p===P[6-i])},
  {id:'stairs',n:'Stairway up',d:'No round scored less than the one before',t:(d,P)=>P&&P.every((p,i)=>!i||p>=P[i-1])},
  {id:'anchor',n:'Dropped anchor',d:'No round scored more than the one before',t:(d,P)=>P&&P.every((p,i)=>!i||p<=P[i-1])},
  {id:'bolt',n:'Lightning strikes twice',d:'Two One in a krillion answers in one dive',t:(d,P)=>P&&P.filter(p=>p===100).length>=2},
  {id:'balance',n:'Perfectly balanced',d:'Better than exactly 50% of players',t:d=>d.pct===50},
  {id:'ship',n:'Seven seas',d:'Seven rounds from seven different categories',t:(d,P)=>P&&new Set(d.rounds.map(r=>r.cat)).size===7},
  {id:'pumpkin',n:'Trick or treat',d:'A dive on Halloween',t:d=>dateOf(d.day).getUTCMonth()===9&&dateOf(d.day).getUTCDate()===31},
  {id:'tree',n:'Under the tree',d:'A dive between 24 and 26 December',t:d=>dateOf(d.day).getUTCMonth()===11&&[24,25,26].includes(dateOf(d.day).getUTCDate())},
  {id:'pierogi',n:'Pierogi party',d:'3 Polish answers in one dive',t:(d,P)=>P&&d.rounds.filter(r=>r.pl).length>=3},
  {id:'chest',n:'Treasure chest',d:'4 deep cuts in one dive',t:(d,P)=>P&&P.filter(p=>p>=85).length>=4}
];
// what in a dive earned a badge: r = the rounds that did it, t = a line for things that aren't answers; s has the dive before (pd) and the scores before (tot)
const ALL7=[0,1,2,3,4,5,6],rIdx=(d,f)=>(d.rounds||[]).map((r,i)=>f(r,i)?i:-1).filter(i=>i>=0),
  runOf=(P,ok,n)=>{const o=[];for(let i=0;i<P.length;){let j=i;while(j<P.length&&ok(P[j],P[i]))j++;if(j-i>=n)for(let k=i;k<j;k++)o.push(k);i=Math.max(j,i+1)}return o};
const SEC_WHY={
  hattrick:(d,P)=>({r:runOf(P,p=>p>=85,3)}),top1:d=>({t:`${d.total} points, better than ${d.pct}% of players`}),
  twins:(d,P,s)=>({t:`${d.total} points, the same as on ${fmtDate(s.pd.day)}`}),fullhouse:()=>({r:ALL7}),
  comeback:(d,P)=>({r:rIdx(d,(r,i)=>i<3&&r.p===0),t:`and still ${d.total} points`}),escape:(d,P)=>({r:rIdx(d,(r,i)=>i<3&&r.p===0),t:`and still ${d.total} points`}),
  strong:()=>({r:[5,6]}),flying:()=>({r:[0,1,2]}),sandwich:(d,P)=>({r:ALL7.filter(i=>[i-1,i,i+1].some(m=>P[m]===0&&P[m-1]>=85&&P[m+1]>=85))}),
  bell:()=>({r:[6]}),coaster:()=>({r:ALL7}),stuck:(d,P)=>({r:runOf(P,(p,q)=>p===q,5)}),snake:(d,P)=>({r:runOf(P,p=>p===0,2)}),
  double:(d,P,s)=>({t:`${d.total} points, after ${s.prev} on ${fmtDate(s.pd.day)}`}),phoenix:(d,P,s)=>({t:`${d.total} points, after ${s.prev} on ${fmtDate(s.pd.day)}`}),
  bullseye:d=>({t:`Exactly ${d.total} points`}),friday:d=>({t:`${d.total} points that day`}),needle:d=>({r:rIdx(d,r=>r.p>0&&r.picks!=null&&r.picks<100),x:r=>pl(r.picks,'pick')}),
  mirror:()=>({r:ALL7}),stairs:()=>({r:ALL7}),anchor:()=>({r:ALL7}),bolt:(d,P)=>({r:rIdx(d,r=>r.p===100)}),balance:d=>({t:`${d.total} points, better than ${d.pct}% of players`}),
  ship:()=>({r:ALL7,x:r=>r.cat}),pumpkin:d=>({t:`${d.total} points that day`}),tree:d=>({t:`${d.total} points that day`}),pierogi:d=>({r:rIdx(d,r=>r.pl)}),chest:d=>({r:rIdx(d,r=>r.p>=85)})};
// badges with levels: null when the dive didn't count; logbook, depth and runs of dives have no answers to show
const some=r=>r.length?{r}:null,BDG_WHY={
  deep:d=>some(rIdx(d,r=>r.p>=85)),rare:d=>some(rIdx(d,r=>r.p>=60)),krill:d=>some(rIdx(d,r=>r.p===100)),home:d=>some(rIdx(d,r=>r.pl&&r.p>=85)),
  trench:(d,P)=>d.total>=450?{t:`${d.total} points`,r:P?ALL7:[]}:null,haul:(d,P)=>P&&P.filter(p=>p>=85).length>=3?{r:rIdx(d,r=>r.p>=85)}:null,
  clean:(d,P)=>P&&Math.min(...P)>=60?{r:ALL7}:null,fry:(d,P)=>P&&Math.min(...P)>=30?{r:ALL7}:null,hands:(d,P)=>P&&!P.includes(0)?{r:ALL7}:null,
  top10:d=>d.pct!=null&&d.pct>=90?{t:`${d.total} points, better than ${d.pct}% of players`}:null,most:d=>d.pct!=null&&d.pct>=75?{t:`${d.total} points, better than ${d.pct}% of players`}:null,
  bounce:(d,P,s)=>s.prev!=null&&d.total-s.prev>=100?{t:`${d.total} points, up ${d.total-s.prev} from ${s.prev} on ${fmtDate(s.pd.day)}`}:null,
  record:(d,P,s)=>s.tot.length>=20&&d.total>Math.max(...s.tot.slice(-20))?{t:`${d.total} points; the best of the 20 dives before was ${Math.max(...s.tot.slice(-20))}`}:null};
// every dive that earned it, oldest first
function badgeHits(id){const sec=SECRETS.find(x=>x.id===id&&BDG.sec[id]),cat=id.startsWith('c:')?id.slice(2):null,f=sec?null:cat?d=>some(rIdx(d,r=>r.cat===cat&&r.p>=85)):BDG_WHY[id],out=[];if(!sec&&!f)return out;
  const s={prev:null,pd:null,tot:[]};
  for(const d of sorted()){const P=full(d)?d.rounds.map(r=>r.p):null,h=sec?(sec.t(d,P,s)?SEC_WHY[id](d,P,s):null):cat||['deep','rare','krill','home'].includes(id)?(P?f(d,P,s):null):f(d,P,s);
    if(h)out.push({d,...h});s.prev=d.total;s.pd=d;s.tot.push(d.total)}
  return out}
let bhL=[],bhI=0;
const bhBody=()=>{const h=bhL[bhI],d=h.d;return `<div class="bhd"><button class="lnk" data-day="${d.day}">${dayDate(d.day)}</button></div>${(h.r||[]).map(i=>{const r=d.rounds[i];return `<div class="bha"><span class="bhq">Round ${i+1} · ${esc(r.q)}</span><span class="bhr">${tierDot(r.p)}<b>${esc(r.a)||'No answer'}</b>${h.x?`<span class="muted">${esc(h.x(r))}</span>`:''}</span><span class="bhp">${r.p}</span></div>`}).join('')}${h.t?`<p style="margin:6px 0 0">${esc(h.t)}</p>`:''}`};
const bhNav=()=>{$('bhN').textContent=bhL.length>1?`${bhL.length-bhI} of ${bhL.length}`:'';$('bhOld').disabled=bhI<1;$('bhNew').disabled=bhI>=bhL.length-1};
function bhBox(id,open){bhL=badgeHits(id);bhI=bhL.length-1;if(!bhL.length)return '';
  const ans=bhL.some(h=>h.r&&h.r.length),nav=`<div class="row bhnav${bhL.length>1?'':' hidden'}"><button class="o" id="bhOld" aria-label="Earlier dive">← Earlier</button><span class="muted" id="bhN" aria-live="polite"></span><button class="o" id="bhNew" aria-label="Later dive">Later →</button></div>`;
  return open?`<div class="bhx"><h3 class="bh">What earned it</h3><div id="bhBody">${bhBody()}</div>${nav}</div>`:`<details class="bhx"><summary><b>${ans?'Answers that counted':'Dives that counted'}</b><span class="muted">${pl(bhL.length,'dive')}</span></summary><div id="bhBody">${bhBody()}</div>${nav}</details>`}
const secIcon=name=>{const s=SECRETS.find(x=>x.n===name);return s?'s:'+s.id:null};
const BADGE_TOTAL=BADGES.length+SECRETS.length,LEVEL_TOTAL=BADGES.length*8;
// walks the log in day order; for each level, the first dive that reached it
function badgeEval(days){
  const s={dives:0,deep:0,rare:0,krill:0,trench:0,haul:0,clean:0,fry:0,nomiss:0,top10:0,most:0,run:0,bestRun:0,bounce:0,rec:0,home:0,m:0,cat:{},prev:null,tot:[]};
  const at={},val={},sec={};BADGES.forEach(b=>at[b.id]=[]);
  for(const d of days){
    const full=d.rounds&&d.rounds.length===7, P=full?d.rounds.map(r=>r.p):null;
    SECRETS.forEach(x=>{if(!sec[x.id]&&x.t(d,P,s))sec[x.id]=d.day});
    s.dives++;s.m+=d.total*10;
    if(d.total>=450)s.trench++;
    if(d.pct!=null){if(d.pct>=90)s.top10++;if(d.pct>=75)s.most++}
    s.run=d.total>=251?s.run+1:0;s.bestRun=Math.max(s.bestRun,s.run);
    if(s.prev!=null&&d.total-s.prev>=100)s.bounce++;
    if(s.tot.length>=20&&d.total>Math.max(...s.tot.slice(-20)))s.rec++;
    if(full){const dc=P.filter(p=>p>=85).length;s.deep+=dc;s.rare+=P.filter(p=>p>=60).length;s.krill+=P.filter(p=>p===100).length;
      if(dc>=3)s.haul++;if(Math.min(...P)>=60)s.clean++;if(Math.min(...P)>=30)s.fry++;if(!P.includes(0))s.nomiss++;
      d.rounds.forEach(r=>{if(r.p>=85){s.cat[r.cat]=(s.cat[r.cat]||0)+1;if(r.pl)s.home++}})}
    s.prev=d.total;s.tot.push(d.total);
    BADGES.forEach(b=>{const v=b.v(s),a=at[b.id];while(a.length<8&&v>=b.L[a.length])a.push(d.day)});
  }
  BADGES.forEach(b=>val[b.id]=b.v(s));
  const list=BADGES.map(b=>({b,lvl:at[b.id].length,at:at[b.id],val:val[b.id]}));
  const lvls=list.reduce((a,x)=>a+x.lvl,0),got=list.filter(x=>x.lvl).length+Object.keys(sec).length;
  return {list,sec,got,lvls};
}
const bdgVal=(x,v)=>x.b.vt?x.b.vt(v):Number(v).toLocaleString('en',{maximumFractionDigits:1});
const nxVal=x=>{const n=v=>Number(v).toLocaleString('en',{maximumFractionDigits:1});return `${n(x.val)} / ${n(x.b.L[x.lvl])}${x.b.id==='depth'?' km':''}`};
function bdgProg(x){if(x.lvl>=8)return 100;const lo=x.lvl?x.b.L[x.lvl-1]:0,hi=x.b.L[x.lvl];return Math.max(0,Math.min(100,(x.val-lo)/(hi-lo)*100))}
function bdgRow(x){const nx=x.lvl<8;return `<button class="brow" data-b="${esc(x.b.id)}"><span class="bsq md">${sprSvg(CRE[Math.max(0,x.lvl-1)],32,!x.lvl)}</span><span class="bri"><span class="row" style="justify-content:space-between;gap:8px;flex-wrap:nowrap"><b>${esc(x.b.n)}</b><span class="muted" style="font-size:12px;white-space:nowrap">${nx?esc(nxVal(x)):'all 8 levels'}</span></span><span class="muted" style="font-size:12px">${x.lvl?`${CRE[x.lvl-1]} · level ${x.lvl} of 8`:'No level yet'}${nx?` · next: ${esc(x.b.f(x.b.L[x.lvl]))}`:''}</span>${nx?`<span class="bar" style="max-width:none;margin:4px 0 0;height:4px"><i style="width:${r0(bdgProg(x))}%"></i></span>`:''}</span></button>`}
let BDG=null;
const bdgCountTxt=E=>`${E.got} of ${BADGE_TOTAL} badges · ${E.lvls} of ${LEVEL_TOTAL} levels`;
// dashboard: a short summary; the full list is on its own page
function renderBadges(days){
  const E=badgeEval(days);BDG=E;$('bdgCount').textContent='· '+bdgCountTxt(E);
  const recent=[];E.list.forEach(x=>x.at.forEach((d,i)=>recent.push({x,i,d})));SECRETS.forEach(z=>{if(E.sec[z.id])recent.push({z,x:{b:{id:'s:'+z.id}},i:8,d:E.sec[z.id]})});recent.sort((a,b)=>b.d-a.d||b.i-a.i);
  const seen=new Set(),last=recent.filter(r=>!seen.has(r.x.b.id)&&seen.add(r.x.b.id)).slice(0,3);
  const next=E.list.filter(x=>x.lvl<8&&x.val>0).map(x=>({x,f:x.val/x.b.L[x.lvl]})).sort((a,b)=>b.f-a.f).slice(0,3);
  $('badges').innerHTML=`${last.length?`<h3 class="bh" style="margin-top:0">Latest earned</h3>${last.map(r=>r.z?`<button class="brow" data-s="${r.z.id}"><span class="bsq md">${sprSvg('s:'+r.z.id,32)}</span><span class="bri"><b>${esc(r.z.n)}</b><span class="muted" style="font-size:12px">Secret · ${esc(r.z.d)} · dive #${r.d}</span></span></button>`:`<button class="brow" data-b="${esc(r.x.b.id)}"><span class="bsq md">${sprSvg(CRE[r.i],32)}</span><span class="bri"><b>${esc(r.x.b.n)}</b><span class="muted" style="font-size:12px">${CRE[r.i]} · ${esc(r.x.b.f(r.x.b.L[r.i]))} · dive #${r.d}</span></span></button>`).join('')}`:'<p class="muted" style="margin:0">Your first badges come with your first dives.</p>'}
    ${next.length?`<h3 class="bh">Next up</h3>${next.map(({x})=>bdgRow(x)).join('')}`:''}`;
}
function renderBadgePage(){const E=badgeEval(sorted());BDG=E;$('bdgCount2').textContent=bdgCountTxt(E);
  const main=E.list.filter(x=>!x.b.cat), cats=E.list.filter(x=>x.b.cat);
  $('bdgPage').innerHTML=`<p class="muted" style="margin:0 0 10px;font-size:13px">Each badge grows through 8 creatures. Your whole log counts. <span class="tw">Tap</span> a badge to see its levels.</p>
    <div class="ladder" aria-label="Badge levels">${CRE.map((c,i)=>`<span>${sprSvg(c,28)}${i+1} ${c}</span>`).join('')}</div>
    <h3 class="bh">How you play</h3><div class="blist">${main.map(bdgRow).join('')}</div>
    <h3 class="bh">Deep cuts by category</h3><div class="blist">${cats.map(bdgRow).join('')}</div>
    <h3 class="bh">Secret <span style="font-weight:400">· ${Object.keys(E.sec).length} of ${SECRETS.length} found</span></h3><div class="sgrid">${SECRETS.filter(s=>E.sec[s.id]).map(s=>`<button class="stile got" data-s="${s.id}" title="${esc(s.d)}"><span class="bsq md">${sprSvg('s:'+s.id,32)}</span><span>${esc(s.n)}</span></button>`).join('')}${SECRETS.filter(s=>!E.sec[s.id]).map(s=>`<button class="stile" data-s="${s.id}" aria-label="Hidden secret badge"><span class="bsq md">?</span></button>`).join('')}</div>`}
const bdgClick=e=>{const t=e.target.closest('[data-b],[data-s]');if(!t||!BDG)return;if(t.dataset.b)openBadge(t.dataset.b);else openSecret(t.dataset.s)};
$('badges').addEventListener('click',bdgClick);$('bdgPage').addEventListener('click',bdgClick);
$('bdgAll').onclick=()=>showView('badges');$('bdgBack').onclick=()=>showView('dash');
let bdgShareFn=null;
function openBadge(id){const x=BDG.list.find(y=>y.b.id===id);if(!x)return;const b=x.b;
  $('bdgBody').innerHTML=`<div class="row" style="gap:14px;flex-wrap:nowrap;align-items:center"><span class="bsq">${sprSvg(CRE[Math.max(0,x.lvl-1)],48,!x.lvl)}</span><div><h2 id="bdgTitle" style="margin:0;font-size:18px">${esc(b.n)}</h2><div class="muted">${x.lvl?`${CRE[x.lvl-1]} · level ${x.lvl} of 8`:'No level yet'}</div><div class="muted">${esc(b.d)}</div></div></div>
    ${bhBox(id,false)}<div style="margin-top:12px">${b.L.map((t,i)=>`<div class="blv"><span class="bsq sm">${sprSvg(CRE[i],24,i>=x.lvl)}</span><span><b>${CRE[i]}</b> · ${esc(b.f(t))}</span><span class="muted" style="white-space:nowrap">${i<x.lvl?`<button class="lnk" data-day="${x.at[i]}">dive #${x.at[i]}</button>`:i===x.lvl?esc(bdgVal(x,x.val))+' now':''}</span></div>`).join('')}</div>
    ${x.lvl<8?`<div class="bar" style="max-width:none;margin:8px 0 4px"><i style="width:${r0(bdgProg(x))}%"></i></div>`:''}`;
  if($('bhN'))bhNav();
  bdgShareFn=x.lvl?()=>openBadgeShare({n:b.n,c:CRE[x.lvl-1],l:x.lvl,txt:b.f(b.L[x.lvl-1]),day:x.at[x.lvl-1]}):null;
  $('bdgShare').classList.toggle('hidden',!x.lvl);showModal('bdgModal')}
function openSecret(id){const s=SECRETS.find(y=>y.id===id),day=BDG.sec[id];
  $('bdgBody').innerHTML=day?`<div class="row" style="gap:14px;flex-wrap:nowrap"><span class="bsq">${sprSvg('s:'+id,48)}</span><div><h2 id="bdgTitle" style="margin:0;font-size:18px">${esc(s.n)}</h2><div class="muted">Secret badge · ${esc(s.d)}</div><div>First on <button class="lnk" data-day="${day}">dive #${day}</button></div></div></div>${bhBox(id,true)}`
    :`<h2 id="bdgTitle" style="margin:0 0 6px;font-size:18px">Secret badge</h2><p class="muted" style="margin:0">This one stays hidden until you earn it. Keep diving.</p>`;
  if(day&&$('bhN'))bhNav();
  bdgShareFn=day?()=>openBadgeShare({n:s.n,c:null,l:0,txt:s.d,day}):null;
  $('bdgShare').classList.toggle('hidden',!day);showModal('bdgModal')}
$('bdgBody').addEventListener('click',e=>{const mv=e.target.closest('#bhOld,#bhNew');if(mv){bhI=Math.max(0,Math.min(bhL.length-1,bhI+(mv.id==='bhNew'?1:-1)));bhNav();morph($('bhBody'),()=>{$('bhBody').innerHTML=bhBody()});return}const t=e.target.closest('[data-day]');if(!t)return;hideModal('bdgModal');openDay(+t.dataset.day)});
$('bdgClose').onclick=$('bdgX').onclick=()=>hideModal('bdgModal');$('bdgModal').addEventListener('click',e=>{if(e.target.id==='bdgModal')hideModal('bdgModal')});
$('bdgShare').onclick=()=>{const f=bdgShareFn;hideModal('bdgModal');if(f)f()};
// levels and secrets that a save added, for the line under Save
function badgeGains(pre,post){const out=[];post.list.forEach((x,i)=>{const p=pre.list[i].lvl;if(x.lvl>p)out.push({k:'b:'+x.b.id,n:x.b.n,l:x.lvl,c:CRE[x.lvl-1],txt:`is now ${CRE[x.lvl-1]} (level ${x.lvl}) · ${x.b.f(x.b.L[x.lvl-1])}`})});
  SECRETS.forEach(s=>{if(post.sec[s.id]&&!pre.sec[s.id])out.push({k:'s:'+s.id,n:s.n,c:null,ic:'s:'+s.id,txt:`secret · ${s.d.charAt(0).toLowerCase()+s.d.slice(1)}`})});return out}
// new badges after a save: pop-ups at the bottom for secrets and for level 4 and up, and one line for all the others; the next one half a second later above the last; they fade after a few seconds,
// hovering or focusing pauses the whole stack, a tap or click opens the badges page at that badge
let bpGen=0,bpTimer=0,bpLeft=0,bpStart=0,bpHold=false;
function showGains(g){const box=$('bdgPop'),gen=++bpGen;clearTimeout(bpTimer);bpHold=false;
  if(!g.length&&box.children.length&&!REDUCED()){box.querySelectorAll('.bp').forEach(e=>e.classList.add('out'));setTimeout(()=>{if(gen===bpGen)box.innerHTML=''},420)}else box.innerHTML='';$('newBadges').classList.add('hidden');if(!g.length){$('savedNext').classList.add('hidden');return}
  const MAX=4,show=g.filter(x=>!x.l||x.l>=4).slice(0,MAX),rest=g.filter(x=>!show.includes(x)),more=rest.length,gap=REDUCED()?0:500;
  const html=show.map(x=>`<button class="bp" type="button" data-k="${esc(x.k||'')}"><span class="bsq sm">${sprSvg(x.c||x.ic,24)}</span><span><span class="bpt">${x.c?'New badge level':'Secret badge'}</span><b>${esc(x.n)}</b><span class="bps">${esc(x.txt)}</span></span></button>`);
  if(more)html.push(`<button class="bp more" type="button" data-k="${esc((show.length?g:rest).map(x=>x.k||'').join(' '))}">${show.length?'Also up':'Badges up'} a level: ${rest.slice(0,2).map(x=>esc(x.n)).join(', ')}${more>2?` and ${more-2} more`:''}</button>`);
  html.forEach((h,i)=>setTimeout(()=>{if(gen===bpGen)box.insertAdjacentHTML('beforeend',h)},i*gap));
  bpLeft=4500+html.length*1300+(html.length-1)*gap;bpStart=Date.now();bpTimer=setTimeout(()=>bpEnd(gen),bpLeft)}
function bpEnd(gen){if(gen!==bpGen)return;const g2=++bpGen,box=$('bdgPop');clearTimeout(bpTimer);box.querySelectorAll('.bp').forEach(e=>e.classList.add('out'));setTimeout(()=>{if(g2===bpGen)box.innerHTML=''},REDUCED()?0:420)}
function bpPause(){if(bpHold)return;bpHold=true;clearTimeout(bpTimer);bpLeft=Math.min(4000,Math.max(1500,bpLeft-(Date.now()-bpStart)))}
function bpResume(){if(!bpHold)return;bpHold=false;bpStart=Date.now();const gen=bpGen;bpTimer=setTimeout(()=>bpEnd(gen),bpLeft)}
$('bdgPop').addEventListener('mouseenter',bpPause);$('bdgPop').addEventListener('mouseleave',bpResume);
$('bdgPop').addEventListener('focusin',bpPause);$('bdgPop').addEventListener('focusout',bpResume);
$('bdgPop').addEventListener('click',e=>{const b=e.target.closest('.bp');if(!b)return;bpHold=false;bpEnd(bpGen);showView('badges');markBadges((b.dataset.k||'').split(' '))});
// highlights badges on the badges page for a few seconds, with the first one in the middle of the screen; "+N more" marks everything the save earned
let hitTimer=0;
function markBadges(keys){clearTimeout(hitTimer);const L=[...document.querySelectorAll('#bdgPage [data-b],#bdgPage [data-s]')],H=L.filter(e=>keys.includes(e.dataset.b?'b:'+e.dataset.b:'s:'+e.dataset.s));
  L.forEach(e=>e.classList.remove('hit'));if(!H.length)return;H.forEach(e=>e.classList.add('hit'));
  const r=H[0].getBoundingClientRect();window.scrollTo(0,Math.max(0,scrollY+r.top+r.height/2-innerHeight/2));H[0].focus({preventScroll:true});
  hitTimer=setTimeout(()=>H.forEach(e=>e.classList.remove('hit')),6000)}

/* ---------- goals (off until one is added; kept on this device) ---------- */
const GOAL_KEY=KEY+'-goals';
const GOAL_T={avg:'Average for a month',rate:'Deep-cut rate for a month',dive:'A dive of a set score',run:'A run of Rare-or-deeper dives'};
function goalsGet(){try{const g=JSON.parse(localStorage.getItem(GOAL_KEY));return Array.isArray(g)?g.filter(x=>x&&GOAL_T[x.t]&&Number.isFinite(+x.v)&&Number.isFinite(+x.s)):[]}catch(_){return []}}
function goalsSet(g){if(DEMO)return;try{localStorage.setItem(GOAL_KEY,JSON.stringify(g))}catch(_){}}
const monthName=n=>dateOf(n).toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'});
function goalState(g,days){const now=todayNum()??days.at(-1)?.day??g.s;
  if(g.t==='avg'||g.t==='rate'){const ym=ymOf(g.s),md=days.filter(d=>ymOf(d.day)===ym),over=ymOf(now)>ym;
    const title=g.t==='avg'?`Average ${g.v}+`:`Deep-cut rate ${g.v}%+`, when=ymOf(now)===ym?'this month':`in ${monthName(g.s)}`;
    if(g.t==='avg'){if(!md.length)return {title,when,cur:'–',pct:0,ok:false,note:'No dives logged this month yet.',over};const c=mean(md.map(d=>d.total));
      return {title,when,cur:r0(c),pct:Math.min(100,c/g.v*100),ok:c>=g.v,over,note:c>=g.v?`${r0(c-g.v)} above your target ${over?'at the end':'so far'}.`:`${r0(g.v-c)} to go on your average${over?' when the month ended':''}.`}}
    const R=md.filter(d=>d.rounds&&d.rounds.length===7).flatMap(d=>d.rounds);if(!R.length)return {title,when,cur:'–',pct:0,ok:false,note:'No answers logged this month yet.',over};
    const dc=R.filter(r=>r.p>=85).length,c=dc/R.length*100;
    return {title,when,cur:r0(c)+'%',pct:Math.min(100,c/g.v*100),ok:c>=g.v,over,note:`${dc} of ${R.length} answers scored 85+.`}}
  const ds=days.filter(d=>d.day>=g.s);
  if(g.t==='dive'){const hit=ds.find(d=>d.total>=g.v),b=ds.length?Math.max(...ds.map(d=>d.total)):0;
    return {title:`A ${g.v}+ dive`,when:`since ${fmtShort(g.s)}`,cur:hit?`#${hit.day} ✓`:ds.length?`best ${b}`:'–',pct:hit?100:Math.min(100,b/g.v*100),ok:!!hit,note:hit?`Done with ${hit.total} on dive #${hit.day}.`:ds.length?`${g.v-b} points to go on your best since then.`:'Counts dives from the day you set it.'}}
  let run=0,best=0,hitDay=null;ds.forEach(d=>{run=d.total>=251?run+1:0;if(run>best)best=run;if(!hitDay&&run>=g.v)hitDay=d.day});
  return {title:`${g.v} Rare-or-deeper dives in a row`,when:`since ${fmtShort(g.s)}`,cur:hitDay?`#${hitDay} ✓`:`run ${run}`,pct:hitDay?100:Math.min(100,run/g.v*100),ok:!!hitDay,note:hitDay?`Done on dive #${hitDay}.`:`Logged dives scoring 251+; your current run is ${run}${best>run?`, best since then ${best}`:''}.`}}
let gfOn=false;
function renderGoals(days,go){const G=goalsGet();
  $('goals').innerHTML=G.length?G.map((g,i)=>{const s=goalState(g,days);return `<div class="goal"><div class="row" style="justify-content:space-between;gap:8px;flex-wrap:nowrap"><span><b>${esc(s.title)}</b> ${esc(s.when)}</span><span style="white-space:nowrap;font-weight:600;color:${s.ok?'var(--good)':'var(--sub)'}">${esc(s.cur)}${s.ok&&!/✓/.test(s.cur)?' ✓':''}</span></div>
    <div class="bar" style="max-width:none;margin:6px 0 4px;height:8px"><i style="width:${r0(s.pct)}%;${s.ok?'background:var(--good)':''}"></i></div>
    <div class="row" style="justify-content:space-between;gap:8px;flex-wrap:nowrap"><span class="muted" style="font-size:12px">${esc(s.note)}</span><button class="lnk" data-gdel="${i}" style="font-size:12px;flex:none">Remove</button></div></div>`}).join('')
    :`<p class="muted" style="margin:0">No goals yet. Add one to track a target of your own. Goals look at averages, rates and single dives, never at how many days you played.</p>`;
  const form=gfOn;$('goalAdd').classList.toggle('hidden',G.length>=4||form);if(go)reveal($('gGoals'),!!G.length||form);else if(!$('gGoals')._rv)$('gGoals').classList.toggle('hidden',!G.length&&!form);$('goalNew').classList.toggle('hidden',G.length>0||form)}
function goalHint(t,days){const tot=days.map(d=>d.total),best=tot.length?Math.max(...tot):0,avg=tot.length?mean(tot):300;
  return {avg:{v:Math.min(700,Math.ceil((avg+20)/10)*10),min:5,max:700,step:5,lab:'Target average',suf:''},rate:{v:25,min:1,max:100,step:1,lab:'Target share of answers at 85+',suf:'%'},
    dive:{v:Math.min(700,Math.ceil((best+5)/10)*10),min:5,max:700,step:5,lab:'Score to reach',suf:''},run:{v:5,min:2,max:60,step:1,lab:'Dives in a row',suf:''}}[t]}
function openGoalForm(){const days=sorted(),f=$('goalForm');gfOn=true;$('goalAdd').classList.add('hidden');$('goalNew').classList.add('hidden');
  f.innerHTML=`<div class="gform"><label class="muted" style="font-size:13px">Goal<br><select id="gType">${Object.entries(GOAL_T).map(([k,v])=>`<option value="${k}">${esc(v)}</option>`).join('')}</select></label>
    <label class="muted" style="font-size:13px"><span id="gLab"></span><br><input type="number" id="gVal" inputmode="numeric" style="width:110px"> <span id="gSuf"></span></label>
    <p class="muted" id="gHelp" style="margin:0;font-size:12px"></p><div class="row"><button class="b" id="gOk">Add goal</button><button class="o" id="gCancel">Cancel</button></div><div id="gMsg" class="msg" style="margin:0"></div></div>`;
  const upd=()=>{const t=$('gType').value,h=goalHint(t,days);$('gLab').textContent=h.lab;$('gSuf').textContent=h.suf;Object.assign($('gVal'),{value:h.v,min:h.min,max:h.max,step:h.step});
    $('gHelp').textContent={avg:`For ${monthName(todayNum()??days.at(-1)?.day??BASE_DAY)}.`,rate:`For ${monthName(todayNum()??days.at(-1)?.day??BASE_DAY)}.`,dive:'Counts dives from today on.',run:'Logged dives scoring 251 or more, from today on.'}[t];$('gMsg').textContent=''};
  $('gType').onchange=upd;upd();reveal(f,true);const shut=()=>{gfOn=false;reveal(f,false,()=>{f.innerHTML=''});grow($('goals'),()=>renderGoals(sorted(),true))};
  $('gCancel').onclick=shut;
  $('gOk').onclick=()=>{const t=$('gType').value,h=goalHint(t,days),v=Number($('gVal').value);
    if(!Number.isFinite(v)||v<h.min||v>h.max||(h.step>1&&v%h.step)){alertMsg('gMsg',`Pick a whole number from ${h.min} to ${h.max}${h.step>1?` in steps of ${h.step}`:''}.`,true);return}
    if(DEMO){alertMsg('gMsg','These are example stats, so nothing can be changed here.',true);return}
    const G=goalsGet();G.push({t,v,s:todayNum()??days.at(-1)?.day??BASE_DAY});goalsSet(G);shut()};
  setTimeout(()=>$('gType').focus(),30)}
$('goalAdd').onclick=openGoalForm;
$('goals').addEventListener('click',e=>{const b=e.target.closest('[data-gdel]');if(!b||DEMO)return;const i=+b.dataset.gdel;goneThen(goalsGet().length>1||gfOn?b.closest('.goal'):$('gGoals'),()=>{const G=goalsGet(),gone=G.splice(i,1);goalsSet(G);renderGoals(sorted(),true);
  showToast('Goal removed.','goal');undoSnap={fn:()=>{const H=goalsGet();H.splice(i,0,...gone);goalsSet(H);grow($('goals'),()=>renderGoals(sorted(),true))}}})});

/* ---------- depth journey ---------- */
function renderDepth(days){let m=0;const passedAt=[];days.forEach(d=>{const b=m;m+=d.total*10;LANDMARKS.forEach((l,i)=>{if(l.m>b&&l.m<=m)passedAt[i]=d.day})});
  const idx=LANDMARKS.findIndex(l=>l.m>m), n=idx<0?LANDMARKS.length:idx, per=days.length?m/days.length:0;
  const km=v=>v>=1000?`${(v/1000).toLocaleString('en',{maximumFractionDigits:v>=1e5?0:1})} km`:`${v} m`;
  const row=(l,i,cls,sub)=>`<div class="lmr ${cls}"><i></i><span><span class="lmn">${esc(l.n.charAt(0).toUpperCase()+l.n.slice(1))}</span>${sub?`<br><span class="muted" style="font-size:12px">${sub}</span>`:''}</span><span class="muted" style="font-size:13px;white-space:nowrap">${km(l.m)}</span></div>`;
  const all=LANDMARKS.map((l,i)=>i<n?row(l,i,'done',`${esc(l.d)}${l.d?' · ':''}your total passed it on <button class="lnk" data-day="${passedAt[i]}">dive #${passedAt[i]}</button>`):row(l,i,'todo',esc(l.d)));
  const here=`<div class="lmr here"><i></i><span><span class="lmn">You are here</span><br><span class="muted" style="font-size:12px">after ${days.length} dive${days.length===1?'':'s'}</span></span><span class="muted" style="font-size:13px;white-space:nowrap">${km(m)}</span></div>`;
  const nextSub=n<LANDMARKS.length&&per>0?`Next: about ${Math.max(1,Math.ceil((LANDMARKS[n].m-m)/per)).toLocaleString('en')} more dive${Math.ceil((LANDMARKS[n].m-m)/per)<=1?'':'s'} at your average`:'';
  const win=[...all.slice(Math.max(0,n-3),n),here,...(n<LANDMARKS.length?[row(LANDMARKS[n],n,'todo nextlm',nextSub)]:[]),...all.slice(n+1,n+3)];
  $('depth').innerHTML=`<p class="muted" style="margin:-4px 0 12px;font-size:13px">Each dive’s score × 10 is its depth in metres. Total depth of all your dives: <b style="color:var(--ink)">${km(m)}</b>, past ${n} of ${LANDMARKS.length} landmarks.</p><div class="lms">${win.join('')}</div>
    <details class="lmall"><summary class="lnk">Show all ${LANDMARKS.length} landmarks</summary><div class="lms" style="margin-top:8px">${[...all.slice(0,n),here,...all.slice(n)].join('')}</div></details>`}
$('depth').addEventListener('click',e=>{const t=e.target.closest('[data-day]');if(t)openDay(+t.dataset.day)});

/* ---------- personal records, top 3 each ---------- */
// competition places: equal values share a place (1st, 1st, 3rd); earlier dive first
function top3(items){items=items.slice().sort((a,b)=>b.v-a.v||a.o-b.o);return items.slice(0,3).map(x=>({...x,place:1+items.filter(y=>y.v>x.v).length}))}
function recTop(days,full){const out=[];
  out.push(['Best dive',top3(days.map(d=>({v:d.total,o:d.day,day:d.day,t:String(d.total)})))]);
  const cnt=t=>top3(full.map(d=>({v:d.rounds.filter(r=>r.p>=t).length,o:d.day,day:d.day})).filter(x=>x.v>0).map(x=>({...x,t:String(x.v)})));
  const a=cnt(85);if(a.length)out.push(['Most Deep cuts or better in one dive',a]);
  const b=cnt(60);if(b.length)out.push(['Most Rare or better in one dive',b]);
  const runs=[];let run=0;days.forEach((d,i)=>{run=d.total>=300?run+1:0;const nx=days[i+1];if(run>=2&&!(nx&&nx.total>=300))runs.push({v:run,o:d.day,day:d.day,t:`${run} dives`,pre:'to '})});
  if(runs.length)out.push(['Longest run of 300+ scores',top3(runs)]);
  const wk=new Map();days.forEach(d=>{const m=weekStart(d.day);if(!wk.has(m))wk.set(m,[]);wk.get(m).push(d.total)});
  const wks=[...wk].filter(([,v])=>v.length>=3).map(([m,v])=>({v:mean(v),o:m,t:String(r0(mean(v))),lab:`week of ${fmtShort(m)}`}));
  if(wks.length)out.push(['Best week (average)',top3(wks)]);
  const pc=days.filter(d=>d.pct!=null).map(d=>({v:d.pct,o:d.day,day:d.day,t:d.pct+'%'}));if(pc.length)out.push(['Best “better than”',top3(pc)]);
  return out}
function renderRecords(days,full){
  if(!gate('gRec',days.length,5,'Personal records'))return;
  $('records').innerHTML=recTop(days,full).map(([n,t])=>`<div class="rec"><div class="muted" style="font-size:13px;margin-bottom:4px">${esc(n)}</div><div class="r3">${t.map(x=>{const inner=`<small>${ordinal(x.place)}${t.filter(y=>y.place===x.place).length>1?' · tied':''}</small><b>${esc(x.t)}</b> ${x.day!=null?`<span class="rd">${x.pre||''}#${x.day}</span>`:`<span class="rd">${esc(x.lab)}</span>`}`;
    return x.day!=null?`<button class="rc p${x.place}" data-day="${x.day}">${inner}</button>`:`<span class="rc p${x.place}">${inner}</span>`}).join('')}</div></div>`).join('')+`<p class="muted" style="margin:8px 0 0;font-size:12px">${Tap} an entry to open that dive.</p>`}
$('records').addEventListener('click',e=>{const t=e.target.closest('[data-day]');if(t)openDay(+t.dataset.day)});
// place of one dive in a record's top 3, or 0
function recPlace(items,day){const t=top3(items),x=t.find(y=>y.day===day);return x?x.place:0}

/* ---------- share card ---------- */
let shareFile=null,dlSoon=false;
function drawShare(d,c=$('shareCanvas')){
  c.width=1080;c.height=1080;const x=c.getContext('2d'),W=1080,H=1080,b=bearing(d.total);
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#103a62');g.addColorStop(1,'#04101f');x.fillStyle=g;x.fillRect(0,0,W,H);
  const F=(w,s)=>`${w} ${s}px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`;
  x.textBaseline='alphabetic';x.textAlign='left';x.fillStyle='#8fa6bd';x.font=F(700,40);x.fillText('TRACKRILL',80,120);
  x.textAlign='right';x.font=F(600,40);x.fillText(`Day #${d.day}`,W-80,120);x.font=F(400,32);x.fillText(dateOf(d.day).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}),W-80,166);
  x.textAlign='center';x.fillStyle='#ffffff';x.font=F(800,230);x.fillText(String(d.total),W/2,450);
  x.fillStyle='#b8c7d6';x.font=F(400,38);x.fillText(`points · ${(d.total*10).toLocaleString('en')} m deep`,W/2,515);
  x.fillStyle=TC[b.t];x.font=F(700,66);x.fillText(b.n,W/2,610);
  x.fillStyle='#b8c7d6';x.font=F(400,34);x.fillText(b.txt,W/2,662);
  if(d.pct!=null){x.fillStyle='#ffffff';x.font=F(600,36);x.fillText(`Better than ${d.pct}% of players`,W/2,722)}
  if(d.rounds&&d.rounds.length===7){const s=112,gap=20,x0=(W-(7*s+6*gap))/2,y0=790;
    d.rounds.forEach((r,i)=>{const xx=x0+i*(s+gap);x.fillStyle=TC[r.p];x.beginPath();if(x.roundRect)x.roundRect(xx,y0,s,s,22);else x.rect(xx,y0,s,s);x.fill();
      x.fillStyle=r.p===0?'#ffffff':'#0b1a2b';x.font=F(800,40);x.fillText(String(r.p),xx+s/2,y0+s/2+14)})}
  else{x.fillStyle='#8fa6bd';x.font=F(400,34);x.fillText('Score only',W/2,850)}
  x.fillStyle='#8fa6bd';x.font=F(400,30);x.fillText('Krillion daily dive · tracked with Trackrill',W/2,1010);
}
// answers side: 1080×1350, each round with its points, question (up to 2 lines) and answer
function drawAnswers(d,c,sub,head){c.width=1080;c.height=1410;const x=c.getContext('2d'),W=1080,H=1410;
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#103a62');g.addColorStop(1,'#04101f');x.fillStyle=g;x.fillRect(0,0,W,H);
  const F=(w,s)=>`${w} ${s}px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`;
  const fit=s=>{if(x.measureText(s).width<=800)return s;while(s&&x.measureText(s+'…').width>800)s=s.slice(0,-1);return s.trimEnd()+'…'};
  const wrap=s=>{const w=String(s).split(/\s+/),L=[];let cur='';for(const v of w){const n=cur?cur+' '+v:v;if(x.measureText(n).width<=800||!cur)cur=n;else{L.push(cur);cur=v}}if(cur)L.push(cur);
    return L.length<=2?L.map(fit):[fit(L[0]),fit(L.slice(1).join(' '))]};
  x.textBaseline='alphabetic';x.textAlign='left';x.fillStyle='#8fa6bd';x.font=F(700,40);x.fillText('TRACKRILL',80,110);
  x.fillStyle='#ffffff';x.font=F(700,44);x.fillText(sub||'Answers',80,168);
  x.textAlign='right';x.fillStyle='#8fa6bd';x.font=F(600,40);x.fillText(head?head[0]:`Day #${d.day} · ${d.total}`,W-80,110);
  x.font=F(400,32);x.fillText(head?head[1]:dateOf(d.day).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}),W-80,168);
  (d.rounds||[]).slice(0,7).forEach((r,i)=>{const y=200+i*160,s=96;
    x.fillStyle='rgba(255,255,255,.08)';x.fillRect(80,y,W-160,1);
    x.fillStyle=TC[r.p];x.beginPath();if(x.roundRect)x.roundRect(80,y+32,s,s,20);else x.rect(80,y+32,s,s);x.fill();
    x.textAlign='center';x.fillStyle=r.p===0?'#ffffff':'#0b1a2b';x.font=F(800,38);x.fillText(String(r.p),80+s/2,y+32+s/2+13);
    x.textAlign='left';x.font=F(400,30);const q=wrap(r.q||'');x.fillStyle='#b8c7d6';q.forEach((l,j)=>x.fillText(l,200,y+44+j*35));
    x.fillStyle='#ffffff';x.font=F(700,42);x.fillText(fit(r.a||'—'),200,y+44+q.length*35+40)});
  x.textAlign='center';x.fillStyle='#8fa6bd';x.font=F(400,30);x.fillText('Krillion daily dive · tracked with Trackrill',W/2,1378);
}
let shareSt=null;
// front: spoiler-free drawing; back: answers drawing (or null); link: promise of the answers link (or null)
function openShareWith(draw,name,text,back=null,link=null){const st=shareSt={draw,back,name,text,link:null,side:0};
  $('shareSideRow').classList.toggle('hidden',!back);$('shareLinkRow').classList.add('hidden');$('shareCopy').classList.add('hidden');
  if(link)link.then(u=>{if(shareSt!==st||!u)return;st.link=u;$('shareLinkRow').classList.toggle('hidden',st.side!==0);$('shareCopy').classList.remove('hidden')}).catch(()=>{});
  $('shareMsg').textContent='';shareSideSet(0);$('shareModal').classList.remove('hidden')}
function shareSideSet(s){const st=shareSt;if(!st)return;st.side=s;(s?st.back:st.draw)();
  $('shareSide').querySelectorAll('button').forEach(b=>{const on=+b.dataset.s===s;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});
  $('shareNote').textContent=!st.back?'No questions or answers on the card, so it won’t spoil the day for anyone.':s?'This side shows the questions and answers. Share it only with people who have already played.':`No questions or answers on this side, so it won’t spoil the day. ${Tap} the card to see the side with answers.`;
  $('shareLinkRow').classList.toggle('hidden',s!==0||!st.link);
  shareFile=null;dlSoon=false;$('shareGo').classList.add('hidden');
  $('shareCanvas').toBlob(bl=>{if(!bl||shareSt!==st||st.side!==s)return;shareFile=new File([bl],s?st.name.replace(/\.png$/,'-answers.png'):st.name,{type:'image/png'});if(dlSoon){dlSoon=false;$('shareDl').click()}
    try{if(navigator.canShare&&navigator.canShare({files:[shareFile]}))$('shareGo').classList.remove('hidden')}catch(_){}},'image/png')}
$('shareSide').onclick=e=>{const b=e.target.closest('button');if(b&&shareSt&&shareSt.back)shareSideSet(+b.dataset.s)};
$('shareCanvas').onclick=()=>{if(shareSt&&shareSt.back)shareSideSet(shareSt.side?0:1)};
const shareText=()=>{const st=shareSt;return st.text+(st.side===0&&st.link&&$('shareLink').checked?`\nAnswers (spoilers, ${tap} to show): ${st.link}`:'')};
$('shareGo').onclick=async()=>{if(!shareFile)return;try{await navigator.share({files:[shareFile],text:shareText()})}catch(e){if(!e||e.name!=='AbortError')alertMsg('shareMsg','Sharing didn’t work here. Use Download image instead.',true)}};
$('shareDl').onclick=()=>{if(!shareFile){dlSoon=true;return}const a=document.createElement('a');a.href=URL.createObjectURL(shareFile);a.download=shareFile.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
$('shareCopy').onclick=async()=>{if(!shareSt||!shareSt.link)return;try{await navigator.clipboard.writeText(shareSt.link);alertMsg('shareMsg','Link copied. It shows a spoiler-free card first; the answers appear only when tapped.',false)}catch(_){alertMsg('shareMsg','Copying didn’t work here.',true)}};
const full=d=>d&&d.rounds&&d.rounds.length===7;
function openShare(d){openShareWith(()=>drawShare(d),`trackrill-day-${d.day}.png`,`Krillion Day #${d.day}: ${d.total} (${bearing(d.total).n})`,full(d)?()=>drawAnswers(d,$('shareCanvas')):null,full(d)?packSee(d):null)}
function drawBadgeShare(o,c=$('shareCanvas')){
  c.width=1080;c.height=1080;const x=c.getContext('2d'),W=1080,H=1080;
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#103a62');g.addColorStop(1,'#04101f');x.fillStyle=g;x.fillRect(0,0,W,H);
  const F=(w,s)=>`${w} ${s}px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`;
  x.textBaseline='alphabetic';x.textAlign='left';x.fillStyle='#8fa6bd';x.font=F(700,40);x.fillText('TRACKRILL',80,120);
  x.textAlign='right';x.font=F(600,40);x.fillText(o.c?'Badge':'Secret badge',W-80,120);
  x.fillStyle='#0e1622';x.beginPath();if(x.roundRect)x.roundRect(W/2-230,190,460,460,40);else x.rect(W/2-230,190,460,460);x.fill();
  const ic=o.c||secIcon(o.n);if(ic){const s=24;x.save();x.translate(W/2-8*s,228);x.scale(s,s);SPR[ic].forEach(([col,d])=>{x.fillStyle=col;x.fill(new Path2D(d))});x.restore()}
  else{x.textAlign='center';x.fillStyle='#45c8f0';x.font=F(800,260);x.fillText('✓',W/2,510)}
  x.textAlign='center';x.fillStyle='#ffffff';x.font=F(800,76);x.fillText(o.n,W/2,760);
  x.fillStyle='#45c8f0';x.font=F(600,44);x.fillText(o.c?`${o.c} · level ${o.l} of 8`:'Secret badge',W/2,830);
  x.fillStyle='#b8c7d6';x.font=F(400,38);x.fillText(o.txt,W/2,890);
  x.fillStyle='#8fa6bd';x.font=F(400,34);x.fillText(`Earned on dive #${o.day}`,W/2,945);
  x.font=F(400,30);x.fillText('Krillion daily dive · tracked with Trackrill',W/2,1030);
}
function openBadgeShare(o){const d=store.days.find(x=>x.day===o.day);openShareWith(()=>drawBadgeShare(o),`trackrill-badge-${o.n.toLowerCase().replace(/[^a-z0-9]+/g,'-')}.png`,`Trackrill badge: ${o.n}${o.c?` · ${o.c}, level ${o.l} of 8`:''}`,full(d)?()=>drawAnswers(d,$('shareCanvas'),`Earned “${o.n}”`):null,full(d)?packSee(d,o):null)}
$('shareClose').onclick=()=>fadeHide($('shareModal'),'closing');
$('shareModal').addEventListener('click',e=>{if(e.target.id==='shareModal')fadeHide($('shareModal'),'closing')});
$('latestShare').onclick=()=>{const f=sorted().filter(x=>x.rounds&&x.rounds.length===7);if(f.length)openShare(f.at(-1))};

/* ---------- day view ---------- */
let dayOpen=null, lastView='dash';
function openDay(n){const cur=views.find(v=>!$('v-'+v).classList.contains('hidden'));if(cur&&cur!=='day'){lastView=cur;viewY[cur]=scrollY}dayOpen=n;showView('day')}
$('dayBack').onclick=()=>{if(lastView==='hist'&&histMode==='cal'&&dayOpen!=null)calYM=ymOf(dayOpen);if(['cat','explore','dash'].includes(lastView))backTo(lastView);else showView(lastView||'dash')};
function stepDay(k){const ds=sorted(),i=ds.findIndex(x=>x.day===dayOpen);if(i<0)return;const j=i+k;if(j>=0&&j<ds.length){dayOpen=ds[j].day;grow($('dayView'),renderDay);slideIn($('dayView'),k);window.scrollTo(0,0)}}
$('dayPrev').onclick=()=>stepDay(-1); $('dayNext').onclick=()=>stepDay(1);
$('latestOpen').onclick=()=>{const f=sorted().filter(x=>x.rounds&&x.rounds.length===7);if(f.length)openDay(f.at(-1).day)};
function renderDay(){
  const days=sorted(), i=days.findIndex(x=>x.day===dayOpen);
  $('dayPrev').disabled=i<=0; $('dayNext').disabled=i<0||i>=days.length-1;
  if(i<0){$('dayView').innerHTML='<p class="muted">This day isn’t logged.</p>';return}
  const d=days[i], b=bearing(d.total), N=days.length, others=days.filter(x=>x.day!==d.day).map(x=>x.total), prev=days[i-1];
  const full=days.filter(x=>x.rounds&&x.rounds.length===7), R=allRounds(full), MINC=4;
  const sign=x=>`<b style="color:${x>0?'var(--good)':x<0?'var(--bad)':'var(--ink)'}">${deltaTxt(x)}</b>`;
  const chips=[];
  if(prev) chips.push(prev.day===d.day-1?(d.total===prev.total?'same as the day before':`${sign(d.total-prev.total)} vs the day before`):`${sign(d.total-prev.total)} vs your previous dive (#${prev.day})`);
  if(others.length>=2) chips.push(`${sign(d.total-mean(others))} vs your average`);
  if(others.length){const rank=1+others.filter(x=>x>d.total).length,ties=others.some(x=>x===d.total);
    chips.push(rank===1?`<span class="pill">${ties?'Ties your best':'Your best day'}</span>`:`${ordinal(rank)} best of ${N}`)}
  const pOthers=days.filter(x=>x.pct!=null&&x.day!==d.day).map(x=>x.pct);
  const before=days.slice(0,i).reduce((a,x)=>a+x.total,0)*10, after=before+d.total*10;
  const passed=LANDMARKS.filter(l=>l.m>before&&l.m<=after).map(lmChip);
  const fk=x=>x>=1000?`${(x/1000).toLocaleString('en',{maximumFractionDigits:1})} km`:`${r0(x)} m`;
  let h=`<div class="dv-head"><h2 style="font-size:20px;margin:0">Day #${d.day}</h2><span class="row" style="gap:6px"><button class="o" id="dayShare" style="padding:4px 10px;font-size:13px">Share</button><button class="o" id="dayEdit" style="padding:4px 10px;font-size:13px">Edit</button><button class="o danger" id="dayDel" style="padding:4px 10px;font-size:13px">Delete</button></span><span class="muted">${dateOf(d.day).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}</span></div>
    <p style="margin:10px 0 4px"><b style="font-size:34px">${d.total}</b> <b style="color:${TC[b.t]};font-size:18px">${b.n}</b> <span class="muted">${esc(b.txt)}</span></p>
    ${d.pct!=null?`<p style="margin:0 0 6px">Better than <b>${d.pct}%</b> of that day’s players${pOthers.length>=3?` <span class="muted">(you usually beat ${r0(mean(pOthers))}%)</span>`:''}</p>`:''}
    ${chips.length?`<p style="margin:0 0 6px">${chips.join(' <span class="muted">·</span> ')}</p>`:''}
    <p class="muted" style="margin:0 0 12px">Total depth of all your dives after this one: ${fk(after)}${passed.length?`. It passed ${passed.map(esc).join(', ')}`:''}</p>
    <div id="noteBox">${d.note?`<div class="note">${esc(d.note)}</div>`:''}<button class="o" id="noteEdit" style="padding:4px 10px;font-size:13px;margin:0 0 12px">${d.note?'Edit note':'Add a note'}</button></div>`;
  const wire=()=>{$('dayShare').onclick=()=>openShare(d);$('dayEdit').onclick=()=>morph($('dayView'),()=>renderEdit(d));$('dayDel').onclick=e=>{if(armDel(e.currentTarget))deleteDay(d.day)};$('noteEdit').onclick=()=>grow($('noteBox'),()=>editNote(d))};
  if(!d.rounds||d.rounds.length!==7){$('dayView').innerHTML=h+'<p class="muted">Only the score was logged for this day, so there are no answers to show.</p>';wire();return}
  const rs=d.rounds, hasPicks=rs.some(r=>r.picks!=null);
  const ca={};CATS.forEach(c=>{const a=R.filter(r=>r.cat===c&&r.day!==d.day);if(a.length>=MINC)ca[c]=mean(a.map(r=>r.p))});
  h+=`<p style="margin:0 0 10px">${[100,85,60,30,10,0].filter(t=>rs.some(r=>r.p===t)).map(t=>`${tierDot(t)}${rs.filter(r=>r.p===t).length}× ${TIER[t]}`).join(' &nbsp;')}</p>
    <div class="tscroll"><table class="rounds"><tr><th class="n">#</th><th>Question</th><th>Your answer</th><th class="n">Points</th><th>Category</th><th class="n">vs your usual</th>${hasPicks?'<th class="n">Picked by</th>':''}</tr>
    ${rs.map((r,k)=>{const dv=ca[r.cat]!=null?r.p-ca[r.cat]:null;const blank=r.un&&(r.a==='—'||r.a==='-'||!r.a.trim());
      return `<tr><td class="n">${k+1}</td><td>${esc(r.q)}</td><td>${blank?'<span class="muted">nothing typed</span>':esc(r.a)+(r.un?' <span class="pill">not accepted</span>':'')}${r.pl?' <span class="pill">PL</span>':''}</td>
      <td class="n" style="white-space:nowrap"><b style="color:${TC[r.p]}">${r.p}</b> <span class="muted">${TIER[r.p]}</span></td><td>${esc(r.cat)}</td>
      <td class="n">${dv==null?'<span class="muted">–</span>':sign(r0(dv))}</td>${hasPicks?`<td class="n">${r.picks!=null?r.picks.toLocaleString('en'):'–'}</td>`:''}</tr>`}).join('')}</table></div>
    <p class="muted" style="margin:8px 0 0;font-size:13px">“vs your usual” compares each answer with your average in that category on other days${Object.keys(ca).length<CATS.length?'; – means too few questions in that category yet':''}.</p>`;
  $('dayView').innerHTML=h;wire();
}
function editNote(d){
  $('noteBox').innerHTML=`<textarea id="noteText" maxlength="${NOTE_MAX}" style="min-height:70px;font:inherit" placeholder="A line of your own, e.g. played on the bus, knew it but timed out…">${esc(d.note||'')}</textarea>
    <div class="row" style="margin:6px 0 12px"><button class="b" id="noteSave">Save note</button><button class="o" id="noteCancel">Cancel</button><span class="muted" id="noteLeft"></span></div>`;
  const ta=$('noteText'),left=()=>{$('noteLeft').textContent=`${NOTE_MAX-ta.value.length} characters left`};left();ta.oninput=left;ta.focus();
  const back=fn=>{const h=$('noteBox').getBoundingClientRect().height;fn();const b=$('noteBox');if(b)settle(b,h)};$('noteCancel').onclick=()=>back(renderDay);
  $('noteSave').onclick=()=>{const v=ta.value.trim().slice(0,NOTE_MAX),had=!!d.note;
    if(v===(d.note||'')){back(renderDay);return}
    back(()=>commit(v?(had?'Note updated.':'Note saved.'):'Note removed.',()=>{const x=store.days.find(y=>y.day===d.day);if(!x)return;if(v)x.note=v;else delete x.note}))}}
// edit a saved day: day number, score or rounds, better-than %
function renderEdit(d){
  const full=d.rounds&&d.rounds.length===7, P=[0,10,30,60,85,100];
  let h=`<h2 style="font-size:20px;margin:0 0 10px">Edit day #${d.day}</h2>
    <div class="row" style="margin-bottom:10px"><label>Day # <input id="eDay" type="number" min="1" step="1" value="${d.day}" style="width:90px"></label>
    ${full?`<span>Score <b id="eSum">${d.total}</b> <span class="muted">(sum of the rounds)</span></span>`:`<label>Score <input id="eTotal" type="number" min="0" max="700" step="5" value="${d.total}" style="width:90px"></label>`}
    <label>Better than <input id="ePct" type="number" min="0" max="100" step="1" value="${d.pct??''}" style="width:70px"> %</label></div>`;
  if(full)h+=`<div class="tscroll"><table class="ed"><tr><th class="n">#</th><th>Question</th><th>Answer</th><th>Points</th><th>Category</th><th>Not accepted</th><th>PL</th></tr>${d.rounds.map((r,i)=>`<tr>
    <td class="n">${i+1}</td><td><input type="text" data-e="q" data-i="${i}" value="${esc(r.q)}" aria-label="Question ${i+1}"></td><td><input type="text" data-e="a" data-i="${i}" value="${esc(r.a)}" aria-label="Answer ${i+1}"></td>
    <td><select data-e="p" data-i="${i}" aria-label="Points ${i+1}">${P.map(x=>`<option value="${x}"${x===r.p?' selected':''}>${x} ${TIER[x]}</option>`).join('')}</select></td>
    <td><select data-e="cat" data-i="${i}" aria-label="Category ${i+1}">${CATS.map(c=>`<option${c===r.cat?' selected':''}>${esc(c)}</option>`).join('')}</select></td>
    <td><label class="row" style="gap:4px;font-size:13px"><input type="checkbox" data-e="un" data-i="${i}"${r.un?' checked':''}> not accepted</label></td>
    <td><label class="row" style="gap:4px;font-size:13px"><input type="checkbox" data-e="pl" data-i="${i}"${r.pl?' checked':''}> PL</label></td></tr>`).join('')}</table></div>
    <p class="muted" style="margin:6px 0 0;font-size:13px">Leave the answer empty if nothing was typed.</p>`;
  h+=`<div class="row" style="margin-top:12px"><button class="b" id="eSave">Save changes</button><button class="o" id="eCancel">Cancel</button></div><div id="eMsg" class="msg"></div>`;
  $('dayView').innerHTML=h;window.scrollTo(0,0);
  const sel=k=>[...$('dayView').querySelectorAll(`[data-e="${k}"]`)];
  if(full)sel('p').forEach(s=>s.onchange=()=>{$('eSum').textContent=sel('p').reduce((a,x)=>a+ +x.value,0)});
  $('eCancel').onclick=()=>morph($('dayView'),renderDay);
  $('eSave').onclick=()=>{
    const n=Number($('eDay').value), pv=$('ePct').value.trim(), pct=pv===''?null:Number(pv);
    if($('eDay').value===''||!Number.isInteger(n)||n<1||n>DAY_MAX)return alertMsg('eMsg',n>DAY_MAX?'That day number is too high.':'Enter a day number of 1 or higher.',true);
    if(n!==d.day&&store.days.some(x=>x.day===n))return alertMsg('eMsg',`Day #${n} is already saved. Delete that day first, or pick another number.`,true);
    if(pct!=null&&(!Number.isInteger(pct)||pct<0||pct>100))return alertMsg('eMsg','“Better than” must be a whole number from 0 to 100, or empty.',true);
    let total=d.total,rounds=d.rounds;
    if(full){rounds=d.rounds.map((r,i)=>{const a=sel('a')[i].value.trim(),un=sel('un')[i].checked||!a,q=sel('q')[i].value.trim()||r.q,cat=sel('cat')[i].value;
        const o={...r,q,a:a||'—',p:un?0:+sel('p')[i].value,un,cat,pl:!un&&sel('pl')[i].checked};if(cat!==r.cat||q!==r.q)delete o.chk;return o});
      total=rounds.reduce((a,r)=>a+r.p,0)}
    else{const s=Number($('eTotal').value);if($('eTotal').value===''||!Number.isInteger(s)||s<0||s>700||s%5)return alertMsg('eMsg','Enter a score between 0 and 700, in steps of 5.',true);total=s}
    const old=d.day;dayOpen=n;
    commit(`Day #${n} updated.`,()=>{const x=store.days.find(y=>y.day===old);if(!x)return;Object.assign(x,{day:n,total,pct,rounds})},()=>{dayOpen=old});
    window.scrollTo(0,0)};
}

/* ---------- backup ---------- */
// besides dives, a backup carries goals and how the dashboard is set up
const LOOK={open:KEY+'-open'};
const GOAL_R={avg:[5,700],rate:[1,100],dive:[5,700],run:[2,60]};
const goalKey=g=>[g.t,g.v,g.s].join();
const lookGet=()=>Object.fromEntries(Object.entries(LOOK).map(([k,x])=>[k,lsGet(x)]).filter(([,v])=>v!=null));
function lookPut(o){for(const k in LOOK){if(o[k]==null)try{localStorage.removeItem(LOOK[k])}catch(_){}else lsSet(LOOK[k],o[k])}lookApply()}
function lookApply(){cardOpen=openGet();applyFold()}
function backupExtra(){const g=goalsGet(),l=lookGet();return {...(g.length?{goals:g}:{}),...(Object.keys(l).length?{look:l}:{})}}
// goals already here and settings already chosen on this device are left as they are
function extraIn(t){let d;try{d=JSON.parse(t)}catch(_){return null}if(!d||typeof d!=='object')return null;
  const have=new Set(goalsGet().map(goalKey)),goals=(Array.isArray(d.goals)?d.goals:[]).slice(0,50).filter(g=>g&&typeof g.t==='string'&&Object.hasOwn(GOAL_R,g.t)&&Number.isInteger(g.v)&&g.v>=GOAL_R[g.t][0]&&g.v<=GOAL_R[g.t][1]&&Number.isInteger(g.s)&&g.s>=1&&g.s<=999999)
    .map(({t,v,s})=>({t,v,s})).filter(g=>{const k=goalKey(g);return !have.has(k)&&have.add(k)}).slice(0,12);
  const look={};if(d.look&&typeof d.look==='object')for(const k in LOOK)if(typeof d.look[k]==='string'&&d.look[k].length<2000&&lsGet(LOOK[k])==null)look[k]=d.look[k];
  return goals.length||Object.keys(look).length?{goals,look}:null}
function extraAdd(x){goalsSet([...goalsGet(),...x.goals]);if(Object.keys(x.look).length)lookPut({...lookGet(),...x.look})}
const goalsTxt=x=>x&&x.goals.length?`${x.goals.length} goal${x.goals.length>1?'s':''}`:'';
// puts goals and settings back as they are now
function extraSnap(){const g=goalsGet(),l=lookGet();return ()=>{goalsSet(g);lookPut(l)}}
const BK_KEY=KEY+'-lastbackup';
function lastBackup(){try{const v=+localStorage.getItem(BK_KEY);return v>0?v:null}catch(_){return null}}
function agoTxt(ms){const a=new Date(ms),b=new Date(),n=Math.round((new Date(b.getFullYear(),b.getMonth(),b.getDate())-new Date(a.getFullYear(),a.getMonth(),a.getDate()))/864e5);return n<=0?'today':n===1?'yesterday':n+' days ago'}
const bkDate=ms=>new Date(ms).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
function renderBackupInfo(){const t=lastBackup();$('backupInfo').textContent=t?`Last backup: ${agoTxt(t)} (${bkDate(t)}).`:'No backup made in this browser yet.'}
// dives added since the last backup; backups made before 1.8.2 didn't note how many dives they had, so for those it goes by date
const BKN_KEY=BK_KEY+'-n';
function unsaved(days){const t=lastBackup();if(!t)return days.length;const v=lsGet(BKN_KEY);if(v==null)return days.filter(d=>dateOf(d.day).getTime()>t).length;if(+v>days.length)lsSet(BKN_KEY,String(days.length));return Math.max(0,days.length-v)}
function markBackup(){try{localStorage.setItem(BK_KEY,String(Date.now()));localStorage.setItem(BKN_KEY,String((DEMO?realStore:store).days.length))}catch(_){}renderBackupInfo();$('bkReminder').innerHTML=''}
function renderBkReminder(days){const el=$('bkReminder'),t=lastBackup(),n=DEMO?0:unsaved(days),due=n>=7;
  el.innerHTML=due?`<div class="banner"><span>${t?`${n} dives aren’t in a backup yet. The last one was ${agoTxt(t)}.`:'You haven’t made a backup yet.'} A backup keeps your dives safe if this browser’s data is cleared.</span><button class="o" id="goBackup" style="padding:4px 10px">Back up now</button></div>`:'';
  if(due)$('goBackup').onclick=()=>{if(!DEMO&&bkFile('{}'))$('btnShareBackup').click();else showView('data')}}
const bkName=()=>`krillion-backup-${new Date().toISOString().slice(0,10)}.json`;
function bkFile(txt=backupText()){for(const type of ['application/json','text/plain']){try{const f=new File([txt],bkName(),{type});if(navigator.canShare&&navigator.canShare({files:[f]}))return f}catch(_){}}return null}
if(bkFile('{}')){$('btnShareBackup').classList.remove('hidden');$('shareBkHint').classList.remove('hidden');$('btnExport').classList.replace('b','o')}
$('btnShareBackup').onclick=async()=>{const f=bkFile();if(!f)return;try{await navigator.share({files:[f],title:'Trackrill backup'});markBackup();alertMsg('dataMsg','Backup sent. To restore it, share the file to Trackrill or use Import backup on the other device.',false)}catch(e){if(e&&e.name==='AbortError')return;alertMsg('dataMsg','Sharing didn’t work here. Use Download backup file instead.',true)}};
async function askPersist(){try{if(navigator.storage&&navigator.storage.persist&&!(await navigator.storage.persisted()))await navigator.storage.persist()}catch(_){}}

let DL=null;try{if(window.claude&&typeof window.claude.use==='function')window.claude.use('downloads').then(x=>{DL=x}).catch(()=>{})}catch(_){}
function download(name,text,type){if(DL){DL.save({filename:name,data:text}).catch(()=>alertMsg('dataMsg','The download was cancelled or blocked. Try again, or use Send backup if you see it.',true));return}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
$('btnExport').onclick=()=>{download(bkName(),backupText(),'application/json');markBackup();alertMsg('dataMsg','Backup file saved, usually in Downloads. To restore it, use Import backup.',false)};
$('btnPasteRestore').onclick=()=>{try{const d=JSON.parse($('restoreText').value);if(!Array.isArray(d.days))throw 0;const fr=backupFriends($('restoreText').value),ex=extraIn($('restoreText').value);
  const ok=migrate({v:d.v,days:d.days.map(normDay).filter(Boolean)}).days;syncStore();if(clashes(ok).length){const v=$('restoreText').value;$('restoreText').value='';takeText(v,'text');return}if(!ok.length&&!fr)throw 0;const got=[ok.length?`${ok.length} day${ok.length===1?'':'s'}`:'',fr?friendsNote(fr):'',goalsTxt(ex)].filter(Boolean).join(', ');mergeIn(ok,`Restored ${got}.`,fr,ex);
  $('restoreText').value='';alertMsg('dataMsg',`Restored ${got}, merged with what was here.`,false)}
  catch(_){alertMsg('dataMsg','That text is not a Krillion tracker backup.',true)}};
// plain numbers are left alone; anything else starting like a formula gets a leading apostrophe
const csvText=v=>typeof v==='string'&&/^\s*[=+\-@＝＋－＠]./.test(v)&&!/^[+\-]?[\d.,]+$/.test(v)?"'"+v:v;
$('btnCsv').onclick=()=>{
  const rows=[['day','date','round','question','answer','points','category','polish','no_match','picks']];
  for(const d of sorted())(d.rounds||[]).forEach((r,i)=>rows.push([d.day,dateOf(d.day).toISOString().slice(0,10),i+1,csvText(r.q),csvText(r.a),r.p,r.cat,r.pl?1:0,r.un?1:0,r.picks??'']));
  download('krillion-answers.csv','﻿'+rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n'),'text/csv');
};
// one day from two copies: a copy with all 7 answers beats one without; your note, and figures the new copy lacks, are kept
// clashes: a copy without the answers a saved day has, one with other answers or points, or one with another note
function clashes(list,got){const m=new Map(store.days.map(d=>[d.day,d])),C=[];
  list.forEach(nu=>{const old=m.get(nu.day);if(!old)return;const F=fullDay(old),G=fullDay(nu),rows=F&&G?old.rounds.map((r,i)=>[i,r,nu.rounds[i]]).filter(([,a,b])=>a.p!==b.p||a.a.trim().toLowerCase()!==b.a.trim().toLowerCase()):[];
    const why=F&&!G?'cut':rows.length?'diff':!F&&!G&&old.total!==nu.total?'score':old.note&&nu.note&&old.note!==nu.note?'note':'';
    if(why)C.push({day:nu.day,old,nu,why,rows,got:got?got(nu.day):null,pick:'old'})});return C}
const clashWhy=c=>c.why==='cut'?(c.got!=null?`this copy has only ${c.got} of 7 answers`:'this copy has only the score'):c.why==='diff'?`${c.rows.length} answer${c.rows.length>1?'s are':' is'} different`:c.why==='score'?'the score is different':'the note is different';
// what each choice does, said before it's made
const clashDoes=(c,p)=>p==='old'?'Nothing changes.':(c.why==='cut'?'Your 7 saved answers are deleted and only the score is kept':c.why==='note'?'The rest of the day comes from it too':'The saved copy is replaced')+(c.old.note?c.nu.note&&c.nu.note!==c.old.note?', and your note is replaced.':', but your note stays.':'.');
function clashHtml(C,src){if(!C.length)return '';const S=30,cell=d=>`${d.total} points<br>${fullDay(d)?'7 answers':'score only'}${d.note?`<br>note: “${esc(d.note)}”`:''}`,an=r=>`${r.un&&(r.a==='—'||r.a==='-'||!r.a.trim())?'nothing typed':esc(r.a)} (${r.p})`;
  const opt=(c,i,p,t)=>`<label class="cfo"><input type="radio" name="cf${i}" data-cf="${i}" value="${p}"${c.pick===p?' checked':''}><span><b>${t}</b><br><span class="muted">${clashDoes(c,p)}</span></span></label>`;
  return `<div class="cfb"><b>${C.length===1?'One day clashes':`${C.length} days clash`} with what you’ve saved</b><p class="muted" style="margin:2px 0 6px">${Tap} a day to compare and choose. Until you do, the saved copy stays.</p>${C.length>1?`<div class="row" style="margin-bottom:6px"><button type="button" class="o" data-cfall="old">Keep all saved</button><button type="button" class="o" data-cfall="new">Use all from ${src}</button></div>`:''}
  ${C.slice(0,S).map((c,i)=>`<details class="cf"${C.length===1?' open':''}><summary><span><b>${dayDate(c.day)}</b> · dive #${c.day}<br><span class="muted">${clashWhy(c)}</span></span><span class="pill" data-cfs="${i}">${c.pick==='old'?'keep saved':'use new'}</span></summary>
    <table><tr><th></th><th>Saved now</th><th>From ${src}</th></tr><tr><td class="muted">All</td><td>${cell(c.old)}</td><td>${c.got!=null&&c.why==='cut'?`${c.nu.total} points<br>${c.got} of 7 answers`:cell(c.nu)}</td></tr>${c.rows.map(([k,a,b])=>`<tr><td class="muted">R${k+1}</td><td>${an(a)}</td><td>${an(b)}</td></tr>`).join('')}</table>
    ${opt(c,i,'old','Keep the saved copy')}${opt(c,i,'new',`Use the copy from ${src}`)}</details>`).join('')}${C.length>S?`<p class="muted" style="margin:6px 0 0">${C.length-S} more days clash. They follow “Keep all saved” or “Use all from ${src}”.</p>`:''}</div>`}
function clashWire(box,C,done){const show=()=>{C.forEach((c,i)=>{const s=box.querySelector(`[data-cfs="${i}"]`);if(!s)return;s.textContent=c.pick==='old'?'keep saved':'use new';box.querySelectorAll(`[data-cf="${i}"]`).forEach(r=>{r.checked=r.value===c.pick})});if(done)done()};
  box.querySelectorAll('[data-cf]').forEach(r=>r.onchange=()=>{C[+r.dataset.cf].pick=r.value;show()});
  box.querySelectorAll('[data-cfall]').forEach(b=>b.onclick=()=>{C.forEach(c=>{c.pick=b.dataset.cfall});show()});show()}
const pickOf=C=>{const m=new Map(C.map(c=>[c.day,c.pick]));return n=>m.get(n)};
const fullDay=d=>!!(d&&d.rounds&&d.rounds.length===7);
function mergeDay(old,nu,pick){if(!old)return nu;if(pick==='new')return {...nu,...(nu.note||old.note?{note:nu.note||old.note}:{})};if(pick==='old')return old;const keep=fullDay(old)&&!fullDay(nu),d={...(keep?old:nu)},o=keep?nu:old;
  if(d.pct==null&&o.pct!=null&&o.total===d.total)d.pct=o.pct;
  if(!keep&&fullDay(old))d.rounds=d.rounds.map((r,i)=>r.picks==null&&old.rounds[i].picks!=null&&old.rounds[i].q===r.q&&old.rounds[i].a===r.a?{...r,picks:old.rounds[i].picks}:r);
  const note=old.note||nu.note;if(note)d.note=note;return d}
function mergeIn(list,msg,fr,ex,pick){const b1=fr?friendsSnap():null,b2=ex?extraSnap():null,back=b1||b2?()=>{if(b1)b1();if(b2)b2()}:null;commit(msg,()=>{if(fr)addFriends(fr);if(ex)extraAdd(ex);const map=new Map(store.days.map(x=>[x.day,x]));list.forEach(x=>map.set(x.day,mergeDay(map.get(x.day),x,pick&&pick(x.day))));store.days=[...map.values()]},back||undefined)}
$('fileImport').onchange=e=>{
  const f=e.target.files[0];if(!f)return;if(f.size>FILE_MAX){e.target.value='';hideModal('mgModal');badImport('That file is too big to be a Trackrill backup, so nothing was added.');return}const rd=new FileReader();
  rd.onload=()=>{e.target.value='';hideModal('mgModal');takeText(String(rd.result||''),'file')};
  rd.onerror=()=>{e.target.value='';alertMsg('dataMsg','That file couldn’t be read. Try saving it again.',true)};
  rd.readAsText(f);
};
// a backup (JSON), a move link, or neither, found in a file or shared text
function backupDays(t){try{const d=JSON.parse(t);if(!d||!Array.isArray(d.days))return null;const ok=migrate({v:d.v,days:d.days.map(normDay).filter(Boolean)}).days;return ok.length?ok:null}catch(_){return null}}
function findMove(t){const m=String(t).match(/#move=([A-Za-z0-9_.\-]+)/);return m?m[1]:null}
// decide what came in and ask before adding anything; returns false if it is not a backup or move link
function takeText(t,from){const days=backupDays(t.trim()),bf=backupFriends(t.trim());if(days||bf){askImport(days||[],from,bf,extraIn(t.trim()));return true}
  const mv=findMove(t);if(mv){openMove(mv);return true}
  const fr=findFriend(t);if(fr){openFriend(fr);return true}
  if(from==='file'){badImport('That file isn’t a Trackrill backup, so nothing was added. On the other device, use <b>Send backup</b> or <b>Download backup file</b> and send the file it makes.');return true}
  return false}
function badImport(html){$('moveTitle').textContent='Nothing added';$('moveTxt').innerHTML=html;$('moveGo').classList.add('hidden');$('moveNo').textContent='OK';showModal('moveModal')}
function askImport(days,from,fr,ex){const s=[...days].sort((a,b)=>a.day-b.day),have=new Set(store.days.map(d=>d.day)),both=s.filter(d=>have.has(d.day)).length,clash=clashes(s),same=both-clash.length,fresh=s.length-both,kept=store.days.filter(d=>!s.some(x=>x.day===d.day)).length;
  const what=from==='link'?'This link carries':'This backup has',n=x=>`${x} dive${x===1?'':'s'}`;
  $('moveTitle').textContent=from==='link'?'Add dives from another device?':s.length?'Add dives from this backup?':'Add friends from this backup?';
  let h=s.length?`${what} <b>${n(s.length)}</b> (#${s[0].day}–#${s.at(-1).day}).`:`${what} no dives.`;
  if(!s.length);else if(!store.days.length)h+=` They’ll be added to Trackrill on this device.`;
  else{h+=fresh?` ${fresh===s.length?'All of them are':fresh+' of them '+(fresh>1?'are':'is')} new and will be added.`:'';
    h+=same?` ${same} ${same>1?'are':'is'} already here and will be replaced by the ${from==='link'?'link':'file'}’s version.`:'';
    h+=kept?` Your other ${n(kept)} on this device stay as they are.`:''}
  if(goalsTxt(ex))h+=` It also brings ${goalsTxt(ex)}.`;
  if(fr)h+=`<label class="fsr"><input type="checkbox" id="impFr" checked> <span>Also add ${friendsNote(fr)}</span></label>`;
  h+=' You can undo it right after.';
  $('moveTxt').innerHTML=h+clashHtml(clash,from==='link'?'the link':'the backup');clashWire($('moveTxt'),clash);$('moveGo').classList.remove('hidden');$('moveGo').textContent='Add them';$('moveNo').textContent='Cancel';
  $('moveGo').onclick=()=>{if(tourStep)endTour();if(DEMO)exitDemo(true);hideModal('mgModal');const F=fr&&$('impFr').checked?fr:null;hideModal('moveModal');if(!s.length&&!F)return;mergeIn(s,`Added ${[s.length?n(s.length):'',...(F?(k=>[k?`${k} leaderboard${k===1?'':'s'}`:'',F.list.length?'friends':k?'':'your card name'])(F.boards.filter(x=>!x.off).length):[])].filter(Boolean).join(', ').replace(/, ([^,]*)$/,' and $1')} from the ${from==='link'?'link':'backup'}.`,F,ex,pickOf(clash));showView(s.length?'dash':'friends')};showModal('moveModal')}
$('btnReset').onclick=e=>{const b=e.target;if(b.dataset.armed!=='1'){b.dataset.armed='1';b.textContent=`${Tap} again to reset`;setTimeout(()=>{b.dataset.armed='';b.textContent='Delete all data'},4000);return}
  const b1=friendsSnap(),b2=extraSnap();commit('All data deleted.',()=>{store={v:DATA_V,days:seed()};if(!store.days.length){friendsClear();goalsSet([])}},()=>{b1();b2()});b.dataset.armed='';b.textContent='Delete all data';alertMsg('dataMsg','All data deleted.',false)};

/* ---------- 1.7: look back (Explore tab, category pages, month recap, score spread, score chart options) ---------- */
const isFull=d=>!!(d.rounds&&d.rounds.length===7);
const isBlank=r=>r.un&&(r.a==='—'||r.a==='-'||!r.a.trim());
// a dive's date in lists: short, with the year only when it isn't this year; the full date and dive number on hover
// (formatters are kept, since making a new one per date is slow in long lists)
const DF_S=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'UTC'}),DF_L=new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
const dShort=n=>{const d=dateOf(n),y=d.getUTCFullYear();return DF_S.format(d)+(y===new Date().getFullYear()?'':` ${String(y).slice(2)}`)};
const dLong=n=>`${DF_L.format(dateOf(n))} · dive #${n}`;
const dLink=(n,cls='')=>`<button class="lnk dl ${cls}" data-day="${n}" title="${dLong(n)}">${dShort(n)}</button>`;
const monYear=k=>`${MONTHS[k%12]} ${Math.floor(k/12)}`;
const MONTH_MIN=5; // a month needs this many dives before it gets its own stats
function monthsOf(days){const by=new Map();days.forEach(d=>{const k=ymOf(d.day);if(!by.has(k))by.set(k,[]);by.get(k).push(d)});return by}
const goodMonths=by=>[...by.keys()].filter(k=>by.get(k).length>=MONTH_MIN).sort((a,b)=>b-a);
const opts=(list,sel)=>list.map(([v,t])=>`<option value="${esc(v)}"${String(v)===String(sel)?' selected':''}>${esc(t)}</option>`).join('');
const FMTS=[['ex','With an example (“like X”)',q=>/\(like |like the |like an? /i.test(q)],['let','Letter and word rules',q=>LETTER.test(q)],['num','With a number threshold',q=>/\d/.test(q)]];
const NOFMT='No special format';
const fmtsOf=q=>{const o=FMTS.filter(f=>f[2](q)).map(f=>f[1]);return o.length?o:[NOFMT]};
const answerHtml=r=>isBlank(r)?'<span class="muted">nothing typed</span>':r.un?`<span class="muted">typed “${esc(r.a)}”, not accepted</span>`:`<b>${esc(r.a)}</b>${r.pl?' <span class="pill">PL</span>':''}`;
const qRow=(r,cat)=>`<div class="qr"><div class="qq">${esc(r.q)}${cat?` <span class="muted">· ${esc(r.cat)}</span>`:''}</div><div class="qa">${answerHtml(r)}</div><div class="qp" style="color:${TC[r.p]}">${cat===''?'':`${r.p} <span class="muted">${TIER[r.p]}</span>`}</div>${dLink(r.day,"qd")}</div>`;

/* numbers for a set of dives, and a table that puts two sets side by side */
function setStats(list){const tt=list.map(d=>d.total),R=allRounds(list.filter(isFull)),pcts=list.filter(d=>d.pct!=null).map(d=>d.pct),share=f=>R.length?R.filter(f).length/R.length*100:null;
  const cats=CATS.map(c=>{const a=R.filter(r=>r.cat===c);return {c,n:a.length,avg:mean(a.map(r=>r.p))}}),ranked=cats.filter(x=>x.n>=4).sort((a,b)=>b.avg-a.avg);
  return {n:list.length,avg:mean(tt),best:tt.length?Math.max(...tt):0,dc:share(r=>r.p>=85),miss:share(r=>r.p===0),pct:pcts.length>=3?mean(pcts):null,m:tt.reduce((x,y)=>x+y,0)*10,R,cats,top:ranked[0],low:ranked.length>1?ranked.at(-1):null}}
const chgTxt=(x,y,inv)=>x==null||y==null?'':(()=>{const v=r0(x-y);return v===0?'<span class="muted">same</span>':`<b style="color:${(v>0)!==!!inv?'var(--good)':'var(--bad)'}">${v>0?'+':''}${v}</b>`})();
function cmpTable(nA,a,nB,b,more){
  const ch=chgTxt,pct=x=>x==null?'–':r0(x)+'%';
  const rows=[[more?'Dives':'Days logged',b.n,a.n,''],['Average',r0(b.avg),r0(a.avg),ch(a.avg,b.avg)],['Best day',b.best,a.best,ch(a.best,b.best)],
    ['Deep cuts or better',pct(b.dc),pct(a.dc),ch(a.dc,b.dc)],['Misses',pct(b.miss),pct(a.miss),ch(a.miss,b.miss,true)],
    ...(more&&(a.pct!=null||b.pct!=null)?[['Better than (avg)',pct(b.pct),pct(a.pct),ch(a.pct,b.pct)]]:[]),
    ['Best category',b.top?esc(b.top.c):'–',a.top?esc(a.top.c):'–',''],['Weakest category',b.low?esc(b.low.c):'–',a.low?esc(a.low.c):'–','']];
  return `<table class="mt"><tr><th></th><th class="n">${esc(nB)}</th><th class="n">${esc(nA)}</th><th class="n">Change</th></tr>${rows.map(r=>`<tr><td>${r[0]}</td><td class="n">${r[1]}</td><td class="n">${r[2]}</td><td class="n">${r[3]}</td></tr>`).join('')}</table>`}

// do groups of days really score differently? Shuffles the scores 1,000 times and says yes only if chance gives a gap this big less than 1 time in 100
function realGap(days,of){const v=days.map(d=>d.total),g=days.map(of),n={};g.forEach(k=>n[k]=(n[k]||0)+1);if(Object.keys(n).length<2)return false;
  const gap=()=>{const s={};for(let i=0;i<v.length;i++)s[g[i]]=(s[g[i]]||0)+v[i];let x=0;for(const k in s)x+=s[k]*s[k]/n[k];return x},was=gap()-1e-6;let seed=7,hit=0;
  for(let r=0;r<1000;r++){for(let i=v.length-1;i>0;i--){seed=(seed*1103515245+12345)%2147483648;const j=Math.floor(seed/2147483648*(i+1));[v[i],v[j]]=[v[j],v[i]]}if(gap()>=was&&++hit>=9)return false}return true}
const wdIx=d=>(dateOf(d.day).getUTCDay()+6)%7, wdReal=days=>days.length>=GATE.week&&realGap(days,wdIx);
function renderWeek(days){const on=wdReal(days);$('gWeek').classList.toggle('hidden',!on);if(!on){if(charts.cWeek){charts.cWeek.destroy();delete charts.cWeek}return}
  const wv=WDN.map((w,i)=>{const a=days.filter(d=>wdIx(d)===i).map(d=>d.total);return {w:w.slice(0,3),v:r0(mean(a)),n:a.length}});
  chart('cWeek',{type:'bar',data:{labels:wv.map(x=>`${x.w} (${x.n})`),datasets:[{data:wv.map(x=>x.v),backgroundColor:css('--acc'),borderRadius:4,maxBarThickness:32}]},options:barOpts(css('--sub'),css('--line'),'avg score')})}

/* ---------- month vs month, any pair ---------- */
let mvA=null,mvB=null;
function renderMonth(days){
  const by=monthsOf(days),ks=goodMonths(by),el=$('gMonth'),pick=$('monthPick');
  const pair=ks.find(k=>by.has(k-1)&&by.get(k-1).length>=MONTH_MIN);
  let A=pair??null,B=pair!=null?pair-1:null;
  if(A==null&&ks.length>=2){A=ks[0];B=ks[1]}
  if(A==null){$('monthTitle').textContent='Month vs month';pick.classList.add('hidden');el.querySelector('.gbody').classList.add('hidden');
    const cur=by.get(ymOf(days.at(-1).day))||[];el.querySelector('.glock').innerHTML=`<div class="lock"><b>Needs two months with ${MONTH_MIN}+ days each</b><br>This month has ${cur.length} so far.<div class="bar"><i style="width:${Math.min(100,r0(cur.length/MONTH_MIN*100))}%"></i></div></div>`;return}
  if(ks.includes(mvA)&&ks.includes(mvB)&&mvA!==mvB){A=mvA;B=mvB}else mvA=mvB=null;
  el.querySelector('.gbody').classList.remove('hidden');el.querySelector('.glock').innerHTML='';
  const yr=Math.floor(A/12)!==Math.floor(B/12)&&Math.abs(A-B)>1,nm=k=>yr?monYear(k):MONTHS[k%12],sh=k=>MONTHS[k%12].slice(0,3)+(yr?` ${Math.floor(k/12)}`:'');
  $('monthTitle').textContent=`${nm(A)} vs ${nm(B)}`;
  pick.classList.toggle('hidden',ks.length<3);
  if(ks.length>=3){const o=ks.map(k=>[k,monYear(k)]);$('mvB').innerHTML=opts(o,B);$('mvA').innerHTML=opts(o,A)}
  $('monthBody').innerHTML=cmpTable(sh(A),setStats(by.get(A)),sh(B),setStats(by.get(B)))}
// picking the month that's already on the other side swaps the two
$('mvA').onchange=$('mvB').onchange=e=>{const a=+$('mvA').value,b=+$('mvB').value,oldA=mvA,oldB=mvB,by=monthsOf(sorted()),ks=goodMonths(by);
  const pr=ks.find(k=>ks.includes(k-1)),wasA=oldA??(pr??ks[0]),wasB=oldB??(pr!=null?pr-1:ks[1]);
  mvA=a;mvB=b;if(a===b){if(e.target.id==='mvA')mvB=wasA;else mvA=wasB}
  renderMonth(sorted());tableHints()};

/* ---------- month recap ---------- */
let mrM=null;
function recapData(k,by){const list=by.get(k),s=setStats(list),tn=todayNum(),cur=tn!=null&&k>=ymOf(tn),prev=by.get(k-1),bestDays=list.filter(d=>d.total===s.best).map(d=>d.day);
  const mp=s.R.length?Math.max(...s.R.map(r=>r.p)):0;
  return {k,list,s,cur,prev:prev&&prev.length>=MONTH_MIN?setStats(prev):null,bestDays,mp,tops:mp>0?s.R.filter(r=>r.p===mp):[],tiers:[100,85,60,30,10,0].map(t=>[t,s.R.filter(r=>r.p===t).length])}}
// one Recap card: last week or a month. It opens on the month in the first week after one ends, or when there's no last week
let rcMode=null;
function renderMonthRecap(days){
  const by=monthsOf(days),ks=goodMonths(by),card=$('gRecap'),week=!card.classList.contains('hidden'),tn=todayNum(),now=tn!=null?ymOf(tn):Infinity,done=ks.find(k=>k<now);
  const fresh=done===now-1&&dateOf(tn).getUTCDate()<=7,m=ks.length&&(!week||(rcMode?rcMode==='m':fresh));
  card.classList.toggle('hidden',!week&&!ks.length);$('rcSeg').classList.toggle('hidden',!week||!ks.length);
  $('rcSeg').querySelectorAll('button').forEach(b=>{const on=(b.dataset.r==='m')===!!m;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  $('rcWeek').classList.toggle('hidden',!!m);$('rcMonth').classList.toggle('hidden',!m);if(!m)return;
  const k=ks.includes(mrM)?mrM:(done??ks[0]),x=recapData(k,by),s=x.s;
  const label=m=>monYear(m)+(m>=now?' so far':'');$('mrTitle').textContent=ks.length<2?label(k):'';
  const sel=$('mrPick');sel.classList.toggle('hidden',ks.length<2);sel.innerHTML=opts(ks.map(m=>[m,label(m)]),k);
  const li=[`Average <b>${r0(s.avg)}</b> per dive${x.prev?` (${deltaTxt(s.avg-x.prev.avg)} vs ${MONTHS[(k-1)%12]})`:''}`,
    `Best dive: <b>${s.best}</b> <span class="muted">(${x.bestDays.slice(-3).map(d=>dLink(d)).join(', ')})</span>`];
  if(x.tops.length)li.push(x.tops.length===1?`Best catch: <b>${esc(x.tops[0].a)}</b> for “${esc(x.tops[0].q)}” <span class="muted">(${x.mp}, ${TIER[x.mp]})</span>`:`Best catches: <b>${x.tops.length}</b> at ${x.mp} points <span class="muted">(${TIER[x.mp]})</span>, for example <b>${esc(x.tops.at(-1).a)}</b>`);
  if(s.top)li.push(`Strongest: <b>${esc(s.top.c)}</b> (${r0(s.top.avg)} avg)${s.low?` · Toughest: <b>${esc(s.low.c)}</b> (${r0(s.low.avg)} avg)`:''}`);
  li.push(`Depth: <b>${kmTxt(s.m)}</b>`);
  $('mrBody').innerHTML=`<ul class="tight" style="margin:0">${li.map(t=>`<li>${t}</li>`).join('')}</ul>${s.R.length?`<p style="margin:10px 0 0;font-size:14px">${x.tiers.filter(t=>t[1]).map(([t,n])=>`${tierDot(t)}${n}× ${TIER[t]}`).join(' &nbsp;')}</p>`:''}`;
  // other side of the card: the month's 7 best catches, rarest first when points are equal
  const top7=s.R.filter(r=>r.p>0).sort((a,b)=>b.p-a.p||(a.picks??1e9)-(b.picks??1e9)).slice(0,7);
  $('mrShare').onclick=()=>openShareWith(()=>drawRecap(x),`trackrill-${MONTHS[k%12].toLowerCase()}-${Math.floor(k/12)}.png`,`My ${monYear(k)}${x.cur?' so far':''} in Krillion: ${r0(s.avg)} on average, best ${s.best}`,top7.length===7?()=>drawAnswers({rounds:top7},$('shareCanvas'),'Best catches',[label(k),`${r0(s.avg)} per dive`]):null)}
const kmTxt=m=>m>=1000?`${(m/1000).toLocaleString('en',{maximumFractionDigits:m>=1e5?0:1})} km`:`${r0(m)} m`;
$('rcSeg').onclick=e=>{const b=e.target.closest('button');if(b&&!b.classList.contains('on')){rcMode=b.dataset.r;segOn(b);morph($('rcBody'),()=>{renderRecap(sorted());renderMonthRecap(sorted())})}};
$('mrPick').onchange=()=>{mrM=+$('mrPick').value;morph($('mrBody'),()=>{renderRecap(sorted());renderMonthRecap(sorted())})};
$('mrBody').addEventListener('click',e=>{const t=e.target.closest('[data-day]');if(t)openDay(+t.dataset.day)});
function drawRecap(o){
  const c=$('shareCanvas'),x=c.getContext('2d'),W=1080,H=1080,s=o.s,b=bearing(r0(s.avg));
  c.width=W;c.height=H;
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#103a62');g.addColorStop(1,'#04101f');x.fillStyle=g;x.fillRect(0,0,W,H);
  const F=(w,z)=>`${w} ${z}px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`;
  const box=(X,Y,w,h,r)=>{x.beginPath();if(x.roundRect)x.roundRect(X,Y,w,h,r);else x.rect(X,Y,w,h);x.fill()};
  const fit=(t,w,z,max)=>{do x.font=F(w,z);while(x.measureText(t).width>max&&--z>18)};
  x.textBaseline='alphabetic';x.textAlign='left';x.fillStyle='#8fa6bd';x.font=F(700,40);x.fillText('TRACKRILL',80,120);
  x.textAlign='right';x.font=F(600,40);x.fillText(`${monYear(o.k)}${o.cur?' so far':''}`,W-80,120);
  x.textAlign='center';x.fillStyle='#ffffff';x.font=F(800,220);x.fillText(String(r0(s.avg)),W/2,380);
  x.fillStyle='#b8c7d6';x.font=F(400,38);x.fillText('points per dive on average',W/2,442);
  x.fillStyle=TC[b.t];x.font=F(700,56);x.fillText(b.n,W/2,522);
  const T=[['Best dive',String(s.best)],['Depth',kmTxt(s.m)]];
  if(o.mp)T.push(['Best catch',TIER[o.mp]+(o.tops.length>1?` ×${o.tops.length}`:'')]);
  if(s.top)T.push(['Strongest category',s.top.c]);
  T.forEach(([l,v],i)=>{const X=80+(i%2)*470,Y=580+Math.floor(i/2)*150;x.fillStyle='#ffffff14';box(X,Y,450,130,22);x.textAlign='left';x.fillStyle='#8fa6bd';x.font=F(400,28);x.fillText(l,X+28,Y+46);x.fillStyle='#ffffff';fit(v,700,44,394);x.fillText(v,X+28,Y+100)});
  const tot=o.tiers.reduce((a,t)=>a+t[1],0);
  if(tot){let X=80;const wAll=920;o.tiers.filter(t=>t[1]).forEach(([t,n])=>{const w=n/tot*wAll;x.fillStyle=TC[t];x.fillRect(X,900,Math.max(2,w-4),44);if(w>=54){x.textAlign='center';x.fillStyle=t===0?'#ffffff':'#0b1a2b';x.font=F(700,26);x.fillText(pctTxt(n/tot*100),X+(w-4)/2,931)}X+=w});
    // names under the bar, spread evenly so short segments stay readable
    x.font=F(400,24);const L=o.tiers.filter(t=>t[1]),ws=L.map(([t])=>x.measureText(TIER[t]).width+26),gap=(920-ws.reduce((a,w)=>a+w,0))/Math.max(1,L.length-1),gp=Math.min(gap,46);let lx=80;x.textAlign='left';
    L.forEach(([t],i)=>{x.fillStyle=TC[t];x.beginPath();x.arc(lx+8,974,8,0,7);x.fill();x.fillStyle='#b8c7d6';x.fillText(TIER[t],lx+22,982);lx+=ws[i]+gp})}
  x.textAlign='center';x.fillStyle='#8fa6bd';x.font=F(400,30);x.fillText('Krillion daily dive · tracked with Trackrill',W/2,1045)}

/* ---------- daily score chart: lines to show, drag to zoom ---------- */
const TR_KEY=KEY+'-trend',LONG=30,LONG_GATE=45;
let trOn=(()=>{const d={d:1,a7:1,a30:0,avg:0};try{const s=JSON.parse(localStorage.getItem(TR_KEY));if(s&&typeof s==='object')for(const k in d)if(k in s)d[k]=s[k]?1:0}catch(_){}return d})();
// trHist: the ranges you zoomed in from, so Zoom out goes back one step
let trTools=false,trZoom=null,trHist=[],trSel=null,trDays=[];
function trGo(z){if(z)trHist.push(trZoom);else trHist=[];trZoom=z;renderTrend(sorted())}
function trBack(){trZoom=trHist.pop()||null;if(!trZoom)trHist=[];renderTrend(sorted())}
function renderTrend(days){
  const N=days.length,T=$('trBox'),O=$('trOpt');
  if(!gate('gTrend',N,GATE.trend,'The score trend')){[T,O,$('trInfo'),$('trOut')].forEach(e=>e.classList.add('hidden'));$('trendSub').textContent='';if(charts.cTrend){charts.cTrend.destroy();delete charts.cTrend}return}
  const tot=days.map(d=>d.total),sub=css('--sub'),grid=css('--line'),acc=css('--acc'),acc2=css('--acc2'),avgC=css('--good');
  let sum=0;const avail={d:1,a7:N>=GATE.avg7,a30:N>=LONG_GATE,avg:N>=GATE.avg7},on=k=>avail[k]&&trOn[k];
  const L={d:{label:'Daily score',data:tot,borderColor:acc,backgroundColor:acc,borderWidth:1.5,tension:0},
    a7:{label:'7-day average',data:tot.map((_,i)=>r0(mean(tot.slice(Math.max(0,i-6),i+1)))),borderColor:acc2,backgroundColor:acc2,borderWidth:2.5,pointRadius:0,borderDash:[6,4],tension:.3},
    a30:{label:`${LONG}-dive average`,data:tot.map((_,i)=>i<LONG-1?null:r0(mean(tot.slice(i-LONG+1,i+1)))),borderColor:'#9877ff',backgroundColor:'#9877ff',borderWidth:2.5,pointRadius:0,tension:.3},
    avg:{label:'Average so far',data:tot.map((t,i)=>{sum+=t;return r0(sum/(i+1))}),borderColor:avgC,backgroundColor:avgC,borderWidth:2,pointRadius:0,borderDash:[2,3],tension:.3}};
  let show=Object.keys(L).filter(on);if(!show.length)show=['d'];
  let lo=0,hi=N-1;
  if(trZoom){lo=days.findIndex(d=>d.day>=trZoom[0]);hi=days.findLastIndex?days.findLastIndex(d=>d.day<=trZoom[1]):days.reduce((a,d,i)=>d.day<=trZoom[1]?i:a,-1);if(lo<0||hi-lo<2){trZoom=null;trHist=[];lo=0;hi=N-1}}
  const vis=trDays=days.slice(lo,hi+1);
  $('trendSub').textContent=show.length===1?(show[0]==='d'?'':`: ${L[show[0]].label}`):show[0]==='d'&&show.length===2?` and ${L[show[1]].label}`:'';
  O.classList.toggle('hidden',N<GATE.avg7);if(!T._rv)T.classList.toggle('hidden',N<GATE.avg7||!trTools);O.setAttribute('aria-expanded',trTools);$('trInfo').classList.toggle('hidden',!!trZoom);$('trOut').classList.toggle('hidden',!trZoom);
  $('trLines').innerHTML=Object.keys(L).filter(k=>avail[k]).map(k=>`<button class="tg${show.includes(k)?' on':''}" data-l="${k}" aria-pressed="${show.includes(k)}"><i style="background:${L[k].borderColor}"></i>${L[k].label}</button>`).join('');
  const Z=[[30,'Last 30'],[90,'Last 90']].filter(([n])=>N>n),cur=!trZoom?'all':hi===N-1&&Z.some(([n])=>n===vis.length)?String(vis.length):'';
  $('trZoom').innerHTML=(Z.length?[['all','All'],...Z.map(([n,t])=>[String(n),t]).reverse()].map(([v,t])=>`<button data-z="${v}" class="${v===cur?'on':''}" aria-pressed="${v===cur}">${t}</button>`).join(''):'');$('trZoom').classList.toggle('hidden',!Z.length);
  $('trInfo').textContent=`Drag ${TOUCH?'sideways ':''}across the chart to zoom in.`;
  $('trOut').innerHTML=trZoom?`<div class="t"><span>${dShort(vis[0].day)} – ${dShort(vis.at(-1).day)}</span>, <span>average <b>${r0(mean(vis.map(d=>d.total)))}</b></span></div>${trHist.some(Boolean)?'<button class="o" data-z="out">Zoom out</button>':''}<button class="b" data-z="all">Show all</button>`:'';
  const ds=show.map(k=>({...L[k],data:L[k].data.slice(lo,hi+1),...(k==='d'?{pointRadius:vis.length>60?1.5:2.5}:{})})),W=$('cTrend').parentNode.clientWidth;
  const bands={id:'bands',beforeDatasetsDraw(c){const {ctx,chartArea:a,scales:{y}}=c;ctx.save();BEAR.forEach(b=>{const y1=y.getPixelForValue(Math.min(b.hi+1,700)),y0=y.getPixelForValue(b.lo);ctx.fillStyle=TC[b.t]+'14';ctx.fillRect(a.left,y1,a.right-a.left,y0-y1);ctx.fillStyle=TC[b.t];ctx.font='11px system-ui';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(b.n==='One in a krillion'?'1 in a krillion':b.n,a.right+6,(y0+Math.max(y1,a.top))/2);ctx.globalAlpha=1});ctx.restore()},
    afterDraw(c){if(!trSel||Math.abs(trSel[1]-trSel[0])<4)return;const {ctx,chartArea:a}=c,x0=Math.max(a.left,Math.min(...trSel)),x1=Math.min(a.right,Math.max(...trSel));ctx.save();ctx.fillStyle=acc+'33';ctx.strokeStyle=acc;ctx.fillRect(x0,a.top,x1-x0,a.bottom-a.top);ctx.strokeRect(x0,a.top,x1-x0,a.bottom-a.top);ctx.restore()}};
  chart('cTrend',{type:'line',plugins:[bands],data:{labels:vis.map(d=>dShort(d.day)),datasets:ds},options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},
    layout:{padding:{right:92,top:trZoom?50:0}},plugins:{legend:{display:false},tooltip:{callbacks:{title:it=>{const d=vis[it[0].dataIndex];return `Day #${d.day} · ${fmtDate(d.day)}`},afterTitle:it=>bearing(vis[it[0].dataIndex].total).n}}},
    scales:{x:{ticks:{color:sub,maxTicksLimit:W<480?6:14},grid:{display:false}},y:{min:0,max:700,ticks:{color:sub,stepSize:100},grid:{color:grid}}}}})}
$('trLines').onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;const k=b.dataset.l,live=[...$('trLines').children].filter(x=>x.classList.contains('on'));
  if(b.classList.contains('on')&&live.length===1)return; // one line always stays
  trOn[k]=b.classList.contains('on')?0:1;if(!DEMO)lsSet(TR_KEY,JSON.stringify(trOn));renderTrend(sorted());$('trLines').querySelector(`[data-l="${k}"]`).focus()};
$('trOpt').onclick=()=>{trTools=!trTools;$('trOpt').setAttribute('aria-expanded',trTools);reveal($('trBox'),trTools)};
$('gTrend').addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(!b)return;const ds=sorted(),z=b.dataset.z;if(z==='out')trBack();else trGo(z==='all'?null:[ds.at(-(+z)).day,ds.at(-1).day])});
if(!TOUCH)$('cTrend').addEventListener('dblclick',()=>{if(trZoom)trGo(null)});
{const cv=$('cTrend'),X=e=>e.clientX-cv.getBoundingClientRect().left;cv.style.touchAction='pan-y';let pid=null;
  const stop=()=>{pid=null;trSel=null;if(charts.cTrend)charts.cTrend.draw()};
  cv.addEventListener('pointerdown',e=>{if(e.button||!charts.cTrend||trDays.length<4)return;pid=e.pointerId;trSel=[X(e),X(e)];try{cv.setPointerCapture(pid)}catch(_){}});
  cv.addEventListener('pointermove',e=>{if(pid!==e.pointerId||!trSel)return;trSel[1]=X(e);if(charts.cTrend)charts.cTrend.draw()});
  cv.addEventListener('pointercancel',stop);
  cv.addEventListener('pointerup',e=>{if(pid!==e.pointerId||!trSel)return;const [a,b]=[Math.min(...trSel),Math.max(...trSel)],c=charts.cTrend;stop();if(b-a<16||!c)return;
    const at=v=>Math.max(0,Math.min(trDays.length-1,c.scales.x.getValueForPixel(Math.max(c.chartArea.left,Math.min(c.chartArea.right,v))))),i=at(a),j=at(b);
    if(j-i<2)return;trGo([trDays[i].day,trDays[j].day])})}

/* ---------- Explore tab ---------- */
let exTab='q',exF={q:'',tier:'',cat:'',fmt:'',pl:false,sort:'hi'},exOpen=new Set(),exMax={},exView='all',exFilt=false,awKind='',awSort='cat',awShut=null;
const EX=[['q','Questions'],['range','Compare periods'],['build','Stat builder'],['reused','Reused answers']],EX_STEP=60,EX_FIRST=5;
$('exSeg').innerHTML=EX.map(([k,t])=>`<button data-x="${k}">${t}</button>`).join('');
$('exSeg').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.x!==exTab){exTab=b.dataset.x;segOn(b);morph($('exBody'),renderExplore)}};
function openExplore(tab){exTab=tab;showView('explore')}
function renderExplore(){subOn('explore',exTab);const days=sorted(),full=days.filter(isFull);
  $('exSeg').querySelectorAll('button').forEach(b=>{const on=b.dataset.x===exTab;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  EX.forEach(([k])=>$('ex-'+k).classList.toggle('hidden',k!==exTab||!full.length));$('exEmpty').classList.toggle('hidden',!!full.length);
  $('ex-months').classList.toggle('hidden',exTab!=='range'||!full.length);if(!full.length)return;
  if(exTab==='range'){renderMonth(days);renderWeek(days)}
  ({q:exQuestions,range:exRange,build:exBuild,reused:exReused})[exTab](days,full);requestAnimationFrame(tableHints)}

// every question, grouped by category
$('xTier').innerHTML+=[100,85,60,30,10,0].map(x=>`<option value="${x}">${TIER[x]} (${x})</option>`).join('');
$('xCat').innerHTML+=CATS.map(c=>`<option>${esc(c)}</option>`).join('');
$('xFmt').innerHTML+=[...FMTS.map(f=>f[1]),NOFMT].map(t=>`<option>${esc(t)}</option>`).join('');
const byDay=(x,y)=>y.day-x.day,exSorted=a=>a.sort(exF.sort==='hi'?(x,y)=>y.p-x.p||byDay(x,y):exF.sort==='lo'?(x,y)=>x.p-y.p||byDay(x,y):byDay),monOf=r=>{const d=dateOf(r.day);return monYear(d.getUTCFullYear()*12+d.getUTCMonth())};
let exGroups={},exAll=false;
// inside a category, answers are split by tier, or by month when newest come first or only one tier is shown
const exRows=c=>{const byTier=exF.sort!=='new'&&exF.tier==='',m=new Map();exGroups[c].forEach(r=>{const k=byTier?r.p:monOf(r);m.has(k)?m.get(k).push(r):m.set(k,[r])});
  return [...m].map(([k,a])=>{const id=c+'|'+k,n=exMax[id]||(exAll||a.length<=EX_FIRST+1?a.length:EX_FIRST),left=a.length-n;
    return `<div class="xs">${byTier?`<span style="color:${TC[k]}">${k} ${TIER[k]}</span>`:esc(k)}<span class="muted">${a.length}</span></div>${a.slice(0,n).map(r=>qRow(r,byTier?'':null)).join('')}${left>0?`<button class="lnk" data-more="${esc(id)}">Show ${left>EX_STEP?`${EX_STEP} more of ${left}`:`${left} more`}</button>`:''}`}).join('')+`<p style="margin:12px 0 4px"><button class="lnk" data-cat="${esc(c)}">${esc(c)} page</button></p>`};
const exFold=(c,right,open,body)=>`<details data-c="${esc(c)}"${open?' open':''}><summary><b>${esc(c)}</b><span class="muted" style="margin-left:auto;white-space:nowrap">${right}</span></summary><div class="xb">${body}</div></details>`;
function exQuestions(days,full){const f=exF,q=f.q.trim().toLowerCase(),R=allRounds(full),nf=[f.tier!=='',f.cat,f.fmt,f.pl].filter(Boolean).length,active=!!(q||nf),missed=R.filter(r=>r.un);
  if(!missed.length)exView='all';const away=exView==='away';
  $('xView').classList.toggle('hidden',!missed.length);$('xView').querySelectorAll('button').forEach(b=>{const on=b.dataset.v===exView;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});$('xView').lastChild.textContent=`Got away (${missed.length})`;
  $('xAll').classList.toggle('hidden',away);$('xAway').classList.toggle('hidden',!away);if(away)return exAway(R,missed);
  $('xSearch').value!==f.q&&($('xSearch').value=f.q);$('xTier').value=f.tier;$('xCat').value=f.cat;$('xFmt').value=f.fmt;$('xPl').checked=f.pl;$('xSort').value=f.sort;$('xReset').classList.toggle('hidden',!active);
  $('xF').classList.toggle('shut',!exFilt);$('xMore').innerHTML=I_SLID+(exFilt?'Hide filters':'Filters')+(nf?` (${nf})`:'');$('xMore').setAttribute('aria-expanded',exFilt);
  const hit=R.filter(r=>(!q||(r.q+' '+r.a).toLowerCase().includes(q))&&(f.tier===''||r.p===+f.tier)&&(!f.cat||r.cat===f.cat)&&(!f.fmt||fmtsOf(r.q).includes(f.fmt))&&(!f.pl||r.pl)),avg=a=>mean(a.map(r=>r.p));
  let G=CATS.map(c=>[c,hit.filter(r=>r.cat===c)]).filter(x=>x[1].length);if(f.sort!=='new')G.sort((a,b)=>(avg(b[1])-avg(a[1]))*(f.sort==='hi'?1:-1));
  exGroups={};G.forEach(([c,a])=>exGroups[c]=exSorted(a));exAll=active&&hit.length<=40;
  $('xCount').textContent=active?`${hit.length} of ${R.length} questions${hit.length?`, ${r0(avg(hit))} points on average`:''}`:`${R.length} questions, ${r0(avg(R))} points on average`;
  const auto=exAll||!!f.cat;
  $('xList').innerHTML=hit.length?G.map(([c,a])=>{const o=auto||exOpen.has(c);return exFold(c,`${a.length} · ${r0(avg(a))} avg`,o,o?exRows(c):'')}).join(''):'<p class="muted">No questions match these filters.</p>'}
// questions that scored 0: by category with the most misses first, or by month
function exAway(R,missed){const kinds=[['','All',missed],['none','Nothing typed',missed.filter(isBlank)],['typed','Not accepted',missed.filter(r=>!isBlank(r))]],on=kinds.find(k=>k[0]===awKind&&k[2].length)||kinds[0],L=on[2].slice().sort(byDay),byCat=awSort==='cat';awKind=on[0];exGroups={};
  $('awayTxt').textContent=`${pc(missed.length,R.length)} of your questions scored 0, including times the 25-second window ran out mid-answer.`;
  $('awayKind').innerHTML=kinds.map(([k,t,a])=>`<button data-k="${k}"${k===awKind?' class="on"':''} aria-pressed="${k===awKind}"${a.length?'':' disabled'}>${t} ${a.length}</button>`).join('');$('awaySort').value=awSort;
  const m=new Map();L.forEach(r=>{const k=byCat?r.cat:monOf(r);m.has(k)?m.get(k).push(r):m.set(k,[r])});const G=[...m];if(byCat)G.sort((a,b)=>b[1].length-a[1].length);
  if(!awShut)awShut=new Set(G.slice(1).map(g=>g[0]));
  $('xList').innerHTML=G.map(([k,a])=>exFold(k,byCat?`${a.length} of ${R.filter(r=>r.cat===k).length}`:a.length,!awShut.has(k),a.map(r=>`<div class="qr"><div class="qq">${esc(r.q)}</div><div class="qa">${isBlank(r)?'<span class="muted">nothing typed</span>':`“${esc(r.a)}”`}</div><div class="qp"><span class="muted">${byCat?'':esc(r.cat)}</span></div>${dLink(r.day,'qd')}</div>`).join(''))).join('')}
$('xView').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.v!==exView){exView=b.dataset.v;segOn(b);morph($('xBody'),renderExplore)}};
$('awayKind').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.k!==awKind){awKind=b.dataset.k;segOn(b);morph($('xList'),renderExplore)}};
$('awaySort').onchange=()=>{awSort=$('awaySort').value;awShut=null;morph($('xList'),renderExplore)};
$('xMore').onclick=()=>{exFilt=!exFilt;morph($('xBody'),renderExplore)};
// a long question is cut after two lines until it's clicked
document.addEventListener('click',e=>{const q=e.target.closest('.qq');if(q&&(q.classList.contains('full')||q.scrollHeight>q.clientHeight+2))grow(q,()=>q.classList.toggle('full'))});
$('xList').addEventListener('toggle',e=>{const d=e.target,c=d.dataset&&d.dataset.c;if(!c)return;if(exView==='away'){if(awShut)awShut[d.open?'delete':'add'](c);return}if(!exGroups[c])return;const b=d.querySelector('.xb');if(d.open){exOpen.add(c);if(!b.innerHTML)b.innerHTML=exRows(c)}else exOpen.delete(c)},true);
const exChange=()=>{exF={q:$('xSearch').value,tier:$('xTier').value,cat:$('xCat').value,fmt:$('xFmt').value,pl:$('xPl').checked,sort:$('xSort').value};exMax={};renderExplore()};
['xTier','xCat','xFmt','xPl','xSort'].forEach(id=>$(id).onchange=exChange);
let exT=null;$('xSearch').oninput=()=>{clearTimeout(exT);exT=setTimeout(exChange,150)};
$('xReset').onclick=()=>{clearTimeout(exT);exF={q:'',tier:'',cat:'',fmt:'',pl:false,sort:exF.sort};exOpen.clear();exMax={};renderExplore()};
$('v-explore').addEventListener('click',e=>{const d=e.target.closest('[data-day]');if(d)return openDay(+d.dataset.day);const c=e.target.closest('[data-cat]');if(c)return openCat(c.dataset.cat);
  const m=e.target.closest('[data-more]');if(m){const k=m.dataset.more;exMax[k]=(exMax[k]||EX_FIRST)+EX_STEP;const x=m.closest('.xb');grow(x,()=>{x.innerHTML=exRows(k.slice(0,k.lastIndexOf('|')))})}});

// periods, shared by Compare periods and the stat builder: the last 7, 30 or 90 dives, all time, or two dates
const PERS=[['7','Last 7'],['30','Last 30'],['90','Last 90'],['all','All time'],['custom','From–to']],perOk=(v,N)=>!(+v>=N);
function perDraw(id,cur,N){const had=$(id).contains(document.activeElement);$(id).innerHTML=PERS.map(([v,t])=>`<button class="tg${v===cur?' on':''}" data-p="${v}" aria-pressed="${v===cur}"${perOk(v,N)?'':` disabled title="Opens after more than ${v} dives"`}>${t}</button>`).join('');if(had)$(id).querySelector('.on').focus({preventScroll:true})}
// the dives of a period; o holds the two dates, k and c name the date boxes, def is the range they start on
function perPick(v,o,days,k,c,def){const cust=v==='custom',F=$(k+'From'+c),L=$(k+'To'+c);reveal($(k+'Dates'+c),cust);
  if(!cust)return {list:v==='all'?days:days.slice(-v),msg:''};
  if(!o.from)o.from=isoOf(def[0].day);if(!o.to)o.to=isoOf(def.at(-1).day);
  [[F,o.from],[L,o.to]].forEach(([e,x])=>{e.min=isoOf(days[0].day);e.max=isoOf(days.at(-1).day);if(e.value!==x)e.value=x});
  const f=dayOfIso(o.from),l=dayOfIso(o.to),msg=f==null||l==null?'Pick both dates.':f>l?'The first date is after the second one.':'',list=msg?[]:days.filter(d=>d.day>=f&&d.day<=l);
  return {list,msg:msg||(list.length?'':'No dives logged between these dates.')}}
const isoOf=n=>dateOf(n).toISOString().slice(0,10),dayOfIso=s=>{const t=Date.parse(s+'T00:00:00Z');return Number.isFinite(t)?BASE_DAY+Math.round((t-BASE_DATE)/864e5):null};

// one period next to another
let rg={a:'30',b:'before',A:{},B:{}};const RG_MIN=10;
function exRange(days){const N=days.length,ok=N>=RG_MIN;$('rgBody').classList.toggle('hidden',!ok);$('rgLock').innerHTML=ok?'':lockHtml(N,RG_MIN,'Comparing periods');if(!ok)return;
  if(!perOk(rg.a,N))rg.a='7';const all=rg.a==='all';perDraw('rgA',rg.a,N);
  const pa=perPick(rg.a,rg.A,days,'rg','',days.slice(-14)),list=pa.list,at=list.length?days.indexOf(list[0]):0,prev=days.slice(Math.max(0,at-list.length),at),early=days.slice(0,at);
  // what it can be compared with: the dives right before it, every dive before it (when that is more), or two dates; never a set that has the period inside
  if(rg.b==='early'&&early.length===prev.length)rg.b='before';
  const B=[...(prev.length?[['before',prev.length===1?'The dive before':`The ${prev.length} dives before`]]:[]),...(early.length>prev.length?[['early',`All ${early.length} dives before`]]:[]),['custom','From–to']],had=$('rgB').contains(document.activeElement);
  $('rgB').innerHTML=B.map(([v,x])=>`<button class="tg${v===rg.b?' on':''}" data-p="${v}" aria-pressed="${v===rg.b}">${x}</button>`).join('');if(had){const o=$('rgB').querySelector('.on');if(o)o.focus({preventScroll:true})}
  $('rgWith').classList.toggle('hidden',all||!!pa.msg);
  const cust=!all&&!pa.msg&&rg.b==='custom',pb=cust?perPick('custom',rg.B,days,'rg','2',prev.length?prev:days):(perPick('all',rg.B,days,'rg','2'),{list:all?[]:rg.b==='early'?early:prev,msg:''});
  const msg=pa.msg||(pb.msg&&`Compared with: ${pb.msg}`),other=pb.list,nameA=rg.a==='custom'?'These dates':PERS.find(p=>p[0]===rg.a)[1];
  const kill=()=>['cRgSpread','cRgCatch'].forEach(id=>{if(charts[id]){charts[id].destroy();delete charts[id]}});
  $('rgOut').classList.toggle('hidden',!!msg);$('rgMsg').textContent=msg;if(msg){kill();return}
  const a=setStats(list),none=!other.length,b=setStats(other),nameB=cust?'Other dates':'Before',GREY='#9aa8bd',nd=n=>n===1?'dive':`${n} dives`;
  const fd=x=>`${fmtDate(x[0].day)} – ${fmtDate(x.at(-1).day)} (#${x[0].day}–#${x.at(-1).day})`,sw=c=>`<span class="swt" style="background:${c}"></span>`;
  // the answer first: how the average moved, then the categories that moved most
  const what=all?`all ${N} dives`:rg.a==='custom'?`the ${nd(a.n)} between these dates`:`your last ${a.n} dives`,df=r0(a.avg)-r0(b.avg),than=cust?`the ${nd(b.n)} you compare with`:`the ${nd(b.n)} before`;
  const CR=a.cats.map((x,i)=>{const y=b.cats[i],p=x.n>=4?x.avg:null,q=y.n>=4?y.avg:null;return {c:x.c,p,q,d:p!=null&&q!=null?r0(p-q):null}}).sort((x,y)=>none?(y.p??-1)-(x.p??-1):(y.d??-999)-(x.d??-999)||(y.p??-1)-(x.p??-1));
  const mv=CR.filter(x=>x.d!=null),up=mv[0]&&mv[0].d>0?mv[0]:null,dn=mv.length&&mv.at(-1).d<0?mv.at(-1):null;
  $('rgHead').innerHTML=`<p>You average <b>${r0(a.avg)}</b> over ${what}${none?'.':df?`, <b style="color:var(--${df>0?'good':'bad'})">${Math.abs(df)} ${df>0?'more':'less'}</b> than over ${than} (${r0(b.avg)}).`:`, the same as over ${than}.`}</p>${none?all?'<p>Pick a shorter period to compare it with the dives before.</p>':'<p>There are no dives before it to compare with. Use From–to to pick other dates.</p>':up||dn?`<p>${[up?`Biggest gain: ${esc(up.c)} (+${up.d})`:'',dn?`Biggest drop: ${esc(dn.c)} (${dn.d})`:''].filter(Boolean).join(' · ')}</p>`:''}`;
  $('rgSpan').innerHTML=`${none?'':sw(css('--acc'))}${nameA}: ${fd(list)}${none?'':`<br>${sw(GREY)}${nameB}: ${fd(other)}`}`;
  const both=cust?other.filter(d=>list.includes(d)).length:0,note=[both?`${both===1?'1 dive is':both+' dives are'} in both periods, so the difference looks smaller than it is.`:'',Math.min(a.n,none?a.n:b.n)<14?'With this few dives, one good or bad day moves the numbers a lot.':''].filter(Boolean).join(' ');
  $('rgNote').classList.toggle('hidden',!note);$('rgNote').textContent=note;
  const pc=x=>x==null?'–':r0(x)+'%',tbl=rows=>`<table class="mt"><tr><th></th><th class="n">${nameA}</th>${none?'':`<th class="n">${nameB}</th><th class="n">Change</th>`}</tr>${rows.map(r=>`<tr>${(none?r.slice(0,2):r).map((x,i)=>`<td${i?' class="n"':''}>${x}</td>`).join('')}</tr>`).join('')}</table>`;
  $('rgTable').innerHTML=tbl([['Dives',a.n,b.n,''],['Average score',r0(a.avg),r0(b.avg),chgTxt(r0(a.avg),r0(b.avg))],['Best dive',a.best,b.best,chgTxt(a.best,b.best)],['Deep cuts or better',pc(a.dc),pc(b.dc),chgTxt(a.dc,b.dc)],['Misses',pc(a.miss),pc(b.miss),chgTxt(a.miss,b.miss,true)],...(a.pct!=null||b.pct!=null?[['Better than (avg)',pc(a.pct),pc(b.pct),chgTxt(a.pct,b.pct)]]:[])]);
  $('rgCats').innerHTML=tbl(CR.map(x=>[esc(x.c),x.p==null?'too few':r0(x.p),x.q==null?'too few':r0(x.q),x.d==null?'':chgTxt(x.p,x.q)]));
  const sub=css('--sub'),grid=css('--line'),acc=css('--acc'),T=[0,10,30,60,85,100],sh=(s,t)=>s.R.length?s.R.filter(r=>r.p===t).length/s.R.length*100:0;
  const spr=x=>BEAR.map(z=>x.filter(d=>bearing(d.total)===z).length),na=spr(list),nb=spr(other),mx=Math.max(...na),mst=BEAR.filter((_,i)=>na[i]===mx).map(z=>z.n);
  chart('cRgSpread',{type:'bar',data:{labels:BEAR.map(z=>[...(z.t===100?['One in a','krillion']:[z.n]),`${z.lo}${z.hi<700?'–'+z.hi:'+'}`]),datasets:[{label:nameA,data:na.map(v=>v/list.length*100),backgroundColor:acc,borderRadius:3},...(none?[]:[{label:nameB,data:nb.map(v=>v/other.length*100),backgroundColor:GREY,borderRadius:3}])]},
    options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',axis:'x',intersect:false},plugins:{legend:{display:false},tooltip:{callbacks:{title:it=>BEAR[it[0].dataIndex].n,label:c=>`${c.dataset.label}: ${(c.datasetIndex?nb:na)[c.dataIndex]} of ${(c.datasetIndex?other:list).length} dives (${pctTxt(c.raw)})`}}},scales:{x:{ticks:{color:sub,maxRotation:0,autoSkip:false,font:{size:innerWidth<480?10:12}},grid:{display:false}},y:{ticks:{color:sub,callback:v=>v+'%'},grid:{color:grid}}}}});
  $('spTxt').textContent=`${mst.length===1?`Most dives land in ${mst[0]}: ${mx} of ${list.length}`:`Most dives land in ${mst.slice(0,-1).join(', ')} and ${mst.at(-1)}: ${mx} each, of ${list.length}`}.`;
  $('rgCatchBox').classList.toggle('hidden',!a.R.length);$('rgCatBox').classList.toggle('hidden',!a.R.length);if(!a.R.length){if(charts.cRgCatch){charts.cRgCatch.destroy();delete charts.cRgCatch}return}
  const two=!none&&b.R.length>0;
  chart('cRgCatch',{type:'bar',data:{labels:T.map(t=>t===100?['One in a','krillion']:TIER[t]),datasets:[{label:nameA,data:T.map(t=>sh(a,t)),backgroundColor:acc,borderRadius:3},...(two?[{label:nameB,data:T.map(t=>sh(b,t)),backgroundColor:GREY,borderRadius:3}]:[])]},
    options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',axis:'x',intersect:false},plugins:{legend:{display:false},tooltip:{callbacks:{title:it=>`${TIER[T[it[0].dataIndex]]} (${T[it[0].dataIndex]} pts)`,label:c=>`${c.dataset.label}: ${pctTxt(c.raw)} of answers`}}},scales:{x:{ticks:{color:sub,maxRotation:0,autoSkip:false,callback:function(v,i){return this.chart.width<480?String(T[i]):this.chart.data.labels[i]}},grid:{display:false}},y:{ticks:{color:sub,callback:v=>v+'%'},grid:{color:grid}}}}});
}
const rgGo=()=>morph($('rgOut'),renderExplore);
$('rgA').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.p!==rg.a){rg.a=b.dataset.p;segOn(b);rgGo()}};$('rgB').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.p!==rg.b){rg.b=b.dataset.p;segOn(b);rgGo()}};
[['rgFrom','A','from'],['rgTo','A','to'],['rgFrom2','B','from'],['rgTo2','B','to']].forEach(([id,k,f])=>$(id).onchange=()=>{rg[k][f]=$(id).value||' ';renderExplore()});

// stat builder: a measure, a split and filters
const BM=[['avg','Average points',a=>mean(a.map(r=>r.p)),v=>String(r0(v)),100],['dc','Deep-cut rate (85+)',a=>a.filter(r=>r.p>=85).length/a.length*100,pctTxt,0],['rare','Rare-or-better rate (60+)',a=>a.filter(r=>r.p>=60).length/a.length*100,pctTxt,0],['miss','Miss rate (0 points)',a=>a.filter(r=>r.p===0).length/a.length*100,pctTxt,0]];
const WDN=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const BS=[['cat','Category',r=>[r.cat]],['sub','Sub-topic',r=>{const v=subsOf(r.q),o=SUBS.filter((_,i)=>v[i]).map(s=>s[0]);return o.length?o:['No sub-topic']}],['fmt','Question format',r=>fmtsOf(r.q)],['month','Month',r=>[ymOf(r.day)]],['wd','Weekday',r=>[(dateOf(r.day).getUTCDay()+6)%7]]];
const B0={m:'avg',s:'cat',cat:'',pl:'',per:'all'},BD_HIDE=4,BD_FEW=10;let bd={...B0},bdD={};
function exBuild(days,full){const ok=full.length>=GATE.sw;$('bdBody').classList.toggle('hidden',!ok);$('bdLock').innerHTML=ok?'':lockHtml(full.length,GATE.sw,'The stat builder');if(!ok)return;
  if(!perOk(bd.per,days.length))bd.per='all';const pp=perPick(bd.per,bdD,days,'bd','',days.slice(-14));if(bd.s==='cat')bd.cat='';
  $('bdM').innerHTML=opts(BM,bd.m);$('bdS').innerHTML=opts(BS,bd.s);$('bdCat').innerHTML=opts([['','All categories'],...CATS.map(c=>[c,c])],bd.cat);$('bdCat').disabled=bd.s==='cat';
  $('bdPl').innerHTML=opts([['','All answers'],['1','Polish answers only'],['0','Without Polish answers']],bd.pl);perDraw('bdPer',bd.per,days.length);
  // ready-made examples; the category one uses your weakest category with enough questions
  const all=allRounds(full),low=CATS.map(c=>{const a=all.filter(r=>r.cat===c);return {c,n:a.length,v:mean(a.map(r=>r.p))}}).filter(x=>x.n>=12).sort((a,b)=>a.v-b.v)[0],nPl=all.filter(r=>r.pl).length;
  const E=[['Where do I miss most?',{m:'miss'}],['Which topics go deep?',{m:'dc',s:'sub'}],...(low&&monthsOf(full).size>1?[[`Am I improving at ${low.c}?`,{s:'month',cat:low.c}]]:[]),...(nPl>=20?[['Where do Polish answers pay off?',{pl:'1'}]]:[])];
  $('bdEx').innerHTML=E.map(([t,o],i)=>`<button class="tg${JSON.stringify({...B0,...o})===JSON.stringify(bd)?' on':''}" data-i="${i}">${esc(t)}</button>`).join('');
  $('bdEx').onclick=e=>{const b=e.target.closest('button');if(b){bd={...B0,...E[+b.dataset.i][1]};morph($('bdOut'),renderExplore)}};
  const R=allRounds(pp.list.filter(isFull)).filter(r=>(!bd.cat||r.cat===bd.cat)&&(bd.pl===''||!!r.pl===(bd.pl==='1')));
  const M=BM.find(x=>x[0]===bd.m),S=BS.find(x=>x[0]===bd.s),out=$('bdOut');
  if(pp.msg){out.innerHTML=`<p class="err" style="margin:0">${pp.msg}</p>`;return}
  if(!R.length){out.innerHTML='<p class="muted">No answers match these filters.</p>';return}
  if(bd.m==='miss'&&bd.pl==='1'){out.innerHTML='<p class="muted">Only accepted answers can be tagged Polish, so a miss never counts as one. Pick another measure to see how your Polish answers do.</p>';return}
  const g=new Map();R.forEach(r=>S[2](r).forEach(k=>{if(!g.has(k))g.set(k,[]);g.get(k).push(r)}));
  const nm=k=>bd.s==='month'?monYear(k):bd.s==='wd'?WDN[k]:k;
  let rows=[...g].map(([k,a])=>({k,n:a.length,v:a.length>=BD_HIDE?M[2](a):null}));
  rows.sort(bd.s==='month'||bd.s==='wd'?(a,b)=>a.k-b.k:(a,b)=>(b.v!=null)-(a.v!=null)||b.v-a.v||b.n-a.n);
  const base=M[2](R),mx=M[4]||Math.max(10,base,...rows.map(x=>x.v||0)),few=rows.some(x=>x.n<BD_FEW),multi=bd.s==='sub'||bd.s==='fmt';
  out.innerHTML=`<p style="margin:0 0 10px"><b>${esc(M[1])} by ${esc(S[1].toLowerCase())}</b><br><span class="muted">Overall: <b style="color:var(--ink)">${M[3](base)}</b> across ${R.length.toLocaleString('en')} answers, marked by the line.</span></p>
    <table class="bt"><tr><th>${esc(S[1])}</th><th class="bc"></th><th class="n">${bd.m==='avg'?'Average':'Rate'}</th><th class="n">Answers</th></tr>${rows.map(x=>`<tr class="${x.n<BD_FEW?'few':''}"><td>${esc(nm(x.k))}</td><td class="bc"><div class="bb"><i style="width:${x.v==null?0:Math.min(100,x.v/mx*100)}%"></i><u style="left:${Math.min(100,base/mx*100)}%"></u></div></td><td class="n"><b>${x.v==null?'–':M[3](x.v)}</b></td><td class="n">${x.n}</td></tr>`).join('')}</table>
    ${few?`<p class="muted" style="margin:8px 0 0">Faded rows have fewer than ${BD_FEW} answers, so they can swing a lot with one more dive${rows.some(x=>x.v==null)?`; under ${BD_HIDE} there’s no figure`:''}.</p>`:''}${multi?`<p class="muted" style="margin:8px 0 0">A question can count in more than one row.</p>`:''}`}
[['bdM','m'],['bdS','s'],['bdCat','cat'],['bdPl','pl']].forEach(([id,k])=>$(id).onchange=()=>{bd[k]=$(id).value;morph($('bdOut'),renderExplore)});

$('bdPer').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.p!==bd.per){bd.per=b.dataset.p;segOn(b);morph($('bdOut'),renderExplore)}};
[['bdFrom','from'],['bdTo','to']].forEach(([id,f])=>$(id).onchange=()=>{bdD[f]=$(id).value||' ';renderExplore()});

// all reused answers
let ruSort='n';
function reusedOf(R){const g=new Map();R.forEach(r=>{if(r.un)return;const k=r.a.trim().toLowerCase();if(!g.has(k))g.set(k,[]);g.get(k).push(r)});return [...g.values()].filter(a=>a.length>1)}
function exReused(days,full){const a=reusedOf(allRounds(full)),el=$('ruList');$('ruSort').value=ruSort;$('ruTop').classList.toggle('hidden',!a.length);
  if(!a.length){el.innerHTML='<p class="muted" style="margin:0">No answer used twice yet. They’ll show up here with every question they answered.</p>';return}
  a.sort(ruSort==='n'?(x,y)=>y.length-x.length||y.at(-1).day-x.at(-1).day:ruSort==='new'?(x,y)=>y.at(-1).day-x.at(-1).day:(x,y)=>mean(y.map(r=>r.p))-mean(x.map(r=>r.p))||y.length-x.length);
  $('ruCount').textContent=`${a.length} answer${a.length>1?'s':''} used more than once`;
  el.innerHTML=a.map(x=>`<div class="ru"><div><b>${esc(x.at(-1).a)}</b> <span class="muted">×${x.length} · ${r0(mean(x.map(r=>r.p)))} avg</span></div>${x.map(r=>`<div class="rq"><span>${esc(r.q)}</span><b style="color:${TC[r.p]}">${r.p}</b>${dLink(r.day)}</div>`).join('')}</div>`).join('')}
$('ruSort').onchange=()=>{ruSort=$('ruSort').value;renderExplore()};
$('curio').addEventListener('click',e=>{if(e.target.closest('[data-go="reused"]'))openExplore('reused')});

/* ---------- category page ---------- */
let catOpen=CATS[0],catBack='dash';const viewY={};
const curView=()=>views.find(v=>!$('v-'+v).classList.contains('hidden'));
function openCat(c){const cur=curView();if(cur!=='cat'&&cur!=='day'){catBack=cur||'dash';viewY[catBack]=scrollY}catOpen=c;showView('cat')}
function backTo(v){showView(v);window.scrollTo(0,viewY[v]||0)}
$('catBack').onclick=()=>backTo(catBack);
$('catPick').innerHTML=CATS.map(c=>`<option>${esc(c)}</option>`).join('');$('catPick').onchange=()=>{catOpen=$('catPick').value;morph($('catBody'),renderCat)};
function renderCat(){const full=sorted().filter(isFull),R=allRounds(full),a=R.filter(r=>r.cat===catOpen),n=a.length,el=$('catBody');$('catPick').value=catOpen;
  const kill=()=>{if(charts.cCat){charts.cCat.destroy();delete charts.cCat}};
  if(!n){kill();el.innerHTML='<p class="muted">No questions in this category yet.</p>';return}
  const avg=mean(a.map(r=>r.p)),hi=a.filter(r=>r.p>=85).length,z=a.filter(r=>r.p===0),ranked=CATS.map(c=>{const x=R.filter(r=>r.cat===c);return {c,n:x.length,v:mean(x.map(r=>r.p))}}).filter(x=>x.n>=4).sort((x,y)=>y.v-x.v),pos=ranked.findIndex(x=>x.c===catOpen)+1;
  const k=[['Average',r0(avg),pos&&ranked.length>1?`${ordinal(pos)} of your ${ranked.length} categories`:'points per answer'],['Questions',n,`${pc(n,R.length)} of all`],['Deep cuts or better',pc(hi,n),`${hi} answer${hi===1?'':'s'}`],['Misses',pc(z.length,n),`${z.length} question${z.length===1?'':'s'}`]];
  const best=a.filter(r=>r.p>=60).sort((x,y)=>y.p-x.p||y.day-x.day),subs=SUBS.map(([s],i)=>{const x=a.filter(r=>subsOf(r.q)[i]);return {s,n:x.length,v:mean(x.map(r=>r.p)),hi:x.filter(r=>r.p>=85).length}}).filter(x=>x.n>=4).sort((x,y)=>y.v-x.v),CAP=5;
  const list=(t,x,none)=>`<h3 class="bkh">${t}</h3>${x.length?x.slice(0,CAP).map(r=>qRow(r)).join('')+(x.length>CAP?`<details class="more"><summary class="lnk">Show ${x.length-CAP} more</summary>${x.slice(CAP).map(r=>qRow(r)).join('')}</details>`:''):`<p class="muted" style="margin:0">${none}</p>`}`;
  el.innerHTML=`<div class="grid kpis">${k.map(([l,v,s])=>`<div class="kpi"><div class="l">${esc(l)}</div><div class="v">${esc(v)}</div><div class="s">${esc(s)}</div></div>`).join('')}</div>
    <h3 class="bkh">Trend</h3>${n>=5?`<div class="chart" style="height:220px"><canvas id="cCat"></canvas></div><p class="muted" style="margin:6px 0 0;font-size:13px">Each dot is one answer, in its tier colour.${n>=12?' The line is the average of the last 10.':''}</p>`:`<p class="muted" style="margin:0">Shows from 5 questions in this category.</p>`}
    ${list('Best catches',best,'No answer at 60 or more here yet.')}
    ${list('Questions that got away',z.slice().reverse(),'No misses in this category.')}
    ${subs.length?`<h3 class="bkh">Sub-topics</h3><table><tr><th>Sub-topic</th><th class="n">Questions</th><th class="n">Avg</th><th class="n">85+</th></tr>${subs.map(x=>`<tr><td>${esc(x.s)}</td><td class="n">${x.n}</td><td class="n">${r0(x.v)}</td><td class="n">${pc(x.hi,x.n)}</td></tr>`).join('')}</table><p class="muted" style="margin:6px 0 0;font-size:13px">From 4 questions. A question can count in more than one.</p>`:''}
    <p style="margin:16px 0 0"><button class="o" id="catAll">See all ${n} question${n===1?'':'s'}</button></p>`;
  $('catAll').onclick=()=>{exF={q:'',tier:'',cat:catOpen,fmt:'',pl:false,sort:'hi'};exMax={};exView='all';openExplore('q')};
  if(n<5){kill();return}
  const sub=css('--sub'),grid=css('--line'),p=a.map(r=>r.p),acc=css('--acc');
  chart('cCat',{type:'line',data:{labels:a.map(r=>dShort(r.day)),datasets:[...(n>=12?[{label:'Average of the last 10',data:p.map((_,i)=>i<9?null:r0(mean(p.slice(i-9,i+1)))),borderColor:acc,backgroundColor:acc,borderWidth:2.5,pointRadius:0,tension:.3}]:[]),{label:'Points',data:p,showLine:false,clip:false,borderColor:p.map(x=>TC[x]),backgroundColor:p.map(x=>TC[x]),pointRadius:n>120?2:4}]},
    options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},plugins:{legend:{display:false},tooltip:{callbacks:{title:it=>`Day #${a[it[0].dataIndex].day} · ${fmtDate(a[it[0].dataIndex].day)}`,label:c=>c.dataset.label==='Points'?`${isBlank(a[c.dataIndex])?'nothing typed':a[c.dataIndex].a}: ${c.raw} (${TIER[c.raw]})`:`${c.dataset.label}: ${c.raw}`}}},
      scales:{x:{ticks:{color:sub,maxTicksLimit:innerWidth<480?6:12,maxRotation:0},grid:{display:false}},y:{min:0,max:105,afterBuildTicks:s=>{s.ticks=[0,30,60,85,100].map(v=>({value:v}))},ticks:{color:sub},grid:{color:grid}}}}})}
$('catBody').addEventListener('click',e=>{const d=e.target.closest('[data-day]');if(d)openDay(+d.dataset.day)});
let strTab='cat';
function strShow(){$('strSeg').querySelectorAll('button').forEach(b=>{const on=b.dataset.s===strTab;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});['cat','type'].forEach(k=>$('str-'+k).classList.toggle('hidden',k!==strTab));if(strTab==='cat'&&charts.cRadar)charts.cRadar.resize();tableHints()}
$('strSeg').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.s!==strTab){strTab=b.dataset.s;segOn(b);morph($('strBody'),strShow)}};strShow();
// what moved to Explore, and the first goal
$('dashMore').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;const m=b.dataset.m;
  if(m==='goal'){$('gGoals').classList.remove('hidden');if(isPhone()&&!isOpen('gGoals'))setFold($('gGoals'),true);openGoalForm();$('gGoals').scrollIntoView({block:'center'});return}
  if(m==='away'){exView='away';return openExplore('q')}openExplore('range');if($('gMonth').offsetParent)$('gMonth').scrollIntoView({block:'start'})};
$('catTable').addEventListener('click',e=>{const c=e.target.closest('[data-cat]');if(c)openCat(c.dataset.cat)});

/* ---------- nav ---------- */
// the friends leaderboards in a pasted text, oldest day first; own = the text also has your results page
// one entry per leaderboard in the text, with copies of the same day joined. A new one starts at a page title or date line that comes after players,
// after the end of a page, or where a player shows up a second time (then from where the places started again). One without a date is only joined to a day it matches; otherwise it isn't used, and the others say so in skip
function boardParts(t){const L=t.split('\n'),cut=[0];let hi=0,date=false,head=-1,foot=-1,drop=-1,seen=new Map();
  const next=i=>{for(let j=i+1;j<L.length&&j<i+6;j++){const s=L[j].trim();if(s)return s}return ''},start=(i,d)=>{if(i>cut.at(-1))cut.push(i);hi=0;date=d;head=foot=drop=-1;seen=new Map([...seen].filter(([,at])=>at>=i))};
  L.forEach((l,i)=>{const s=l.trim();if(!s)return;
    if(/\d{4}-\d\d-\d\d\s*[·•|-]\s*Resets/i.test(s)){if(hi||date)start(head>=0?head:foot>=0?foot:i,true);else date=true;return}
    if(/BETTER WITH COMPANY/i.test(s)||/^Friends$/i.test(s)&&/^@\S+$/.test(next(i))){if((hi||date)&&head<0)head=i;return}
    if(hi&&head<0&&/^Your friends\b|Manage\s*@/i.test(s)){foot=i+1;return}
    const m=s.match(/^(?:\d{1,3}[.)]\s*)?#?(\d{1,3})\s*(@\S+)?/);if(!m)return;const n=m[2]||(/^#?\d{1,3}$/.test(s)?next(i):'');if(!/^@\S/.test(n))return;
    const r=+m[1],k=low(n);if(hi&&(head>=0||foot>=0||seen.has(k)))start(head>=0?head:foot>=0?foot:drop>=0?drop:i,false);else if(r<hi&&drop<0)drop=i;hi=Math.max(hi,r);seen.set(k,i)});
  return cut.map((c,k)=>L.slice(c,cut[k+1]).join('\n'))}
const sameBoard=(a,b)=>{const B=new Map(b.players.map(p=>[low(p.name),p])),c=a.players.filter(p=>B.has(low(p.name)));return c.length>0&&c.every(p=>{const q=B.get(low(p.name));return p.score===q.score&&(!p.rounds||!q.rounds||p.rounds.every((r,i)=>r.p===q.rounds[i].p&&low(r.a)===low(q.rounds[i].a)))})};
function readBoards(t){t=String(t).replace(/\r\n?/g,'\n').replace(/^[ \t]*(?:>[ \t]*)+/gm,'');const parts=boardParts(t);if(parts.length<2)return [parseFriends(t)];
  const m=new Map(),un=[];parts.map(parseFriends).filter(r=>r.players.length).forEach(r=>{if(r.day==null){un.push(r);return}const o=m.get(r.day);m.set(r.day,o?joinCopies(o,r):r)});
  const R=[...m.values()].sort((a,b)=>a.day-b.day),left=[];
  un.forEach(r=>{let i=R.findIndex(x=>sameBoard(r,x));if(i>=0){const d=R[i].day;R[i]={...joinCopies(r,R[i]),day:d}}else if((i=left.findIndex(x=>sameBoard(r,x)))>=0)left[i]=joinCopies(left[i],r);else left.push(r)});
  if(!R.length&&left.length)R.push(left.pop());if(!R.length)return [parseFriends(t)];
  if(left.length)R[R.length-1]={...R.at(-1),skip:left.map(r=>r.players[0])};return R}
// two copies of one day: everyone on either; the later copy decides, but keeps answers only the earlier one has
function joinCopies(a,b){const ok=r=>!r.miss&&!r.noEnd&&!r.lost.length&&!r.warn.length;if(!a.players.length)return b;if(!b.players.length)return a;
  const old=new Map(a.players.map(p=>[low(p.name),p])),P=b.players.map(p=>{const o=old.get(low(p.name));old.delete(low(p.name));return !p.rounds&&o&&o.rounds&&o.score===p.score?o:p}).concat([...old.values()]).sort((x,y)=>y.score-x.score),fine=n=>P.some(p=>p.rounds&&n.startsWith(p.name+'’s '));
  const g=[a,b].find(ok),has=n=>P.some(p=>low(p.name)===low(n));return {...b,you:b.you||a.you,questions:b.questions.length===7?b.questions:a.questions,players:P,warn:[...new Set([...a.warn,...b.warn])].filter(w=>!fine(w)),lost:g?[]:[...new Set([...a.lost,...b.lost])].filter(n=>!has(n)),miss:g?0:Math.min(a.miss,b.miss),noEnd:!g&&a.noEnd&&b.noEnd}}
// what looks cut off or doesn't match what's saved for that day, in words; [] when all is well
function boardIssues(r,day=r.day){const S=[],d=day==null?null:duDay(day),cur=day==null?null:bdOn().find(x=>x.day===day),names=a=>{const n=a.map(x=>duName(x));return n.length>3?`${n.slice(0,3).join(', ')} and ${n.length-3} more`:n.length>1?n.slice(0,-1).join(', ')+' and '+n.at(-1):n[0]};
  (r.skip||[]).forEach(p=>S.push(`A leaderboard without its date wasn’t used (${duName(p.name)} has ${p.score} on it). Paste it on its own, and Trackrill asks which day it’s from.`));
  if(!r.page)return S;
  if(r.lost.length)S.push(`${names(r.lost)}: no full score in this copy, so not added.`);
  if(r.miss)S.push(`${r.miss} player${r.miss>1?'s are':' is'} missing from this copy.`);else if(r.noEnd)S.push('The end of the page isn’t in this copy, so players at the bottom may be missing.');
  r.warn.forEach(w=>S.push(w+'.'));const me=r.you&&r.players.find(p=>low(p.name)===low(r.you));
  if(me&&!me.rounds&&r.warn.some(w=>w.startsWith(me.name+'’s '))&&!store.days.some(x=>x.day===day))S.push('That’s you, so your own dive isn’t added from it.');
  if(cur){const P=new Map(r.players.map(p=>[low(p.name),p])),gone=cur.p.filter(o=>!P.has(low(o.n))),diff=cur.p.filter(o=>P.has(low(o.n))&&P.get(low(o.n)).score!==o.s),cut=cur.p.filter(o=>{const p=P.get(low(o.n));return o.r&&p&&!p.rounds&&p.score===o.s});
    if(gone.length)S.push(`${names(gone.map(o=>o.n))} ${gone.length>1?'are':'is'} saved for ${d} but not in this copy. Nothing saved is removed.`);
    if(cut.length)S.push(`${names(cut.map(o=>o.n))}: the answers aren’t in this copy, so the saved answers stay.`);
    if(diff.length&&!bdCovers(cur,r.players))S.push(`Different score from the one saved for ${d}: ${diff.slice(0,3).map(o=>`${duName(o.n)} ${P.get(low(o.n)).score}, saved ${o.s}`).join('; ')}. The saved scores stay unless you choose “replace it” under the comparison.`)}
  return S}
const issueHtml=S=>S.length?`<div class="diag warnbox" role="alert"><b>Something may be missing</b><ul>${S.map(s=>`<li>${esc(s)}</li>`).join('')}</ul><div class="muted">To fix it, copy the whole leaderboard page again and paste it here. On a phone: press and hold the text, tap <b>Select all</b>, then <b>Copy</b>. On a computer: Ctrl+A, then Ctrl+C.</div></div>`:'';
// a newer copy with everyone who's saved for that day, and all their answers, replaces it
const bdCovers=(cur,P)=>cur.p.every(o=>P.some(p=>low(p.name)===low(o.n)&&(p.rounds||!o.r)));
function boardsIn(t,own){return readBoards(t).filter(r=>r.players.length&&(r.page||!own&&r.players.filter(p=>p.rounds).length>=2))}
// your own dive as the leaderboard shows it, when your answers are there and that day isn't saved with answers yet
function boardOwn(r){const nm=low(r.you||meGet().lb||''),p=r.day!=null&&nm?r.players.find(p=>p.rounds&&low(p.name)===nm):null,old=store.days.find(d=>d.day===r.day);if(!p||old&&fullDay(old))return null;
  return parseText(`KRILLION\nDive #${r.day} complete\ntap a round for every answer\n`+p.rounds.map((x,i)=>`${i+1}\n${x.q}\n${x.p?x.a:`"${x.a}"`}\n${x.p}`).join('\n')).days.find(d=>d.rounds.length)||null}
function openAdd(t){showView('add');$('paste').value=t;$('btnParse').click()}
function openSummary(t){if(DEMO)exitDemo(true);frTab='sum';showView('friends');$('fsPaste').value=t;frRead(true)}
// page slide: the page you leave moves out one way while the new one comes in from the other, by the tabs' order;
// pages without a tab sit just after the tab they open from; a new tap finishes any slide still running; off with reduced motion
let viewOut=null;
function posOf(v){const tabs=[...document.querySelectorAll('#nav>button')].sort((a,b)=>getComputedStyle(a).order-getComputedStyle(b).order||0).map(b=>b.dataset.v),i=v==='data'?tabs.length:tabs.indexOf(v);if(i>=0)return i;
  const on=tabs.indexOf(navCur);return (on<0?0:on)+.5}
function endViewOut(){if(!viewOut)return;const o=viewOut;viewOut=null;clearTimeout(o.tm);o.el.classList.remove('vout','outl','outr');o.el.style.top=o.el.style.left=o.el.style.width='';o.el.inert=false}
function slideStart(v){endViewOut();if(REDUCED())return null;const cur=views.find(x=>!$('v-'+x).classList.contains('hidden'));if(!cur||cur===v)return null;
  const from=posOf(cur),to=posOf(v);if(from===to)return null;const old=$('v-'+cur),r=old.getBoundingClientRect();
  if(old.contains(document.activeElement))document.activeElement.blur();
  return {old,r,dir:to>from?1:-1}}
function slideRun(v,s){const old=s.old,el=$('v-'+v);old.classList.remove('slidel','slider','viewin');
  old.style.top=s.r.top+'px';old.style.left=s.r.left+'px';old.style.width=s.r.width+'px';old.inert=true;old.classList.add('vout',s.dir>0?'outl':'outr');
  viewOut={el:old,tm:setTimeout(endViewOut,450)};old.addEventListener('animationend',e=>{if(e.target===old)endViewOut()},{once:true});
  el.classList.remove('viewin','slidel','slider');void el.offsetWidth;el.classList.add(s.dir>0?'slider':'slidel')}
const views=['dash','add','hist','explore','data','day','badges','cat','friends'];
{const sv0=showView;showView=function(v){const s=slideStart(v);sv0(v);if(s)slideRun(v,s);else $('v-'+v).classList.remove('slidel','slider')}}
$('goDash').onclick=()=>showView('dash');
// the menu: names and icons, or icons only; this device remembers which
const SIDE_KEY='trackrill-menu';
function sideSet(min){document.body.classList.toggle('min',min);const b=$('sideBtn');b.setAttribute('aria-expanded',!min);b.setAttribute('aria-label',min?'Expand the menu':'Shrink the menu')}
{let m=null;try{m=localStorage.getItem(SIDE_KEY)}catch(_){}sideSet(m?m==='min':innerWidth<1000)}
$('sideBtn').onclick=()=>{const min=!document.body.classList.contains('min');document.documentElement.classList.add('sidego');sideSet(min);lsSet(SIDE_KEY,min?'min':'full')};
// the page the menu marks: a day or a category page belongs to the page it was opened from, all badges to My stats
let navCur='dash';
function navOn(v){navCur=v==='badges'?'dash':['day','cat'].includes(v)?(navCur==='add'?'hist':navCur):v;
  document.querySelectorAll('#nav>button,#navSet').forEach(x=>{const on=x.dataset.v===navCur;x.classList.toggle('on',on);on?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current')});
  document.querySelectorAll('.subs').forEach(x=>x.classList.toggle('open',x.dataset.for===navCur))}
// the parts of a page, listed under it in the sidebar; each page's own render says which one is showing
const SUBGO={hist:[()=>'histBody',m=>{if(m==='cal')calYM=null;setHistMode(m)}],explore:[()=>'exBody',m=>{exTab=m;renderExplore()}],friends:[()=>'frBody',m=>{frTab=m;renderFriends()}]};
function subOn(p,m){document.querySelectorAll(`.subs[data-for=${p}] button`).forEach(x=>{const on=x.dataset.sub===m;x.classList.toggle('on',on);on?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current')})}
function subGo(b){const p=b.closest('.subs').dataset.for,m=b.dataset.sub,[box,go]=SUBGO[p];
  if(curView()!==p){go(m);showView(p);return}
  if(b.classList.contains('on')&&!(p==='friends'&&frTab==='cards'))return scrollTo(0,0);
  subOn(p,m);scrollTo(0,0);morph($(box()),()=>go(m))}
$('nav').onclick=$('navSet').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.sub)return subGo(b);
  // the page that's already open: Settings closes, the others go to their top, without coming in again
  if(b.dataset.v===curView()&&!DEMO){if(b.dataset.v==='data')return closeSet();renderAll();scrollTo({top:0,behavior:REDUCED()?'auto':'smooth'});return}
  // the example dives can be explored too; any other tab, or My stats pressed on My stats itself, closes the example
  if(DEMO&&!(b.dataset.v==='explore'||(b.dataset.v==='dash'&&curView()!=='dash')))exitDemo(true);
  showView(b.dataset.v);};
let setFrom=null; // the page, its place in the menu and how far down it was
function closeSet(){const f=setFrom||{v:'dash',nav:'dash',y:0},v=f.v==='day'&&!store.days.some(d=>d.day===dayOpen)?'hist':f.v;navCur=f.nav;viewY[v]=v===f.v?f.y:0;backTo(v);const b=[$('navSet'),document.querySelector('#nav [data-v=data]')].find(x=>x&&x.offsetParent);if(b)b.focus({preventScroll:true})}
$('setClose').onclick=()=>closeSet();
function showView(v){if(v==='data'){renderBackupInfo();const c=curView();if(c&&c!=='data')setFrom={v:c,nav:navCur,y:scrollY}}views.forEach(x=>$('v-'+x).classList.toggle('hidden',x!==v));replay($('v-'+v),'viewin');
  navOn(v);
  if(v==='dash')renderDash(); if(v==='hist')renderHist(); if(v==='day')renderDay(); if(v==='explore')renderExplore(); if(v==='cat')renderCat(); if(v==='friends')renderFriends(); if(v==='badges'){renderBadgePage();} window.scrollTo(0,0)}
function renderHdr(){const d=sorted(),N=d.length;$('hdr').textContent=DEMO?'Example · made-up dives':N?`${N} day${N>1?'s':''} · #${d[0].day}–#${d.at(-1).day}`:''}
// after a change, redraw only the view on screen; the others redraw when opened
function renderAll(){renderHdr();const v=views.find(x=>!$('v-'+x).classList.contains('hidden'))||'dash';if(v==='dash')renderDash();if(v==='hist')renderHist();if(v==='day')renderDay();if(v==='explore')renderExplore();if(v==='cat')renderCat();if(v==='badges')renderBadgePage();if(v==='friends')renderFriends()}
const THEME_KEY='krillion-theme';
function themeMode(){try{return localStorage.getItem(THEME_KEY)||'auto'}catch(_){return 'auto'}}
function applyTheme(){const m=themeMode(),root=document.documentElement,v=root.dataset.theme;
  const eff=m!=='auto'?m:(v==='dark'||v==='light'?v:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
  if(root.dataset.mode!==eff){root.dataset.mode=eff;if(document.readyState!=='loading'&&typeof renderDash==='function'){renderDash();const cv=curView();if(cv==='explore')renderExplore();if(cv==='cat')renderCat()}}
  $('themeSeg').querySelectorAll('button').forEach(b=>{const on=b.dataset.t===m;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})}
$('themeSeg').onclick=e=>{const b=e.target.closest('button');if(!b)return;try{localStorage.setItem(THEME_KEY,b.dataset.t)}catch(_){}applyTheme()};
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme)}catch(_){}
new MutationObserver(applyTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
applyTheme();
document.querySelectorAll('.tw').forEach(e=>{e.textContent=/^T/.test(e.textContent)?Tap:tap});
$('verNo').textContent=APP_VERSION;{const one=e=>{const v=e[0];return `<details data-v="${v}"><summary><b>${v}</b>${v===APP_VERSION?'<span class="tag">this version</span>':''}</summary>${verNotes(e)}</details>`},G=[];
  CHANGELOG.forEach(e=>{const g=e[0].split('.').slice(0,2).join('.');if(!G.length||G.at(-1).g!==g)G.push({g,L:[]});G.at(-1).L.push(e)});
  const grp=x=>x.L.length<2?one(x.L[0]):`<details data-g="${x.g}"><summary><b>${x.g}</b><span class="tag">${x.L.length} versions${x.L.some(e=>e[0]===APP_VERSION)?', this one included':''}</span></summary><div class="cln">${x.L.map(one).join('')}</div></details>`;
  $('changelog').innerHTML=G.slice(0,3).map(grp).join('')+(G.length>3?`<details data-g="old"><summary><b>Older</b><span class="tag">${G.at(-1).g} to ${G[3].g}</span></summary><div class="cln">${G.slice(3).map(grp).join('')}</div></details>`:'')}
// Clipboard paste: one tap reads the copied results page and runs the normal parser.
if(navigator.clipboard&&typeof navigator.clipboard.readText==='function'&&navigator.permissions&&navigator.permissions.query){
  const bc=$('btnClip');navigator.permissions.query({name:'clipboard-read'}).then(()=>{bc.classList.remove('hidden');if(typeof renderAddHelp==='function')renderAddHelp()}).catch(()=>{});
  bc.onclick=async()=>{let txt='';
    try{txt=await navigator.clipboard.readText()}catch(_){alertMsg('parseMsg','The browser blocked clipboard access. Paste into the box above instead (Ctrl+V, or long-press and Paste).',true);return}
    if(!txt.trim()){alertMsg('parseMsg','The clipboard is empty. Copy the whole results page first.',true);return}
    const had=$('paste').value,hasB=s=>!!boardsIn(s,parseText(s).days.some(d=>d.rounds.length)).length;
    $('paste').value=pending.length&&!sampleMode&&!had.includes(txt.trim())&&hasB(had)!==hasB(txt)?had+'\n'+txt:txt;$('btnParse').click();
    if(!pending.length)$('paste').value='';};
}
// Installable app (only in the hosted build, which has a manifest).
const IS_SITE=!!document.querySelector('link[rel="manifest"]');
let deferred=null;
if(IS_SITE){
  if(window.top!==window.self){document.body.textContent='Open Trackrill in its own tab.';throw new Error('framed')}
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;$('btnInstall').classList.remove('hidden');instTipBtn()});
  $('btnInstall').onclick=()=>runInstall();
  window.addEventListener('appinstalled',()=>{deferred=null;$('btnInstall').classList.add('hidden');hideModal('instModal');instTipBtn()});
  const IOS_KEY='trackrill-ios-card-closed';
  const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  let closed=false;try{closed=localStorage.getItem(IOS_KEY)==='1'}catch(_){}
  if(isIOS&&!standalone&&!closed)$('iosCard').classList.remove('hidden');
  $('iosClose').onclick=()=>{fadeHide($('iosCard'));try{localStorage.setItem(IOS_KEY,'1')}catch(_){}};
  if('serviceWorker' in navigator){
    let reloading=false;const hadSW=!!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloading||!hadSW)return;reloading=true;location.reload()});
    navigator.serviceWorker.register('sw.js').then(reg=>{
      const offer=w=>{const el=$('updBar');el.classList.remove('hidden','fading');replay(el,'viewin');$('btnUpd').onclick=()=>{$('btnUpd').disabled=true;$('btnUpd').textContent='Reloading…';w.postMessage('skipWaiting')};$('btnUpdLater').onclick=()=>fadeHide(el)};
      if(reg.waiting&&navigator.serviceWorker.controller)offer(reg.waiting);
      reg.addEventListener('updatefound',()=>{const w=reg.installing;if(!w)return;
        w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)offer(w)})});
    }).catch(()=>{});
  }
}
function renderAddHelp(){const clip=!$('btnClip').classList.contains('hidden');
  const standalone=matchMedia('(display-mode: standalone)').matches, android=/Android/i.test(navigator.userAgent);
  $('addHelp').innerHTML=`<ol style="margin:0 0 10px;padding-left:20px">
    <li>On krillion.io, copy the whole page: your results, or the friends leaderboard. On a phone: press and hold the text, tap <b>Select all</b>, then <b>Copy</b>. On a computer: Ctrl+A, then Ctrl+C.</li>
    <li>${clip?`${Tap} <b>Paste from clipboard</b>, or paste`:'Paste it'} into the box below. It’s read straight away. If nothing shows up, ${tap} <b>Read pasted text</b>.</li>
    <li>Check the categories, fix any marked “check”, then ${tap} <b>Save</b>.</li></ol>
    ${IS_SITE&&standalone&&android?'<p style="margin:0 0 10px">Quicker: select the results text on krillion.io, tap <b>Share</b>, then <b>Trackrill</b>.</p>':''}
    <p style="margin:0 0 10px">The leaderboard has your answers too, so it’s enough on its own. Only “better than” and how many players picked each answer come from your results page. You can also paste both, one after the other, or several days at once.</p>`}
renderAddHelp();
renderBackupInfo();
prefillQuick();
// opened from the share sheet (?share_text=…) or an icon shortcut (?go=add / ?go=cal)
function handleLaunch(){let u;try{u=new URL(location.href)}catch(_){return null}const sp=u.searchParams;
  const shared=['share_title','share_text','share_url'].map(k=>sp.get(k)).filter(Boolean);
  const go=sp.get('go'),post=sp.get('shared')==='1';if(!shared.length&&!go&&!post)return null;
  try{history.replaceState(null,'',u.pathname)}catch(_){}
  if(post)return ()=>takeShared();
  if(shared.length)return ()=>{if(!takeText(shared.join('\n'),'text'))pasteShared(shared.join('\n'))};
  if(go==='add')return ()=>showView('add');
  if(go==='cal')return ()=>{showView('hist');setHistMode('cal')};
  return null}

const pasteShared=t=>openAdd(t);
// the service worker keeps what was shared (a file and/or text) in a cache until the page picks it up
async function takeShared(){let d=null;try{const c=await caches.open('share-in'),r=await c.match('shared');if(r){d=await r.json();await c.delete('shared')}}catch(_){}
  if(!d){showView('add');return}
  if(d.file!=null){if(d.bad)return badImport('That file was too big or couldn’t be read, so nothing was added.');
    if(!takeText(d.file,'text')){if(/KRILLION/i.test(d.file))pasteShared(d.file);else takeText(d.file,'file')}return}
  const t=[d.title,d.text,d.url].filter(Boolean).join('\n');if(!t){showView('add');return}
  if(!takeText(t,'text'))pasteShared(t)}
/* ---------- 1.5: new players ---------- */
const UA=navigator.userAgent, IS_IOS=/iPhone|iPad|iPod/.test(UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1), IS_ANDROID=/Android/i.test(UA);
const STANDALONE=()=>{try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(_){return false}};
const lsGet=k=>{try{return localStorage.getItem(k)}catch(_){return null}}, lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
function showModal(id){const el=$(id);el.classList.remove('hidden','closing');const b=el.querySelector('.b:not(.hidden)')||el.querySelector('button');if(b)setTimeout(()=>b.focus(),30)}
function hideModal(id){fadeHide($(id),'closing')}
['wnModal','instModal','moveModal','mgModal','frcModal'].forEach(id=>$(id).addEventListener('click',e=>{if(e.target.id===id)hideModal(id)}));
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('seeModal').classList.contains('hidden'))seeClose();['wnModal','instModal','moveModal','mgModal','frcModal','shareModal','bdgModal'].forEach(id=>{if(!$(id).classList.contains('hidden'))hideModal(id)})});

// "Next unlock" line under the top figures
function renderNextUnlock(N,F){const el=$('nextUnlock');const UNLOCKS=[['the score trend',0,GATE.trend],['your strengths by category',1,GATE.cat],['personal records',0,5],['the last-7-dives figure',0,GATE.avg7+1],['question types',1,GATE.sw],['the last-14-dives figure',0,GATE.prev]];
  const left=UNLOCKS.map(([n,f,need])=>({n,need,have:f?F:N})).filter(x=>x.have<x.need);
  if(DEMO||!left.length){el.classList.add('hidden');return}
  const k=Math.min(...left.map(x=>x.need-x.have)),now=left.filter(x=>x.need-x.have===k),w=now[0].have!==N&&now.every(x=>x.have!==N)?' with answers':'';
  const names=now.map(x=>x.n),list=names.length>1?names.slice(0,-1).join(', ')+' and '+names.at(-1):names[0];
  el.innerHTML=`<b>Next unlock:</b> ${esc(list)} in ${k} more day${k>1?'s':''}${w}.`;el.classList.remove('hidden')}

// help when a paste can't be read
const PASTE_EXAMPLE='KRILLION\nDive #150 complete\n390\n-3,900m\nbetter than 71% of today’s players\n…\ntap a round for every answer\n1\nName a country in South America\nUruguay\n60\n2\n…';
function pasteDiag(t){t='\n'+tidy(t||'');
  const chk=[[/KRILLION/i.test(t)&&/(Day|Dive)\s*#\d+/i.test(t),'The header with the day number (“KRILLION”, then “Dive #…” or “Day #…”)'],
    [/\n\s*\d+(?:\/700)?\s*-[\d,]+m/.test(t),'The score and depth (for example “390” and “-3,900m”)'],
    [/tap a round for every answer/i.test(t),'The rounds, which start after “tap a round for every answer”']];
  return `<div class="diag"><b>What Trackrill found in your paste</b><ul>${chk.map(([ok,txt])=>`<li>${ok?'<span style="color:var(--good)">✓</span>':'<span style="color:var(--bad)">✗</span>'} ${esc(txt)}</li>`).join('')}</ul>
    <div class="muted">Copy the whole results page, not part of it. On a phone: press and hold the text, tap <b>Select all</b>, then <b>Copy</b>. On a computer: Ctrl+A, then Ctrl+C. A good paste starts like this:</div><pre>${esc(PASTE_EXAMPLE)}</pre></div>`}

// practice dive for the tutorial: read like a real one, never saved
let sampleMode=false;
const SAMPLES=[
  {pct:71,r:[['Name a country in South America','Uruguay',60,412],['Name a brand of sneakers','Asics',30,1893],['Name a famous painter','Caravaggio',85,96],['Name an animal that lives in the ocean','Sea cucumber',85,71],['Name a fruit that is red','Strawberry',10,5210],['Name a sport played with a racket','Padel',60,388],['Name a European capital','Ljubljana',60,301]]},
  {pct:44,r:[['Name a movie with a ghost in it','Beetlejuice',60,420],['Name a car brand','Lancia',85,102],['Name a vegetable that grows underground','Carrot',10,6120],['Name an Olympic sport','Fencing',30,1540],['Name a country in Africa','Eritrea',60,377],['Name a chemical element','"Unobtainium"',0,null],['Name a job that needs a uniform','Pilot',30,2011]]},
  {pct:89,r:[['Name an island in the Mediterranean','Gozo',85,88],['Name a type of pasta','Orecchiette',60,455],['Name a video game character','Geralt',60,512],['Name a bird that cannot fly','Kakapo',85,64],['Name a supermarket chain','Lidl',30,1720],['Name a Roman god','Janus',60,346],['Name a tennis player','Hubert Hurkacz',85,59]]},
  {pct:23,r:[['Name a song by The Beatles','Yesterday',10,4890],['Name a dessert','Tiramisu',30,2240],['Name a city in Italy','Rome',10,7012],['Name an app you use every day','Shazam',60,298],['Name a sport played on ice','Curling',30,1985],['Name a mammal that lays eggs','Echidna',60,403],['Name a famous queen','—',0,null]]}];
const SAMPLE_KEY='trackrill-practice';
function sampleText(){const si=(+lsGet(SAMPLE_KEY)||0)%SAMPLES.length;lsSet(SAMPLE_KEY,String(si+1));const {pct,r:R}=SAMPLES[si],sum=R.reduce((x,r)=>x+r[2],0);
  const tn=todayNum()??BASE_DAY+60;let n=tn;const have=new Set(store.days.map(d=>d.day));while(have.has(n)&&n>1)n--;
  return `KRILLION\nDive #${n} complete\n${sum}\n-${(sum*10).toLocaleString('en')}m\nbetter than ${pct}% of today's players\nthe catch\ntap a round for every answer\n`+R.map(([q,a,p,k],i)=>`\n${i+1}\n\n${q}\n\n${a}${k==null?'':`\n\n${k} other players chose this`}\n\n${p}\n+\n`).join('')+'logbook\n'}
let SAMPLE_TXT='';

// tutorial
const TOUR_KEY='trackrill-tour-done';let tourStep=null,tourOpt={};
function startTour(){if(DEMO)exitDemo();setTour('copy');showView('add')}
function endTour(){tourStep=null;lsSet(TOUR_KEY,'1');fadeHide($('tour'));if(sampleMode||$('paste').value===SAMPLE_TXT&&SAMPLE_TXT)$('btnClear').click()}
function setTour(step,opt){tourStep=step;tourOpt=opt||{};const el=$('tour'),clip=!$('btnClip').classList.contains('hidden');
  const head=(n,t)=>`<div class="st">Tutorial · step ${n} of 4</div><h3>${t}</h3>`, skip='<button class="o" data-tour="skip">Skip tutorial</button>';
  let h='';
  if(step==='copy')h=head(1,'Copy your results')+`<p>Finish today’s dive on krillion.io. When the results page shows, copy all of it:</p><ol style="padding-left:20px"><li><b>Phone:</b> press and hold the text, tap <b>Select all</b>, then <b>Copy</b>.</li><li><b>Computer:</b> click the page, press Ctrl+A, then Ctrl+C.</li></ol><div class="row"><button class="b" data-tour="next">Next</button>${skip}</div><p class="muted" style="margin:10px 0 0">Already use Trackrill on another phone? <button class="lnk" data-tour="move">Move your dives here</button></p>`;
  else if(step==='paste')h=head(2,'Paste them here')+`<p>${clip?`${Tap} <b>Paste from clipboard</b> below, or paste`:'Paste'} into the box below. Trackrill reads it straight away.</p><p class="muted">No results to hand? Try a practice dive. It’s read like a real one, but never saved.</p><div class="row"><button class="b" data-tour="sample">Try a practice dive</button><button class="o" data-tour="back">Back</button>${skip}</div>`;
  else if(step==='check')h=head(3,'Check and save')+`<p>Each round gets a category. If one is marked <b>check</b>, pick the right category or ${tap} <b>✓ OK</b>. Tick <b>PL</b> for Polish answers. Then ${tap} <b>Save</b>.</p>${sampleMode?'<p class="muted">This is the practice dive, so saving it won’t keep it.</p>':''}<div class="row">${skip}</div>`;
  else if(step==='done')h=head(4,tourOpt.sample?'That’s all it takes':'Saved!')+(tourOpt.sample?`<p>The practice dive wasn’t kept, so your log is still empty. Add your real dive after you play, and My stats starts filling in. More cards unlock as you add days.</p><div class="row"><button class="b" data-tour="finish">Finish</button><button class="o" data-tour="demo">See example stats</button></div>`:`<p>Your first dive is in. My stats fills in as you add days, and more cards unlock along the way.</p><div class="row"><button class="b" data-tour="finish">Go to My stats</button></div>`);
  el.innerHTML=h;el.classList.remove('hidden','fading');replay(el,'viewin');
  if(step==='done'||step==='check')el.scrollIntoView({block:'nearest'})}
$('tour').onclick=e=>{const b=e.target.closest('[data-tour]');if(!b)return;const a=b.dataset.tour;
  if(a==='skip')endTour();
  else if(a==='next')setTour('paste');
  else if(a==='back')setTour('copy');
  else if(a==='sample'){SAMPLE_TXT=sampleText();showView('add');$('paste').value=SAMPLE_TXT;pasteLen=SAMPLE_TXT.length;$('btnParse').click()}
  else if(a==='demo'){endTour();enterDemo()}
  else if(a==='move')moveGuide();
  else if(a==='finish'){const real=!tourOpt.sample;endTour();showView('dash');if(real)maybeInstallTip()}};
$('tourStart').onclick=startTour;$('btnTour').onclick=startTour;
function afterFirstSave(first){if(tourStep&&tourStep!=='done'){setTour('done',{sample:false});return}if(first)maybeInstallTip()}

// example dashboard with made-up dives
function makeDemo(){let s=20261213;const rnd=()=>{s=(s*1103515245+12345)>>>0;return s/4294967296};const pick=a=>a[Math.floor(rnd()*a.length)];
  const Q={'Geography':[['Name a country in Africa',['Malawi','Eritrea','Gabon']],['Name a river in Europe',['Vistula','Loire','Douro']],['Name an island nation',['Palau','Malta','Tonga']],['Name a city with a famous bridge',['Mostar','Lisbon','Porto']]],
    'Brands & tech':[['Name a car brand',['Skoda','Lancia','Dacia']],['Name an app on your phone',['Duolingo','Shazam','Strava']],['Name a brand of chocolate',['Wedel','Milka','Lindt']],['Name a phone maker',['Nokia','Xiaomi','Fairphone']]],
    'Entertainment':[['Name a movie with a dragon',['Shrek','Mulan','Eragon']],['Name a band from the 80s',['Toto','a-ha','Europe']],['Name a TV series set in a hospital',['Scrubs','House','ER']],['Name a video game character',['Kirby','Geralt','Ezio']]],
    'Sports':[['Name a sport played on ice',['Curling','Bandy','Hockey']],['Name a football club in Spain',['Getafe','Osasuna','Sevilla']],['Name a sport at the Olympics',['Biathlon','Fencing','Judo']],['Name a tennis player',['Hurkacz','Swiatek','Nadal']]],
    'Food & drink':[['Name a type of pasta',['Orzo','Fusilli','Penne']],['Name a dessert',['Tiramisu','Pavlova','Baklava']],['Name a kind of cheese',['Oscypek','Gouda','Brie']],['Name a hot drink',['Mate','Chai','Cocoa']]],
    'Nature & science':[['Name a planet or moon',['Titan','Europa','Mars']],['Name a chemical element',['Bismuth','Neon','Iron']],['Name a type of tree',['Linden','Birch','Oak']],['Name a bird',['Hoopoe','Stork','Robin']]],
    'People & society':[['Name a famous scientist',['Curie','Copernicus','Newton']],['Name a job that needs a uniform',['Pilot','Nurse','Chef']],['Name a holiday celebrated in winter',['Hanukkah','Epiphany','Christmas']],['Name a famous queen',['Jadwiga','Cleopatra','Victoria']]],
    'Everyday & general':[['Name something in a kitchen drawer',['Zester','Ladle','Fork']],['Name a board game',['Azul','Catan','Chess']],['Name something you take to the beach',['Snorkel','Towel','Sunscreen']],['Name a colour',['Teal','Mauve','Red']]]};
  const skill={'Geography':.6,'Brands & tech':.75,'Entertainment':.55,'Sports':.35,'Food & drink':.4,'Nature & science':.45,'People & society':.55,'Everyday & general':.5};
  const tierFor=k=>{const r=rnd();if(r<.07)return 0;const x=r*0.6+k*0.55;return x>1.02?100:x>.82?85:x>.6?60:x>.38?30:10};
  const end=(todayNum()??BASE_DAY+60)-1,out=[];
  for(let i=29;i>=0;i--){const day=end-i,rounds=[];for(let j=0;j<7;j++){const c=pick(CATS),[q,as]=pick(Q[c]),p=tierFor(skill[c]+(29-i)*0.004);const a=p<=10?as[2]:p<=30?as[1]:as[0];
      rounds.push({q,a,p,picks:null,un:p===0&&rnd()<.5,cat:c,pl:/Wedel|Oscypek|Hurkacz|Swiatek|Jadwiga|Copernicus|Vistula/.test(a)})}
    const total=rounds.reduce((x,r)=>x+r.p,0);out.push({day,total,pct:Math.max(3,Math.min(99,Math.round(total/5.2+rnd()*8))),rounds})}
  return out.map(normDay).filter(Boolean)}
function enterDemo(){if(DEMO)return;realStore=store;store={v:DATA_V,days:makeDemo()};DEMO=true;$('demoBar').classList.remove('hidden');renderHdr();showView('dash')}
function exitDemo(stay){if(!DEMO)return;DEMO=false;store=realStore;realStore=null;syncStore();$('demoBar').classList.add('hidden');renderHdr();if(!stay)showView('dash')}
$('demoOpen').onclick=enterDemo;$('btnDemo').onclick=enterDemo;$('demoClose').onclick=()=>exitDemo();

// install tip after the first save, matched to the browser
const INST_KEY='trackrill-install-tip';
function instSteps(){const samsung=/SamsungBrowser/i.test(UA),ff=/Firefox|FxiOS/i.test(UA);
  if(deferred)return {go:true,how:''};
  if(IS_IOS)return {go:false,how:'Tap <b>Share</b> (the square with an arrow), then <b>Add to Home Screen</b>. Keep “Open as Web App” on if you see it.'};
  if(IS_ANDROID&&samsung)return {go:false,how:'Tap the menu (☰), then <b>Add page to</b>, then <b>Home screen</b>.'};
  if(IS_ANDROID&&ff)return {go:false,how:'Tap the menu (⋮), then <b>Install</b>.'};
  if(IS_ANDROID)return {go:false,how:'Tap the menu (⋮), then <b>Add to home screen</b> or <b>Install app</b>.'};
  return null}
function instTipBtn(){const b=$('btnInstTip');if(b)b.classList.toggle('hidden',!(IS_SITE&&!STANDALONE()&&instSteps()))}
function showInstallTip(){const st=instSteps();if(!st)return false;
  const ben=['Its own icon on your home screen','Opens full screen, without the browser bar','Works offline'];
  if(IS_ANDROID)ben.push('Share results from krillion.io straight into it, and long-press the icon for shortcuts');
  if(IS_IOS)ben.push('Keeps your dives safer: Safari can clear a website’s data after 7 days without a visit');
  $('instBody').innerHTML=`<p style="margin:0 0 8px">Add Trackrill to your ${IS_IOS||IS_ANDROID?'home screen':'computer'} and it works like an app:</p><ul class="tight">${ben.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>${st.how?`<p style="margin:12px 0 0"><b>How:</b> ${st.how}</p>`:''}<p class="muted" style="margin:10px 0 0;font-size:13px">Your saved dives come with it. You can find this again in Settings.</p>`;
  $('instGo').classList.toggle('hidden',!st.go);$('instLater').textContent=st.go?'Not now':'OK';showModal('instModal');return true}
function maybeInstallTip(){if(!IS_SITE||DEMO||STANDALONE()||lsGet(INST_KEY))return;if(showInstallTip())lsSet(INST_KEY,'1')}
async function runInstall(){if(!deferred)return;const d=deferred;deferred=null;$('btnInstall').classList.add('hidden');hideModal('instModal');d.prompt();try{await d.userChoice}catch(_){}instTipBtn()}
$('instGo').onclick=runInstall;$('instLater').onclick=()=>hideModal('instModal');$('instClose').onclick=()=>hideModal('instModal');$('btnInstTip').onclick=showInstallTip;

// what's new, once after an update
const SEEN_KEY='trackrill-seen-version';

/* ---------- 1.8: friends (day summary, friend cards, rankings) ---------- */
// Pasted leaderboards keep the questions and each player's score, answers and points per round, on this device and in backups; the day summary's text is never saved; friend cards hold overall numbers only, no days.
const FR_KEY=KEY+'-friends', ME_KEY=KEY+'-me', FR_MIN=10, FR_CAT_MIN=5, NAME_MAX=24;
const FR_ID={test:x=>typeof x==='string'&&/^[a-z0-9]{6,10}$/.test(x)}, notLater=at=>at>Date.now()+864e5?Date.now()-1:at, HIST_MAX=1000;
const SITE_URL='https://g3rion.github.io/trackrill-krillion-tracker/';
let frTab=null, frStat='avg', frOpen=null;

/* reading a pasted friends leaderboard */
const FP_MAX=200, FP_PTS=new Set([0,10,30,60,85,100]), FP_TIERS=new Set(Object.values(TIER).map(s=>s.toLowerCase()));
const fpNoise=s=>/^[+·|•]+$/.test(s)||/^-?\s*[\d,.\s]+\s?k?m(?: deep)?$/i.test(s)||/^[\d\s.,]+ other players? chose this$/i.test(s)||/^better than \d+%/i.test(s);
const fpLines=t=>String(t).replace(/\r/g,'').split(/[\n\t]/).map(s=>s.replace(/[\u00a0\u202f\u200b]/g,' ').trim().replace(/^[*•]\s+/,'')).filter(s=>s&&!fpNoise(s));
const fpPoints=s=>{const m=s.match(/^\+?\(?(\d{1,3})\)?\s*(?:pts?|points)?\s*\+?$/i);return m&&FP_PTS.has(+m[1])&&String(+m[1])===m[1]?+m[1]:null};
const fpName=s=>s.replace(/^\d{1,2}[.)]\s+/,'').replace(/^@/,'').replace(/\s*\(you\)$/i,'').trim();
const fpScore=n=>n<=700&&n%5===0;
// every way to read line i as "name + score": glued ("ola470"), spaced ("ola 470"), or on two lines
function fpHeads(L,i){const s=L[i],out=[];if(!/\p{L}/u.test(s))return out;
  const m=s.match(/(\d+)(?:\/700)?\s*(?:pts?|points)?$/i);
  if(m){const body=s.slice(0,m.index),dg=m[1];
    for(let k=Math.min(3,dg.length);k>=1;k--){const d=dg.slice(-k);if(k>1&&d[0]==='0')continue;const n=fpName(body+dg.slice(0,-k));
      if(fpScore(+d)&&n&&n.length<=30&&/[\p{L}\p{N}]/u.test(n))out.push({name:n,score:+d,next:i+1})}}
  const x=(L[i+1]||'').match(/^(\d{1,3})(?:\/700)?\s*(?:pts?|points)?$/i);
  if(x&&fpScore(+x[1])&&s.length<=30)out.push({name:fpName(s),score:+x[1],next:i+2});
  return out}
// seven answers after a player's name, in one of the ways a page can lay them out; the points must add up to the score
const FP_GLUE=/^(.*?)[\s(+]*(100|85|60|30|10|0)\)?\+?$/;
const fpGlued=s=>/^[@\p{L}\p{N}_.\-]*\p{L}[@\p{L}\p{N}_.\-]*[1-7]\d[05]$/u.test(s); // looks like the next player's name and score
function fpRounds(L,i,mode,want){const r=[];let texts=[],pend=null;
  const add=(p)=>{let t=texts.slice();const k=r.length+1;
    if(t.length>1&&(t[0]===String(k)||new RegExp('^R(?:ound)?\\s*'+k+'$','i').test(t[0])))t.shift();
    if(t.length>1&&FP_TIERS.has(t.at(-1).toLowerCase()))t.pop();
    if(!t.length&&p!==0||t.slice(0,-1).some(fpGlued))return false;
    r.push({a:t.length?t.at(-1):'—',q:t.length>1?t.at(-2):'',p});texts=[];return true};
  for(;i<L.length&&r.length<7;i++){const s=L[i];
    if(mode==='sep'){const p=fpPoints(s);
      if(p!=null&&(texts.length||p===0)){if(!add(p))return null}
      else{texts.push(s);if(texts.length>4)return null}}
    else if(mode==='pre'){const p=fpPoints(s);
      if(pend==null){if(p==null){if(/^[1-7]$/.test(s))continue;return null}pend=p}
      else{texts=[s];add(pend);pend=null}}
    else{const m=s.match(FP_GLUE);
      if(m&&m[1].trim()){texts.push(m[1].trim());if(!add(+m[2]))return null;r.at(-1).s=s}
      else{texts.push(s);if(texts.length>4)return null}}}
  if(r.length!==7)return null;
  // "Area 510" is "Area 5" + 10 or "Area 51" + 0: take the reading that adds up to the score
  if(mode==='glue'){const alt=r.map(x=>[100,85,60,30,10,0].filter(p=>new RegExp('[^\\d]\\d*'+p+'\\D*$').test(x.s)).map(p=>({a:x.s.replace(new RegExp('[\\s(+]*'+p+'\\)?\\+?$'),'').trim(),q:x.q,p})).filter(y=>y.a));
    const go=(k,left)=>{if(k===7)return left===0?[]:null;for(const y of alt[k])if(y.p<=left){const z=go(k+1,left-y.p);if(z)return [y,...z]}return null};
    const z=go(0,want);if(!z)return null;return {rounds:z,next:i}}
  return {rounds:r,next:i}}
const FP_Q=/^(?:R?[1-7][.):]?\s+)?(name (?:an?|any|the|some|something|someone|one|two|your)\b.*)$/i;
// krillion.io's own page: "#1", "@name", ("you"), score, then "Round1", question, answer, "60points" seven times.
// On a computer the first parts are glued ("#1@nameyou470", "—@nameYet to dive") and lines can carry list numbers ("1. #1@name470").
// Friends without a score ("Yet to dive"), the friends list and the invite link are skipped without a word.
function parsePage(txt){const L=String(txt).replace(/\r/g,'').replace(/[\u00a0\u202f\u200b]/g,' ').split(/[\n\t]/).map(s=>s.trim().replace(/^\d{1,3}[.)]\s*(?=#\d|[—–-]\s*@|Round\s*[1-7]\b)/i,'').replace(/^(#\d{1,3}\s*@\S*\d)the catch$/i,'$1')).filter(Boolean)
    // the same parts on one line, as a wider screen may copy them
    .flatMap(s=>{let m=s.match(/^(#?\d{1,3})?\s*(@\S+)(?:\s+\(?(you)\)?)?(?:\s+(\d{1,3}))?(?:\s+the catch)?$/i);if(m&&(m[1]||m[3]||m[4]))return m.slice(1).filter(Boolean);
      m=s.match(/^(Round\s*[1-7])\s+(\S.*)$/i);if(m)return [m[1],m[2]];m=s.match(/^(.*\S)\s+(\d{1,3}\s*points?)$/i);return m?[m[1],m[2]]:[s]}),P=[],warn=[],lost=[],ranks=new Map();let you=null,day=null;
  // names the page gives on their own: yours under the "Friends" title, and the list of friends
  const fi=L.findIndex((s,i)=>/^Friends$/i.test(s)&&/^@\S+$/.test(L[i+1]||'')),mine=fi<0?'':low(L[fi+1].slice(1)),known=new Set(L.map(s=>s.match(/^(?:[*•-]\s*)?(?:Manage\s*)?@(\S+)$/i)).filter(Boolean).map(m=>low(m[1])));
  const isYou=n=>/.you$/i.test(n)&&(low(n.slice(0,-3))===mine||!known.has(low(n))&&(known.has(low(n.slice(0,-3)))||!mine));
  // "nameyou470": every split into name and score; the points decide, then the names on the page, then the longest score
  const unglue=(s,sum)=>{const o=[];for(let k=3;k>=1;k--){const m=s.match(new RegExp(`^(\\S*?)(\\d{${k}})$`));if(!m||!m[1]||k>1&&m[2][0]==='0'||!fpScore(+m[2]))continue;const y=isYou(m[1]),n=y?m[1].slice(0,-3):m[1];o.push({name:n,score:+m[2],y,w:(+m[2]===sum?2:0)+(known.has(low(n))?1:0)})}return o.sort((a,b)=>b.w-a.w)[0]||null};
  const dt=String(txt).match(/(\d{4}-\d\d-\d\d)\s*[·•|-]\s*Resets/i);if(dt)day=dayOfIso(dt[1]);
  const at=[];L.forEach((s,i)=>{if(/^#?\d{1,3}$/.test(s)&&/^@\S+$/.test(L[i+1]||'')&&at.length<FP_MAX)at.push(i)});
  const endOk=L.some(s=>/^Your friends\b|^Manage\s*@|Yet to dive$/i.test(s));
  at.forEach((i,k)=>{let end=at[k+1]??L.length;for(let j=i+2;j<end;j++)if(/^[—–-]\s*@\S/.test(L[j])||/^[—–-]$/.test(L[j])&&/^@\S+$/.test(L[j+1]||'')||/^Your friends\b/i.test(L[j])){end=j;break}
    const B=L.slice(i+2,end),r1=B.findIndex(s=>/^Round\s*1$/i.test(s)),si=B.findIndex((s,x)=>/^\d{1,3}$/.test(s)&&(r1<0||x<r1));
    const rs=[];let bad=false;for(let j=Math.max(si+1,0);j<B.length;j++){if(!new RegExp(`^Round\\s*${rs.length+1}$`,'i').test(B[j]))continue;
      const e=B.findIndex((s,x)=>x>j&&/^\d{1,3}\s*points?$/i.test(s));if(e<0){bad=true;break}const p=parseInt(B[e],10),x=B.slice(j+1,e);if(!FP_PTS.has(p)||!x.length){bad=true;break}
      rs.push({q:x[0],a:x[1]||'—',p});j=e}
    const sum=rs.reduce((a,r)=>a+r.p,0),full=!bad&&rs.length===7,cutTail=!endOk&&k===at.length-1&&!rs.length&&!B.some(s=>/^the catch$/i.test(s));let name=L[i+1].slice(1),score=+B[si],y=si>=0&&B.slice(0,si+3).some(s=>/^\(?you\)?$/i.test(s));
    if(si<0){const g=unglue(name,full?sum:-1);if(!g){lost.push(name);return}({name,score,y}=g)}
    // the very last thing in a page without its end: the score itself may be cut short
    if(cutTail){lost.push(name);return}
    if(!fpScore(score)||P.some(p=>low(p.name)===low(name)))return;if(y)you=name;ranks.set(name,parseInt(L[i].replace('#',''),10));const okR=full&&sum===score;
    if(!okR&&(rs.length||bad))warn.push(`${name}’s answers couldn’t be read in full, so only the score is used`);
    P.push({name,score,rounds:okR?rs:null})});
  if(!P.length)return null;const w=P.find(p=>p.rounds);P.sort((a,b)=>b.score-a.score);
  // players that should be there: places that skip, and names on the friends list that are nowhere on the board
  const there=new Set([...P.map(p=>low(p.name)),...lost.map(low),low(you||mine||'')]);L.forEach((s,i)=>{const m=s.match(/^[—–-]\s*@(\S+?)(?:\s*Yet to dive)?$/i)||/^[—–-]$/.test(s)&&(L[i+1]||'').match(/^@(\S+)$/);if(m)there.add(low(m[1].replace(/Yet$/,'')))});
  const list=L.map(s=>s.match(/^Manage\s*@(\S+)$/i)).filter(Boolean).map(m=>low(m[1])),gap=Math.max(0,...P.map(p=>(ranks.get(p.name)||0)-1-P.filter(q=>q.score>p.score).length)),miss=Math.max(gap-lost.length,list.filter(n=>!there.has(n)).length);return {players:P,questions:w?w.rounds.map(r=>r.q):[],day,warn,you,page:true,lost,miss,noEnd:!endOk}}
function parseFriends(txt){txt=tidy(String(txt).replace(/\t/g,'\n'),2e5,300);const page=parsePage(txt);if(page)return page;
  const L=fpLines(txt),players=[],warn=[],seen=new Map();
  const dm=String(txt).match(/(?:Day|Dive)\s*#(\d+)/i);
  const put=(n,s,r)=>{const k=n.toLowerCase();if(!seen.has(k)&&players.length<FP_MAX){seen.set(k,1);players.push({name:n,score:s,rounds:r})}};
  // 1. one player after another
  // the whole page is read in each layout, and the one that finds the most players wins
  let best=[];for(const mode of ['sep','pre','glue']){const got=[];
    for(let i=0;i<L.length;){let hit=null;
      for(const h of fpHeads(L,i)){const x=fpRounds(L,h.next,mode,h.score);if(x&&x.rounds.reduce((a,r)=>a+r.p,0)===h.score){hit=[h.name,h.score,x.rounds,x.next];break}}
      if(hit){got.push(hit);i=hit[3]}else i++}
    if(got.length>best.length)best=got}
  best.forEach(([n,s,r])=>put(n,s,r));
  // the questions: from the rounds, or listed once anywhere on the page
  let Q=[];const uq=[...new Set(L.map(s=>(s.match(FP_Q)||[])[1]).filter(Boolean))];if(uq.length===7)Q=uq;
  if(!Q.length&&players.length){const q=[0,1,2,3,4,5,6].map(i=>{const v=players.filter(p=>p.rounds).map(p=>p.rounds[i].q);return v.length&&v[0]&&v.every(x=>x===v[0])?v[0]:''});if(q.every(Boolean))Q=q}
  // 2. one question after another, with everyone's answers under it
  if(players.length<2&&uq.length===7){const by=new Map();let k=-1,t=[];
    for(const s of L){const m=s.match(FP_Q);if(m){k=uq.indexOf(m[1]);t=[];continue}if(k<0)continue;const p=fpPoints(s);
      if(p!=null&&t.length>=2){const n=fpName(t.at(-2)),key=n.toLowerCase();if(!by.has(key))by.set(key,{name:n,r:[]});by.get(key).r[k]={a:t.at(-1),q:uq[k],p};t=[]}else t.push(s)}
    const full=[...by.values()].filter(p=>p.r.filter(Boolean).length===7);
    if(full.length>=2){players.length=0;seen.clear();full.forEach(p=>put(p.name,p.r.reduce((a,r)=>a+r.p,0),p.r));
      const part=[...by.values()].filter(p=>!full.includes(p)&&p.r.filter(Boolean).length>=4);if(part.length)warn.push(`Left out, because some rounds are missing: ${part.map(p=>p.name).join(', ')}`)}}
  // 3. names and scores only
  const one=s=>/^\S+$/.test(s)||/^\S+\s\d+$/.test(s)||/^\S+ \(you\)\s?\d+$/i.test(s);
  if(!players.length&&!/tap a round for every answer/i.test(txt)){for(let i=0;i<L.length;i++){const h=fpHeads(L,i).filter(x=>one(L[i])&&x.score>=10)[0];if(h){put(h.name,h.score,null);i=h.next-1}}
    if(players.length<2||Math.max(...players.map(p=>p.score))<=100)players.length=0;else warn.push('Only names and scores were found, no answers')}
  else{const lost=[];L.forEach((s,i)=>{if(!/^[@\w.\-]+\d{2,3}$/.test(s)||fpPoints(s)!=null)return;const h=fpHeads(L,i);
      if(h.length&&h.some(x=>x.score>=100)&&!h.some(x=>seen.has(x.name.toLowerCase()))&&!players.some(p=>p.rounds&&p.rounds.some(r=>r.a===s||r.a+r.p===s)))lost.push(s)});
    if(lost.length)warn.push(`Possibly a player whose answers couldn’t be read: ${lost.slice(0,3).join(', ')}`)}
  players.sort((a,b)=>b.score-a.score);
  const yl=L.find(s=>/\(you\)/i.test(s)),yn=yl&&players.find(p=>low(yl).replace(/^\d{1,2}[.)]\s+/,'').replace(/^@/,'').startsWith(low(p.name)));
  return {players,questions:Q,day:dm?+dm[1]:null,warn,you:yn?yn.name:null}}

/* the summary text */
const andList=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
const placeOf=(P,p)=>1+P.filter(x=>x.score>p.score).length;
// P: the players shown, all: everyone on the leaderboard. Nobody is called the winner if a hidden player did as well or better
function friendRemarks(P,Q,all=P){const F=P.filter(p=>p.rounds),out=[],add=(t,on)=>out.push({t,on});if(!P.length)return out;
  const win=P.filter(p=>p.score===P[0].score),next=P.find(p=>p.score<P[0].score),names=a=>a.length>3?`${a.length} players`:andList(a.map(p=>p.name));
  const first=all.filter(p=>p.score>=P[0].score).every(p=>P.includes(p)),gap=next&&all.every(p=>P.includes(p)||p.score<next.score);
  if(P.length>1&&first)add(win.length>1?`${names(win)} tied for first with ${P[0].score}`:gap?`${win[0].name} won with ${P[0].score}, ${P[0].score-next.score} ahead of ${names(P.filter(p=>p.score===next.score))}`:`${win[0].name} won with ${P[0].score}`,true);
  if(F.length>1){
    const all=F.flatMap(p=>p.rounds.map((r,i)=>({...r,n:p.name,i}))),top=Math.max(...all.map(r=>r.p));
    const best=all.filter(r=>r.p===top);
    if(top>=85&&best.length<=3)add(`${top===100?'One in a krillion':'Best answer'}${best.length>1?(top===100?'':'s')+' of the day':' of the day'}: ${best.map(r=>`${r.a} (${r.n}, R${r.i+1}, ${r.p})`).join(', ')}`,true);
    const avg=[0,1,2,3,4,5,6].map(i=>mean(F.map(p=>p.rounds[i].p))),hi=Math.max(...avg),lo=Math.min(...avg);
    const free=[0,1,2,3,4,5,6].filter(i=>F.every(p=>p.rounds[i].p>=60));
    if(free.length)add(`Free points: everyone got 60 or more in ${andList(free.map(i=>'R'+(i+1)))}`,true);
    else if(hi>lo)add(`Best round for the group: R${avg.indexOf(hi)+1}, ${r0(hi)} points on average`,true);
    if(hi>lo)add(`Toughest round: R${avg.indexOf(lo)+1}, ${r0(lo)} points on average`,true);
    const dc=F.map(p=>[p,p.rounds.filter(r=>r.p>=85).length]),md=Math.max(...dc.map(x=>x[1]));
    if(md>=2){const w=dc.filter(x=>x[1]===md).map(x=>x[0]);add(`Most answers worth 85 or more: ${names(w)}, with ${md}${w.length>1?' each':''}`,true)}
    const clean=F.filter(p=>p.rounds.every(r=>r.p>=60));if(clean.length)add(`${names(clean)} got 60 or more in every round`,true);
    const no0=F.filter(p=>p.rounds.every(r=>r.p>0));if(no0.length===F.length)add('Nobody had a miss',false);else if(no0.length===1)add(`${no0[0].name} was the only one without a miss`,false);
    const same=[];for(let i=0;i<7;i++){const m=new Map();F.forEach(p=>{const r=p.rounds[i],k=r.a.trim().toLowerCase();if(r.p>0&&k){if(!m.has(k))m.set(k,{a:r.a,n:0,i,p:r.p});m.get(k).n++}});m.forEach(x=>{if(x.n>1)same.push(x)})}
    same.sort((a,b)=>b.n-a.n||b.p-a.p);if(same.length)add(`Same answer: ${same[0].n} players said ${same[0].a} in R${same[0].i+1}`,false)}
  if(P.length>2)add(`Group average: ${r0(mean(P.map(p=>p.score)))}`,false);
  let on=0;out.forEach(x=>{if(x.on&&++on>6)x.on=false});return out}
const remHead=(P,all)=>all.length>P.length?'REMARKS (among the players listed)':'REMARKS';
const frCell=r=>`${r.a.replace(/^"(.*)"$/,'$1')} (${r.p})`;
function summaryText(P,Q,day,remarks,all=P){const d=dateOf(day),date=`${d.toLocaleDateString('en-GB',{weekday:'long',timeZone:'UTC'})}, ${d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}`,any=P.some(p=>p.rounds);
  return [`KRILLION - "THE CATCH" - ${date}`,...(Q.length===7?['',`QUESTIONS`,...Q.map((q,i)=>`R${i+1} ${q}`)]:[]),'',any?'RESULTS (answers R1-R7, points in brackets)':'RESULTS',...(any?[]:['']),
    ...P.flatMap(p=>[...(any?['']:[]),`${placeOf(all,p)}. ${p.name} - ${p.score}`,...(p.rounds?['   '+p.rounds.slice(0,4).map(frCell).join(' | '),'   '+p.rounds.slice(4).map(frCell).join(' | ')]:[])]),
    ...(remarks.length?['',remHead(P,all),...remarks.map(x=>'- '+x)]:[])].join('\n')}

let fs=null; // the summary on screen; gone when the page closes
// after a paste the box stays, smaller and empty, ready for another day; Done puts it away and “Paste another day” brings it back
let fsSmall=false,fsShut=false;
function fsBoxDraw(){const m=fsSmall,v=$('fsPaste').value.trim()!=='',T=(id,on)=>$(id).classList.toggle('hidden',!on);$('fsIn').classList.toggle('small',m);T('fsMore1',m);T('fsIntro',!m);T('fsRead',!m||v);T('fsClear',!m||v);T('fsDone',m);$('fsPaste').placeholder=m?'Paste another leaderboard here':'Paste the whole leaderboard page here';if(m)$('fsPaste').style.height=''}
function fsBoxSet(shut){fsShut=shut;const b=$('fsIn');if(b._rv)b._rv();b.classList.toggle('hidden',shut)}
function fsReady(txt){const ta=$('fsPaste'),was=fsSmall,go=()=>{if(ta.value.startsWith(txt))ta.value=ta.value.slice(txt.length).trimStart();fsBoxDraw()};fsSmall=true;was?go():morph($('fsIn'),go);if(TOUCH)ta.blur()}
const FS_MS=440;
// saves your own dives from a paste in Friends, and says so in words for the page. A saved dive only gets what it lacks;
// one that differs from the paste, or isn't complete in it, is left for you to decide in Add day
function fsOwn(t,many){syncStore();const {days,problems,clash}=ownIn(t),C=new Set(clash.map(c=>c.day)),odd=new Set(problems.map(p=>+(p.match(/^Day #(\d+)/)||[])[1])),all=a=>andList(a.map(d=>duDay(d.day))),list=[],P=[];
  days.sort((a,b)=>a.day-b.day);clash.sort((a,b)=>a.day-b.day);
  for(const d of days.filter(d=>!C.has(d.day)&&!odd.has(d.day)&&fullDay(d))){const o=store.days.find(x=>x.day===d.day),q=d.rounds.filter(r=>r.plq).length;d.rounds.forEach(r=>delete r.plq);
    const n=!fullDay(o)?mergeDay(o,d):{...o,...(o.pct==null&&d.pct!=null?{pct:d.pct}:{}),...(!o.note&&d.note?{note:d.note}:{}),rounds:o.rounds.map((r,i)=>r.picks==null&&d.rounds[i].picks!=null?{...r,picks:d.rounds[i].picks}:r)};
    if(JSON.stringify(n)!==JSON.stringify(o))list.push({n,q,add:!fullDay(o)})}
  if(list.length){const A=list.filter(x=>x.add).map(x=>x.n),up=list.filter(x=>!x.add).map(x=>x.n),wasB=lsGet(BD_KEY),wasD=lsGet(DU_KEY),first=!store.days.length,pre=badgeEval(sorted()),s=A.length>1?'s':'',chk=A.reduce((a,d)=>a+d.rounds.filter(r=>r.chk).length,0),pl=list.reduce((a,x)=>a+(x.add?x.q:0),0);
    commit(`Saved ${A.length?A.length>1?`${A.length} of your dives`:'your dive':'what your dive was missing'} and the leaderboard${many?'s':''}.`,()=>{for(const {n} of list){store.days=store.days.filter(x=>x.day!==n.day);store.days.push(n)}},()=>{bdPut(wasB);duPut(wasD);$('fsClear').click();renderFriends()});
    if(IS_SITE)askPersist();prefillQuick();showGains(badgeGains(pre,badgeEval(sorted())));afterFirstSave(first);
    const last=Math.max(...(A.length?A:up).map(d=>d.day)),go=` <button class="lnk" data-ownday="${last}">${A.length>1?'Open the latest':'Open it'}</button>`;
    if(A.length)P.push(`<b>Your own dive${s} of ${A.length>4?`${A.length} days`:all(A)} ${s?'are':'is'} saved too</b>${s?'.':`, with ${A[0].total} points.`}${chk?` ${chk} ${chk>1?'categories are':'category is'} a guess and worth a check.`:''}${pl?` ${pl} answer${pl>1?'s look':' looks'} Polish and can be marked there.`:''}${go}`);
    if(up.length)P.push(`Your saved dive${up.length>1?'s':''} of ${all(up)} got the details ${up.length>1?'they were':'it was'} missing.${A.length?'':go}`)}
  const cut=days.filter(d=>!fullDay(d)&&!(C.has(d.day)&&clash.find(c=>c.day===d.day).why!=='cut')),diff=clash.filter(c=>c.why!=='cut'),look=x=>` <button class="lnk" id="fsOwnDive">${x}</button>`;
  const twice=days.filter(d=>fullDay(d)&&!C.has(d.day)&&odd.has(d.day));
  if(diff.length)P.push(`<b>Your own results for ${all(diff)} don’t match what’s saved</b>, so the saved copy stays for now.${look('Compare and choose')}`);
  else if(cut.length)P.push(`<b>Your own results for ${all(cut)} aren’t complete in this paste</b>, so ${cut.every(d=>C.has(d.day))?'the saved copy stays':'they aren’t saved'}.${look('See them in Add day')}`);
  else if(twice.length)P.push(`<b>Your own results for ${all(twice)} need a look</b>, so they aren’t saved yet: ${esc(problems.join('; '))}.${look('See them in Add day')}`);
  else if(!days.length&&problems.length)P.push(`<b>Your own results couldn’t be read:</b> ${esc(problems.join('; '))}.${look('See them in Add day')}`);
  return P.map(x=>`<p class="fsown" role="status">${x}</p>`).join('')}
function frRead(handled){const t=$('fsPaste').value,out=$('fsOut');fs=null;fsBoxSet(false);out.classList.add('hidden');$('fsHelp').innerHTML='';fsCalSet(false);
  if(!t.trim()){alertMsg('fsMsg','Paste the friends leaderboard first.',true);fsLatest();return}
  const boards=readBoards(t),r=boards.at(-1),more=boards.slice(0,-1);
  if(r.players.length<1||r.players.length===1&&!r.players[0].rounds&&!r.page){if(parseText(t).days.length){$('fsClear').click();openAdd(t);return}
    const why=/^\s*\{[\s\S]*"days"\s*:/.test(t)?'That’s a Trackrill backup, not a leaderboard. You can restore it in Settings.':/Round\s*1\b.*\d\s*points?.*Round\s*2\b/i.test(t)?'The line breaks in that text are gone, so questions and answers can’t be told apart. Copy the leaderboard straight from krillion.io and paste it here.':'';
    if(why){alertMsg('fsMsg',why,true);fsLatest();return}
    alertMsg('fsMsg','No players found in that text.',true);
    $('fsHelp').innerHTML=`<div class="diag"><b>What Trackrill looks for</b><ul><li>Each player’s name with their score, for example “ola470”</li><li>Under it, 7 answers with their points, adding up to that score</li></ul><div class="muted">Open every player’s answers on the leaderboard if they’re folded, then copy the whole page.</div></div>`;fsLatest();return}
  const own=DEMO||handled===true||t===SAMPLE_TXT?'':fsOwn(t,more.length>0);
  // several days in one paste: the older ones are saved first, the newest is the one on screen
  const load=(r,day)=>{fs={...r,all:r.players,own:[],day,typed:r.questions.length===7,dated:r.day,duMe:null,duRiv:null,duPrev:null};duMeFind(r.day!=null);const S=boardIssues(r,fs.day).map(s=>more.length?`${duDay(fs.day)}: ${s}`:s);frQuestions();frPick();frFill();duStart();renderHidden();renderMe();return S};const S=more.flatMap(x=>load(x,x.day??todayNum()??BASE_DAY)).concat(load(r,r.day??todayNum()??BASE_DAY));
  $('fsHelp').innerHTML=issueHtml([...new Set(S)]);const added=fs.bdNew||0;const hid=fs.all.length-fs.players.length;
  if(!r.players.some(p=>p.rounds)&&r.page)r.warn.push('No answers in it, only scores');
  alertMsg('fsMsg',`Found ${r.players.length} player${r.players.length>1?'s':''}${hid?`, ${hid} of them hidden`:''}${added?`, ${added} new since you last pasted this day`:''}.${more.length?` Also saved: ${more.map(x=>duDay(x.day)).join(', ')}.`:''}${r.page&&r.day==null?'':''}${!S.length&&r.warn.length?' Check: '+r.warn.join('. ')+'.':''}`,S.length+r.warn.length>0);
  if(own){$('fsHelp').insertAdjacentHTML('afterbegin',own);if($('fsOwnDive'))$('fsOwnDive').onclick=()=>openAdd(t);const o=$('fsHelp').querySelector('[data-ownday]');if(o)o.onclick=()=>openDay(+o.dataset.ownday)}
  out.classList.remove('hidden');if(S.length){fsSmall=false;fsBoxDraw()}else{fsReady(t);if(!still(out))out.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:FS_MS,delay:90,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'})}duSavedLine();
  // moves the page only if the result isn't already in the upper part of the screen
  setTimeout(()=>{const e=S.length?$('fsMsg'):$('meAsk').classList.contains('hidden')?$('fsIn'):$('meAsk');if(!e.offsetParent)return;const y=e.getBoundingClientRect().top,z=S.length?y:out.getBoundingClientRect().top;if(y<0||z>innerHeight*.6)e.scrollIntoView({block:'start',behavior:REDUCED()?'auto':'smooth'})},REDUCED()?0:FS_MS)}
// puts a saved leaderboard on screen. Only looking: nothing is saved or moved
function fsView(day){const b=bdOn().find(x=>x.day===day);if(!b)return false;const lb=low(meGet().lb||''),own=store.days.find(d=>d.day===day),by=n=>n&&b.p.find(q=>low(q.n)===low(n)),mine=b.me===null?null:by(lb)||by(b.me)||null;
  const all=b.p.map(q=>{const p=q.r&&bdPts(q.r),a=q.a||(q===mine&&own&&own.rounds&&own.rounds.length===7&&bdCode(own.rounds)===q.r?own.rounds.map(r=>r.a):null);return {name:q.n,score:q.s,rounds:p&&a?p.map((v,i)=>({p:v,a:a[i]})):null,...(p&&!a?{pts:p}:{})}}).sort((x,y)=>y.score-x.score);
  fs={view:true,page:true,players:all,all,questions:b.q||[],typed:!!b.q,warn:[],lost:[],miss:0,own:[],day,dated:day,you:null,duMe:mine?all.find(p=>p.name===mine.n):null,meSet:b.me===null,duRiv:null,duPrev:null};
  frQuestions();frPick();frFill();const A=duMine(),cur=duOn().find(x=>x.day===day);fs.duRiv=cur&&A&&duCands().find(p=>low(p.name)===low(cur.n))||duPick(duMode());$('duMsg').textContent='';duRender();$('fsOut').classList.remove('hidden');return true}
const fsLatest=()=>{const b=bdOn().at(-1);if(b)fsView(b.day)};
function fsGoDay(day,shut){$('fsMsg').textContent='';$('fsHelp').innerHTML='';morph($('fsOut'),()=>{if(shut)fsCalSet(false);fsYM=null;fsView(day)})}
// from History or Rankings: that day, question by question
function fsOpenDay(day){fsBy='q';lsSet(BY_KEY,'q');fs=null;$('fsPaste').value='';$('fsMsg').textContent='';$('fsHelp').innerHTML='';fsSmall=true;fsBoxDraw();fsBoxSet(true);fsView(day);frTab='sum';segOn($('frSeg').querySelector('[data-f=sum]'));morph($('frBody'),renderFriends);$('v-friends').scrollIntoView({block:'start'})}
// questions missing from the paste come from your own dive for that day
function frQuestions(){if(!fs||fs.typed)return;const d=store.days.find(x=>x.day===fs.day);fs.questions=d&&d.rounds&&d.rounds.length===7?d.rounds.map(r=>r.q):[]}
function frPick(){fs.players=fs.all.filter(p=>p===fs.duMe?!fs.noMe:!nameHidden(p.name));fs.remarks=friendRemarks(fs.players,fs.questions,fs.all)}
const frText=()=>summaryText(fs.players,fs.questions,fs.day,[...fs.remarks.filter(x=>x.on).map(x=>x.t),...fs.own],fs.all);
function frFill(){$('fsDay').textContent=duDay(fs.day);$('fsWhen').classList.toggle('hidden',!!fs.view||fs.dated!=null);$('fsWhenD').value=isoOf(fs.day);$('fsText').value=frText();
  $('fsWho').innerHTML=fs.all.map((p,i)=>`<label class="fsr"><input type="checkbox" data-p="${i}"${fs.players.includes(p)?' checked':''}> <span>${esc(p.name)} <span class="muted">${p===fs.duMe?'(you) ':''}${p.score}</span></span></label>`).join('');
  $('fsGap').textContent=fs.players.length<fs.all.length?'Places count everyone on the leaderboard, so leaving someone out can skip a number. Their name isn’t in the text.':'';
  $('fsQ').textContent=fs.questions.length===7?'':'The questions weren’t in the paste. Add your own dive for this day first and they’re filled in, or type them in the box.';
  $('fsRem').innerHTML=fs.remarks.map((x,i)=>`<label class="fsr"><input type="checkbox" data-r="${i}"${x.on?' checked':''}> <span>${esc(x.t)}</span></label>`).join('');frCount();frSize()}
// the day at a glance: places, answers with points, and the remarks that are ticked
const BY_KEY=KEY+'-answers-by';let fsBy=lsGet(BY_KEY)==='q'?'q':'p';
// one question: every answer, best first; the same answer is listed once with everyone who gave it
function fsQuestion(i,F,me){const m=new Map();F.forEach(p=>{const r=p.rounds[i],a=String(r.a||'').replace(/^"(.*)"$/,'$1').trim(),k=r.p+' '+low(a);if(!m.has(k))m.set(k,{a,p:r.p,who:[]});m.get(k).who.push(p)});
  return [...m.values()].sort((x,y)=>y.p-x.p||y.who.length-x.who.length).map(x=>`<li${x.who.includes(me)?' class="me"':''}><b class="${x.p>=85?'hi':x.p?'':'no'}">${x.p}</b><span>${esc(x.a==='—'||!x.a?'nothing typed':x.a)}</span><span>${x.who.map(p=>p===me?'you':esc(duName(p.name))).join(', ')}</span></li>`).join('')}
function fsShow(){if(!fs)return;const me=fs.duMe&&fs.players.includes(fs.duMe)?fs.duMe:null,n=fs.all.length,F=fs.players.some(p=>p.rounds),Q=fs.questions.length===7?fs.questions:null,rem=[...fs.remarks.filter(x=>x.on).map(x=>x.t),...fs.own];
  $('fsHead').innerHTML=`${esc(dateOf(fs.day).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}))}${me?` <span class="muted" style="font-weight:400;font-size:14px;white-space:nowrap">you came ${ordinal(placeOf(fs.all,me))} of ${n}</span>`:''}`;
  const A=fs.players.filter(p=>p.rounds),byQ=fsBy==='q'&&A.length>0,D=bdOn().map(b=>b.day),old=fs.view&&fs.players.some(p=>p.pts);
  fsCalDraw();$('fsPrev').disabled=!D.some(d=>d<fs.day);$('fsNextD').disabled=!D.some(d=>d>fs.day);
  $('fsBy').classList.toggle('hidden',!A.length);$('fsBy').querySelectorAll('button').forEach(b=>{const on=b.dataset.b===(byQ?'q':'p');b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  const note=old?`<p class="muted" style="margin:10px 0 0;font-size:14px">${A.length?'Some answers for this day aren’t saved.':'The answers for this day aren’t saved.'} Paste its leaderboard again to add them.</p>`:'';
  const open=$('fsBoard').querySelector('details[open]');
  $('fsBoard').innerHTML=note+(byQ?`<div class="fsq">${[0,1,2,3,4,5,6].map(i=>`<section><h3><i>R${i+1}</i> ${esc(Q?Q[i]:'')}</h3><ul>${fsQuestion(i,A,me)}</ul></section>`).join('')}</div>`:(Q&&F?`<details class="more"${open?' open':''}><summary class="lnk">Questions</summary><ol class="fsqs">${Q.map(q=>`<li>${esc(q)}</li>`).join('')}</ol></details>`:'')+
    `<ol class="fsb">${fs.players.map(p=>`<li${p===me?' class="me"':''}><span class="frp">${placeOf(fs.all,p)}</span><span class="frn">${esc(duName(p.name))}${p===me?' <span class="muted">(you)</span>':''}</span><span class="frv">${p.score}</span>${p.rounds?`<span class="fsa">${p.rounds.map((r,i)=>`<span${Q?` title="${esc(Q[i])}"`:''}><i>R${i+1}</i> ${esc(r.a)||'–'} <b class="${r.p>=85?'hi':r.p?'':'no'}">${r.p}</b></span>`).join('')}</span>`:p.pts?`<span class="fsa">${p.pts.map((v,i)=>`<span><i>R${i+1}</i> <b class="${v>=85?'hi':v?'':'no'}">${v}</b></span>`).join('')}</span>`:''}</li>`).join('')}</ol>`)+
    (rem.length?`<h3 class="fsrh">Remarks</h3><ul class="tight fsrl">${rem.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'')}
function frCount(){fsShow();const h=fs.all.length-fs.players.length;$('fsWhoN').textContent=`${fs.players.length}${h?`, ${h} left out`:''}`;$('fsRemN').textContent=`${fs.remarks.filter(x=>x.on).length+fs.own.length} included`}
function frSize(){const t=$('fsText');if(!t.offsetParent)return;t.style.height='auto';t.style.height=Math.min(320,t.scrollHeight+4)+'px'}
// adding or removing one remark leaves everything else you typed as it is
function frLine(txt,on){const t=$('fsText'),L=t.value.replace(/\s+$/,'').split('\n'),row='- '+txt,isH=s=>/^REMARKS( \(among the players listed\))?$/.test(s),h=L.findLastIndex(isH);
  if(on){if(h<0)L.push('',remHead(fs.players,fs.all));if(!L.includes(row))L.push(row)}
  else{const i=L.lastIndexOf(row);if(i>=0)L.splice(i,1);const g=L.findLastIndex(isH);if(g>=0&&!L.slice(g+1).some(s=>s.trim())){L.length=g;while(L.length&&!L.at(-1).trim())L.pop()}}
  t.value=L.join('\n');frSize()}
$('fsRead').onclick=frRead;$('fsEdit').addEventListener('toggle',frSize);
$('fsPaste').addEventListener('paste',()=>setTimeout(()=>{if($('fsPaste').value.trim())frRead()},0));
$('fsPaste').addEventListener('input',()=>{if(fsSmall)fsBoxDraw()});
$('fsClear').onclick=()=>grow($('fr-sum'),()=>{fs=null;fsSmall=false;$('fsPaste').value='';$('fsMsg').textContent='';$('fsHelp').innerHTML='';$('fsOut').classList.add('hidden');fsBoxSet(false);fsBoxDraw();fsLatest()});
$('fsDone').onclick=()=>{fsShut=true;reveal($('fsIn'),false);if(fs)duSavedLine(true);$('fsAgain').focus({preventScroll:true})};
$('fsAgain').onclick=()=>{fsShut=false;fsSmall=true;fsBoxDraw();reveal($('fsIn'),true);duSavedLine(true);$('fsPaste').focus({preventScroll:true});setTimeout(()=>{if($('fsIn').getBoundingClientRect().top<0)$('fsIn').scrollIntoView({block:'start',behavior:REDUCED()?'auto':'smooth'})},REDUCED()?0:MOVE)};
$('fsGo').onclick=e=>{const b=e.target.closest('[data-go]');if(!b||!fs)return;const go=b.dataset.go;
  if(go==='rival'){fold($('fsRival'),true);$('fsRival').scrollIntoView({block:'start',behavior:REDUCED()?'auto':'smooth'});$('fsRival').querySelector('summary').focus({preventScroll:true});return}
  if(go==='days')dayMark(fs.day);frTab=go;segOn($('frSeg').querySelector(`[data-f=${go}]`));morph($('frBody'),renderFriends);$('v-friends').scrollIntoView({block:'start'})};
$('fsRem').onchange=e=>{const c=e.target,x=fs&&fs.remarks[+c.dataset.r];if(x){x.on=c.checked;frLine(x.t,x.on);frCount()}};
// leaving a player out here hides them everywhere; edits made by hand are replaced, with Undo
$('fsWho').onchange=e=>{const p=fs&&fs.all[+e.target.dataset.p];if(!p)return;const on=e.target.checked,i=e.target.dataset.p,txt=$('fsText').value,edited=txt.trim()!==frText().trim(),was=lsGet(HID_KEY),wasDu=lsGet(DU_KEY),keep=fs,self=p===fs.duMe||isSelf(p.name),st={noMe:fs.noMe,players:fs.players,remarks:fs.remarks,duRiv:fs.duRiv,duPrev:fs.duPrev};
  if(self)fs.noMe=!on;else if(on)unhide(x=>x.names.some(n=>low(n)===low(p.name)));else hide([p.name]);
  frPick();frFill();renderHidden();duStart(true);$('fsWho').querySelector(`[data-p="${i}"]`).focus({preventScroll:true});
  showToast(`${self?on?'You’re in this summary again':'You’re left out of this summary only':`${p.name} ${on?'is shown again':'is hidden'}`}.${edited?' The text was rebuilt, so your edits are gone.':''}`,'x');
  undoSnap={fn:()=>{hidPut(was);duPut(wasDu);renderHidden();if(fs!==keep)return;Object.assign(fs,st);frFill();$('fsText').value=txt;frSize();duRender()}}};
$('fsAdd').onclick=()=>{const v=$('fsOwn').value.trim();if(!v)return;fs.own.push(v);frLine(v,true);frCount();$('fsOwn').value=''};
$('fsOwn').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('fsAdd').click()}};
// the calendar: days with a saved leaderboard are buttons, other days are plain numbers; its arrows skip months without any
let fsYM=null;
const fsCalOn=()=>!$('fsCal').classList.contains('hidden');
function fsCalSet(on){$('fsCal').classList.toggle('hidden',!on);$('fsDay').setAttribute('aria-expanded',on);if(on){fsYM=null;fsCalDraw()}}
function fsCalDraw(){if(!fs||!fsCalOn())return;const B=new Map(bdOn().map(b=>[b.day,b])),M=[...new Set([...B.keys()].map(ymOf))];if(!M.length)return fsCalSet(false);
  const at=ymOf(fs.day);if(fsYM==null||!M.includes(fsYM))fsYM=M.includes(at)?at:M.at(-1);
  const y=Math.floor(fsYM/12),m=fsYM%12,first=BASE_DAY+Math.round((Date.UTC(y,m,1)-BASE_DATE)/864e5),dim=new Date(Date.UTC(y,m+1,0)).getUTCDate(),lead=(new Date(Date.UTC(y,m,1)).getUTCDay()+6)%7;
  $('fsCal').innerHTML=`<div class="fsch"><button class="o" data-ym="${M.filter(x=>x<fsYM).at(-1)??''}" aria-label="Previous month with saved days"${M[0]<fsYM?'':' disabled'}>‹</button><b aria-live="polite">${MONTHS[m]} ${y}</b><button class="o" data-ym="${M.find(x=>x>fsYM)??''}" aria-label="Next month with saved days"${M.at(-1)>fsYM?'':' disabled'}>›</button></div>
    <div class="fscg">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(w=>`<i>${w}</i>`).join('')}${'<i></i>'.repeat(lead)}${Array.from({length:dim},(_,k)=>{const b=B.get(first+k);return b?`<button data-d="${first+k}"${first+k===fs.day?' class="on" aria-current="date"':''} aria-label="${duDay(first+k)}, ${b.p.length} player${b.p.length===1?'':'s'}" title="${b.p.length} player${b.p.length===1?'':'s'}">${k+1}</button>`:`<span>${k+1}</span>`}).join('')}</div>`}
$('fsDay').onclick=()=>{const on=!fsCalOn();$('fsDay').setAttribute('aria-expanded',on);morph($('fsCalBox'),()=>fsCalSet(on))};
$('fsCal').onclick=e=>{const g=e.target.closest('[data-ym]');if(g){if(g.dataset.ym==='')return;const side=g===$('fsCal').querySelector('[data-ym]')?0:1;{const k=+g.dataset.ym<fsYM?-1:1;fsYM=+g.dataset.ym;grow($('fsCal'),fsCalDraw);slideIn($('fsCal').querySelector('.fscg'),k)}const n=$('fsCal').querySelectorAll('[data-ym]');(n[side].disabled?n[1-side]:n[side]).focus({preventScroll:true});return}
  const b=e.target.closest('[data-d]');if(!b)return;const d=+b.dataset.d;if(d===fs.day)morph($('fsCalBox'),()=>fsCalSet(false));else fsGoDay(d,true);$('fsDay').focus({preventScroll:true})};
$('fsCal').onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();morph($('fsCalBox'),()=>fsCalSet(false));$('fsDay').focus({preventScroll:true})}};
$('fsPrev').onclick=()=>{const d=fs&&bdOn().map(b=>b.day).filter(d=>d<fs.day).at(-1);if(d!=null)fsGoDay(d)};
$('fsNextD').onclick=()=>{const d=fs&&bdOn().map(b=>b.day).find(d=>d>fs.day);if(d!=null)fsGoDay(d)};
$('fsBy').onclick=e=>{const b=e.target.closest('button');if(!b||!fs||b.classList.contains('on'))return;fsBy=b.dataset.b;lsSet(BY_KEY,fsBy);segOn(b);morph($('fsBoard'),fsShow)};
// a paste without a date: the day you give it is where it's saved; the first line and the questions follow, the rest keeps your edits
$('fsWhenD').onchange=()=>{const n=dayOfIso($('fsWhenD').value);if(!fs||fs.view||fs.dated!=null)return;if(n==null||n<1){$('fsWhenD').value=isoOf(fs.day);return}
  const old=summaryText(fs.players,fs.questions,fs.day,[],fs.all),was=old.slice(0,old.indexOf('\nRESULTS'));fs.day=n;$('fsDay').textContent=duDay(n);frQuestions();duStart();const nu=summaryText(fs.players,fs.questions,n,[],fs.all),now=nu.slice(0,nu.indexOf('\nRESULTS')),t=$('fsText');
  if(t.value.startsWith(was))t.value=now+t.value.slice(was.length);else t.value=t.value.replace(/^KRILLION - .*$/m,now.split('\n')[0]);
  if(fs.questions.length===7)$('fsQ').textContent='';frSize();fsShow()};
async function copyText(t,msgId,done){try{await navigator.clipboard.writeText(t);alertMsg(msgId,done);return true}catch(_){}
  const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;left:-999px;top:0';document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}a.remove();
  alertMsg(msgId,ok?done:'Copying was blocked. Select the text and copy it by hand.',!ok);return ok}
$('fsCopy').onclick=()=>copyText($('fsText').value,'fsCopyMsg','Copied. Paste it into your chat.');
$('fsShare').onclick=async()=>{try{await navigator.share({text:$('fsText').value})}catch(e){if(!e||e.name!=='AbortError')alertMsg('fsCopyMsg','Sharing didn’t work here. Use Copy instead.',true)}};
if(typeof navigator.share==='function')['fsShare','fcShare'].forEach(id=>$(id).classList.remove('hidden'));

/* friend cards: a short link with overall numbers only */
const cleanName=s=>String(s||'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim().slice(0,NAME_MAX);
function meGet(){let m=null;try{m=JSON.parse(localStorage.getItem(ME_KEY))}catch(_){}
  if(!m||typeof m!=='object'||!FR_ID.test(m.id||'')){const u=new Uint32Array(2);crypto.getRandomValues(u);m={id:(u[0].toString(36)+u[1].toString(36)).padEnd(8,'0').slice(0,8),name:cleanName(m&&m.name)};lsSet(ME_KEY,JSON.stringify(m))}
  return {id:m.id,name:cleanName(m.name),was:(Array.isArray(m.was)?m.was:[]).filter(x=>FR_ID.test(x)&&x!==m.id).slice(0,20),lb:typeof m.lb==='string'?m.lb.trim().slice(0,40):''}} // was: ids of your own cards from other devices; lb: your name on the leaderboard
const meSave=m=>lsSet(ME_KEY,JSON.stringify(m)), meSet=name=>meSave({...meGet(),name:cleanName(name)}), isMe=id=>{const m=meGet();return m.id===id||m.was.includes(id)};
// {id,name,at (days since 2026-01-01),n,avg,best,m (total points),k (answers),dc,miss (%),pct,cats:[[avg,answers]…]}
const CARD0=Date.UTC(2026,0,1), cardToday=()=>{const d=new Date();return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-CARD0)/864e5)};
const cardDate=at=>new Date(CARD0+at*864e5).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
function myCard(){const days=(DEMO?realStore:store).days,s=setStats(days),me=meGet(),f1=x=>x==null?null:Math.round(x*10)/10;
  return {id:me.id,name:me.name,at:cardToday(),n:s.n,avg:f1(s.avg),best:s.best,m:r0(s.m/10),k:s.R.length,dc:f1(s.dc),miss:f1(s.miss),pct:s.pct==null?null:r0(s.pct),cats:s.cats.map(c=>[f1(c.avg),c.n])}}
const cardSum=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))%46656;return h.toString(36).padStart(3,'0')};
function packCard(c){const n=x=>x==null?'':Math.round(x).toString(36),t=x=>x==null?null:x*10;
  const nums=[c.at,c.n,t(c.avg),c.best,c.m,c.k,t(c.dc),t(c.miss),c.pct,...c.cats.flatMap(([a,k])=>[k?t(a):null,k])].map(n).join('.');
  const body=`1.${c.id}.${b64u(new TextEncoder().encode(c.name))}.${nums}`;return (IS_SITE?location.origin+location.pathname:SITE_URL)+`#friend=${body}.${cardSum(body)}`}
const cardOk=c=>{const r=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b,o=(x,a,b)=>x==null||r(x,a,b);
  return !!(c&&typeof c==='object'&&FR_ID.test(c.id)&&typeof c.name==='string'&&cleanName(c.name)&&r(c.at,0,73000)&&r(c.n,1,99999)&&Number.isInteger(c.n)&&r(c.avg,0,700)&&r(c.best,0,700)&&c.best>=c.avg-0.1&&r(c.m,0,c.n*700)&&r(c.k,0,c.n*7)&&o(c.dc,0,100)&&o(c.miss,0,100)&&o(c.pct,0,100)&&Array.isArray(c.cats)&&c.cats.length===CATS.length&&c.cats.every(x=>Array.isArray(x)&&r(x[0],0,100)&&r(x[1],0,c.n*7)))};
function unpackCard(h){const p=String(h).split('.');if(p[0]!=='1')throw new Error(/^\d+$/.test(p[0])&&+p[0]>1?'new':'bad');
  const sum=p.pop();if(p.length!==12+CATS.length*2||cardSum(p.join('.'))!==sum)throw new Error('cut');
  const v=p.slice(3).map(x=>x===''?null:parseInt(x,36)),t=x=>x==null?null:x/10,c={id:p[1],name:'',at:v[0],n:v[1],avg:t(v[2]),best:v[3],m:v[4],k:v[5],dc:t(v[6]),miss:t(v[7]),pct:v[8],cats:CATS.map((_,i)=>[t(v[9+i*2])??0,v[10+i*2]??0])};
  try{c.name=cleanName(new TextDecoder('utf-8',{fatal:true}).decode(unb64u(p[2])))}catch(_){throw new Error('bad')}
  if(!cardOk(c)||c.at>cardToday()+2)throw new Error('bad');return c}
// history: one entry per card a friend sent, {on: day it was added, c: their numbers, me: yours that day}, numbers in one flat list
const cardNums=c=>[c.at,c.n,c.avg,c.best,c.m,c.k,c.dc,c.miss,c.pct,...c.cats.flat()];
function numsCard(v){if(!Array.isArray(v)||v.length!==9+CATS.length*2)return null;const c={id:'history0',name:'x',at:v[0],n:v[1],avg:v[2],best:v[3],m:v[4],k:v[5],dc:v[6],miss:v[7],pct:v[8],cats:CATS.map((_,i)=>[v[9+i*2],v[10+i*2]])};return cardOk(c)?c:null}
const histNow=c=>{const me=myCard();return {on:cardToday(),c:cardNums(c),me:me.n>0?cardNums(me):null}};
const histSort=h=>h.sort((a,b)=>a.c[0]-b.c[0]).slice(-HIST_MAX);
const frName=c=>c.alias||c.name;
// reads one stored or restored friend; anything damaged is dropped, never guessed
function normFriend(c){if(!cardOk(c))return null;const o={id:c.id,name:cleanName(c.name),at:c.at,n:c.n,avg:c.avg,best:c.best,m:c.m,k:c.k,dc:c.dc??null,miss:c.miss??null,pct:c.pct??null,cats:c.cats.map(x=>[x[0],x[1]])};
  const a=typeof c.alias==='string'?cleanName(c.alias):'';if(a)o.alias=a;if(Number.isFinite(c.aliasAt)&&c.aliasAt>0)o.aliasAt=notLater(c.aliasAt);
  const h=(Array.isArray(c.hist)?c.hist:[]).filter(e=>e&&Number.isInteger(e.on)&&e.on>=0&&e.on<=73000&&numsCard(e.c)).map(e=>({on:e.on,c:e.c,me:numsCard(e.me)?e.me:null}));
  if(!h.some(e=>e.c[0]===o.at))h.push({on:o.at,c:cardNums(o),me:null});
  o.hist=histSort(h);return o}
function friendsGet(){try{const a=JSON.parse(localStorage.getItem(FR_KEY));return Array.isArray(a)?a.map(normFriend).filter(Boolean):[]}catch(_){return []}}
function friendsSet(a){try{localStorage.setItem(FR_KEY,JSON.stringify(a));return true}catch(_){return false}}
function findFriend(t){const m=String(t).match(/#friend=([A-Za-z0-9_.\-]+)/);return m?m[1].replace(/\.+$/,''):null}
function openFriend(code){let c;const note=h=>{$('moveTitle').textContent='Friend card';$('moveTxt').innerHTML=h;$('moveGo').classList.add('hidden');$('moveNo').textContent='OK';showModal('moveModal')};
  try{c=unpackCard(code)}catch(e){return note(e.message==='new'?'This card was made by a newer Trackrill. Close and reopen the app to update it, then open the link again.':e.message==='cut'?'Only part of this link arrived, so no card was added. Ask your friend to send it again.':'This friend link is damaged, so no card was added. Ask your friend to send it again.')}
  if(isMe(c.id))return note('This is your own card. Send the link to friends, so you show up in their rankings.');
  const all=friendsGet(),old=all.find(x=>x.id===c.id);
  if(old&&old.at>c.at)return note(`You already have a newer card from <b>${esc(frName(old))}</b> (${cardDate(old.at)}), so nothing changed.`);
  if(old&&old.name===c.name&&cardNums(old).join()===cardNums(c).join())return note(`You already have this card from <b>${esc(frName(old))}</b>, so nothing changed.`);
  $('moveTitle').textContent=old?`Update ${frName(old)}’s card?`:`Add ${c.name} to your friends?`;
  $('moveTxt').innerHTML=`<b>${esc(c.name)}</b>: average ${r0(c.avg)}, best dive ${c.best}, ${c.n} dive${c.n===1?'':'s'}. The card has overall numbers only, no days or answers.${old?' The earlier card stays in your history.':''}`;
  $('moveGo').classList.remove('hidden');$('moveGo').textContent=old?'Update':'Add friend';$('moveNo').textContent='Cancel';
  $('moveGo').onclick=()=>{if(tourStep)endTour();if(DEMO)exitDemo(true);const now=friendsGet(),i=now.findIndex(x=>x.id===c.id);const e=histNow(c);if(i<0)now.push({...c,hist:[e]});else{const o=now[i];now[i]={...c,...(o.alias?{alias:o.alias}:{}),...(o.aliasAt?{aliasAt:o.aliasAt}:{}),hist:histSort([...o.hist.filter(x=>x.c[0]!==c.at),e])}}const ok=friendsSet(now);hideModal('moveModal');frTab='cards';frStat='avg';showView('friends');
    showToast(ok?`${old?frName(old):c.name} ${old?'updated':'added'}.${cardHidden(now.find(x=>x.id===c.id))?' They’re still hidden; see Hidden players.':''}`:'Could not save the card in this browser.',null)};
  showModal('moveModal')}
function checkFriendLink(){const c=location.hash.startsWith('#friend=')?findFriend(location.hash):null;if(c==null)return;try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}openFriend(c)}
addEventListener('hashchange',checkFriendLink);

/* hidden players: out of rankings and summaries, now and later, until shown again. Nothing changes on Krillion */
// {id: friend card (if hidden from there), names, at: when, off: shown again}; switched-off ones stay, so joining devices knows the latest choice
const HID_KEY=KEY+'-hidden', low=s=>String(s).trim().toLowerCase(), hidId=x=>x.id||'~'+low(x.names[0]);
const normHid=a=>(Array.isArray(a)?a:[]).filter(x=>x&&Array.isArray(x.names)&&(x.id===undefined||FR_ID.test(x.id))&&Number.isFinite(x.at)).map(x=>({...(x.id?{id:x.id}:{}),names:x.names.filter(n=>typeof n==='string').map(n=>n.trim().slice(0,40)).filter(Boolean).slice(0,3),at:notLater(x.at),...(x.off?{off:true}:{})})).filter(x=>x.names.length).slice(0,500);
function hidAll(){try{return normHid(JSON.parse(localStorage.getItem(HID_KEY)))}catch(_){return []}}
// your own leaderboard name can't be hidden, also not by an older choice or a backup
const cleanLb=s=>String(s||'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').trim().replace(/^@/,'').trim().slice(0,40);
const isSelf=n=>{const l=meGet().lb;return !!l&&low(l)===low(n)};
const hidOn=()=>{const l=low(meGet().lb||'');return hidAll().filter(x=>!x.off&&!(l&&!x.id&&x.names.some(n=>low(n)===l)))};
function hidPut(v){try{v==null?localStorage.removeItem(HID_KEY):localStorage.setItem(HID_KEY,typeof v==='string'?v:JSON.stringify(v))}catch(_){}}
function joinHid(a,b){const m=new Map();for(const x of [...a,...b]){const y=m.get(hidId(x));if(!y||x.at>y.at)m.set(hidId(x),x)}return [...m.values()]}
const hide=(names,id)=>hidPut(joinHid(hidAll(),[{...(id?{id}:{}),names:[...new Set(names)],at:Date.now()}]));
const unhide=f=>hidPut(hidAll().map(x=>!x.off&&f(x)?{...x,off:true,at:Date.now()}:x));
const nameHidden=n=>hidOn().some(x=>x.names.some(y=>low(y)===low(n)));
// a card is hidden by itself, or by a leaderboard name that matches; another friend's card with the same name isn't
const cardHidden=(c,H=hidOn())=>H.some(x=>x.id?x.id===c.id:x.names.some(n=>low(n)===low(c.name)||c.alias&&low(n)===low(c.alias)));
function renderHidden(){const H=hidOn();$('frHid').classList.toggle('hidden',!H.length);$('frHidN').textContent=`Hidden players (${H.length})`;
  $('frHidL').innerHTML=H.map((x,i)=>`<div class="row" style="justify-content:space-between;padding:4px 0"><span style="overflow-wrap:anywhere;min-width:0;flex:1">${esc(x.names[0])}</span><button class="o" data-h="${esc(hidId(x))}" style="padding:4px 10px" aria-label="Show ${esc(x.names[0])} again">Show again</button></div>`).join('')}
$('frHidL').onclick=e=>{const b=e.target.closest('[data-h]');if(!b)return;const x=hidOn().find(y=>hidId(y)===b.dataset.h);if(!x)return;const edited=fs&&$('fsText').value.trim()!==frText().trim();unhide(y=>hidId(y)===b.dataset.h);renderFriends();
  if(fs&&!edited){frPick();frFill();duRender()}
  showToast(`${x.names[0]} is shown again.${edited?' Make the summary again to include them.':''}`,null)};

/* rival of the day: one player from the leaderboard against you, round by round. The answers come from the saved leaderboard */
// saved: {day, n: their name, s:[you,them], w:[rounds you won, they won], at}; {day,at,off} marks a deleted one
const DU_KEY=KEY+'-duels', DUM_KEY=KEY+'-rival-mode', two=(v,hi)=>Array.isArray(v)&&v.length===2&&v.every(x=>Number.isInteger(x)&&x>=0&&x<=hi);
const normDu=a=>{const m=new Map();for(const x of Array.isArray(a)?a:[]){if(!x||!Number.isInteger(x.day)||x.day<1||x.day>99999||!Number.isFinite(x.at))continue;let y=null;
  const at=notLater(x.at);if(x.off)y={day:x.day,at,off:true};else if(typeof x.n==='string'&&x.n.trim()&&two(x.s,700))y={day:x.day,n:x.n.trim().slice(0,40),s:x.s,w:two(x.w,7)?x.w:null,at};
  if(y&&(!m.has(y.day)||y.at>m.get(y.day).at))m.set(y.day,y)}return [...m.values()].sort((p,q)=>p.day-q.day)};
function duAll(){try{return normDu(JSON.parse(localStorage.getItem(DU_KEY)))}catch(_){return []}}
const duOn=()=>duAll().filter(x=>!x.off);
function duPut(v){try{v==null?localStorage.removeItem(DU_KEY):localStorage.setItem(DU_KEY,typeof v==='string'?v:JSON.stringify(v));return true}catch(_){return false}}
const duSet=(day,rec)=>duPut([...duAll().filter(x=>x.day!==day),rec||{day,at:Date.now(),off:true}]);
const duSame=(a,b)=>!!(a&&b&&!a.off&&!b.off&&low(a.n)===low(b.n)&&a.s.join()===b.s.join()&&String(a.w)===String(b.w));
// which player is you: the page says so, or your own dive has the same answers, or the name you picked before
function duMeFind(dated){const full=fs.all.filter(p=>p.rounds),hit=(p,d)=>d.rounds&&d.rounds.length===7&&d.rounds.every((r,i)=>r.p===p.rounds[i].p)&&d.rounds.filter((r,i)=>low(r.a)===low(p.rounds[i].a)).length>=5;
  let m=null;for(const d of [...store.days].reverse()){if(dated&&d.day!==fs.day)continue;const p=full.find(x=>hit(x,d));if(p){m=p;fs.day=d.day;break}}
  const by=n=>n&&fs.all.find(p=>low(p.name)===low(n)),me=meGet();m=by(fs.you)||m||by(me.lb)||by(me.name)||null;fs.duMe=m;if(m)meSave({...me,lb:m.name})}
// if you aren't on the leaderboard, your own dive for that day stands in
function duMine(){if(fs.duMe)return fs.duMe;const d=store.days.find(x=>x.day===fs.day);return d?{name:'You',score:d.total,rounds:d.rounds&&d.rounds.length===7?d.rounds.map(r=>({a:r.a,p:r.p})):null}:null}
const duKey=r=>low(r.a);
// round by round; da and db say if someone else on the leaderboard gave the same answer
function duFacts(A,B,all){const f={s:[A.score,B.score],w:null};if(!A.rounds||!B.rounds)return f;
  const everyone=[...new Set([A,...all])].filter(p=>p.rounds),dup=(p,i)=>p.rounds[i].p>0&&everyone.some(o=>o!==p&&duKey(o.rounds[i])===duKey(p.rounds[i]));
  f.r=A.rounds.map((a,i)=>{const b=B.rounds[i];return {a,b,w:a.p>b.p?1:a.p<b.p?2:0,same:a.p>0&&b.p>0&&duKey(a)===duKey(b),da:dup(A,i),db:dup(B,i)}});
  f.w=[1,2].map(k=>f.r.filter(x=>x.w===k).length);
  let run=0,last=0;f.turns=0;f.r.forEach(x=>{run+=x.a.p-x.b.p;const s=Math.sign(run);if(s&&last&&s!==last)f.turns++;if(s)last=s});return f}
const DU_MODES={close:'Closest score',lively:'Liveliest match'},duMode=()=>lsGet(DUM_KEY)==='lively'?'lively':'close';
const duCands=()=>fs.players.filter(p=>p!==fs.duMe);
function duPick(mode){const A=duMine(),C=duCands();if(!A||!C.length)return null;const v=C.map(p=>{const f=duFacts(A,p,fs.all);return {p,gap:Math.abs(p.score-A.score),live:f.w?Math.min(...f.w)*10+f.w[0]+f.w[1]:-1}});
  v.sort((x,y)=>mode==='lively'?y.live-x.live||x.gap-y.gap:x.gap-y.gap||y.live-x.live);return v[0].p}
// (re)starts for the day on screen: a rival already saved for it stays, otherwise one is picked
function duStart(keep){if(!fs)return;bdSave();const A=duMine(),C=duCands(),cur=duOn().find(x=>x.day===fs.day);
  if(!(keep&&C.includes(fs.duRiv)))fs.duRiv=!keep&&!fs.duPrev&&cur&&A&&cur.s[0]===A.score&&C.find(p=>low(p.name)===low(cur.n))||(C.includes(fs.duRiv)&&fs.duPrev&&!keep?fs.duRiv:duPick(duMode()));
  duSave();duRender()}
function duBack(del){const p=fs.duPrev;if(!p)return;fs.duPrev=null;duSet(p.day,del&&p.own?null:p.rec)}
// saves the result for the day; a different result already there is only replaced when you ask
function duSave(force){if(!fs)return;const A=duMine(),B=fs.duRiv;fs.duAsk=null;$('duMsg').textContent='';if(fs.duPrev&&(fs.duPrev.day!==fs.day||!A||!B))duBack();if(!A||!B||fs.duNo)return;
  const f=duFacts(A,B,fs.all),rec={day:fs.day,n:B.name,s:f.s,w:f.w,at:Date.now()},cur=duOn().find(x=>x.day===fs.day);if(duSame(cur,rec)){if(!fs.duPrev)fs.duPrev={day:fs.day,rec:cur,own:true};return}
  if(cur&&!fs.duPrev&&cur.s[0]!==rec.s[0]&&!force&&!(fs.dated===fs.day&&!fs.bdAsk&&fs.bdPrev&&fs.bdPrev.had&&bdCovers(fs.bdPrev.had,fs.all))){fs.duAsk=cur;return}
  // a paste that disagrees, or a shorter one without the saved rival, doesn't change the saved result by itself
  if(cur&&!force&&(fs.bdAsk||!fs.duHand&&!fs.all.some(p=>low(p.name)===low(cur.n))&&cur.s[0]===rec.s[0]))return;
  if(!fs.duPrev)fs.duPrev={day:fs.day,rec:cur||null,own:!!cur&&cur.s[0]===rec.s[0]};if(!duSet(fs.day,rec))alertMsg('duMsg','Could not save the result in this browser.',true)}
const duDay=n=>dateOf(n).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const duFriend=n=>friendsGet().find(c=>low(c.name)===low(n)||c.alias&&low(c.alias)===low(n)),duName=(n,c=duFriend(n))=>c&&c.alias||n;
function duRender(){if(!fs)return;const A=duMine(),B=fs.duRiv,C=duCands();$('duSum').textContent=A&&B?`you ${A.score}, ${duName(B.name)} ${B.score}`:'';
  $('duTitle').textContent=fs.day===todayNum()?'Today’s rival':'Rival of the day';
  fsShow();$('duMe').innerHTML=opts([['','Not on it'],...fs.all.map((p,i)=>[i,p.name])],fs.duMe?fs.all.indexOf(fs.duMe):'');
  $('duRiv').innerHTML=opts(C.map(p=>[fs.all.indexOf(p),`${duName(p.name)} (${p.score})`]),B?fs.all.indexOf(B):'');$('duRivL').classList.toggle('hidden',!A||!C.length);
  $('duSeg').classList.toggle('hidden',!A||C.length<2);$('duSeg').querySelectorAll('button').forEach(b=>{const on=!!B&&duPick(b.dataset.m)===B&&(b.dataset.m===duMode()||duPick(duMode())!==B);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  if(!A||!B){$('duBody').innerHTML=`<p class="muted" style="margin:0">${!A?'Pick which player is you, or add your own dive for this day.':'There’s nobody else to compare with.'}</p>`;duSavedLine();return}
  const f=duFacts(A,B,fs.all),nm=esc(duName(B.name)),win=f.s[0]===f.s[1]?0:f.s[0]>f.s[1]?1:2,b=(k,t,w=win)=>w===k?`<b>${t}</b>`:t,out=[];
  if(f.r){const lv=7-f.w[0]-f.w[1],same=f.r.map((x,i)=>x.same?`${esc(x.a.a)} (R${i+1})`:'').filter(Boolean),d=f.r.map((x,i)=>({i,v:x.a.p-x.b.p})),sw=d.reduce((p,x)=>Math.abs(x.v)>Math.abs(p.v)?x:p),
      top=Math.max(...f.r.flatMap(x=>[x.a.p,x.b.p])),best=f.r.flatMap((x,i)=>[[x.a,'you',i],[x.b,nm,i]]).filter(x=>x[0].p===top);
    out.push(`Rounds won: you ${f.w[0]}, ${nm} ${f.w[1]}${lv?`, ${lv} level`:''}`);
    if(sw.v)out.push(`Biggest swing: R${sw.i+1}, ${Math.abs(sw.v)} points to ${sw.v>0?'you':nm}`);
    if(top>0&&best.length<=2)out.push(`Best answer${best.length>1?'s':''}: ${best.map(x=>`${esc(x[0].a)} (${x[1]}, R${x[2]+1}, ${x[0].p})`).join(', ')}`);
    if(f.turns)out.push(`The lead changed ${f.turns===1?'once':f.turns===2?'twice':f.turns+' times'} on the way`);
    if(same.length)out.push(`Same answer: ${andList(same)}`)}
  const cell=(x,w,k,o)=>`<td>${w===k?`<b>${esc(x.a)}</b>`:esc(x.a)} <span class="muted" style="white-space:nowrap">${x.p}${o?' <span class="pill dutag">shared</span>':''}</span></td>`;
  $('duBody').innerHTML=`<p class="dusc">${b(1,'You '+f.s[0])}<span class="muted"> – </span>${b(2,f.s[1]+' '+nm)}</p>${f.r?`<ul style="margin:6px 0 10px;padding-left:20px">${out.map(x=>`<li>${x}</li>`).join('')}</ul><table class="dut"><tr><th></th><th>You</th><th>${nm}</th></tr>${f.r.map((x,i)=>`<tr><td class="muted">R${i+1}</td>${cell(x.a,x.w,1,x.da)}${cell(x.b,x.w,2,x.db)}</tr>`).join('')}</table><p class="muted" style="margin:8px 0 0;font-size:13px">${f.r.some(x=>x.da||x.db)?'“Shared” means someone else on the leaderboard gave that answer too. ':''}Liveliest match is the player you traded the most rounds with.</p>`:'<p class="muted" style="margin:0">There are no answers to compare for this one, only the scores.</p>'}`;
  duSavedLine()}
function duSavedLine(go){const ask=fs.duAsk||fs.bdAsk,d=duDay(fs.day),on=bdOn().some(x=>x.day===fs.day);
  $('duSaved').innerHTML=fs.duNo?'This leaderboard isn’t saved. <button class="lnk" id="duRep">Save it</button>':ask?`${fs.duAsk?`You already have a result for ${d} (you ${fs.duAsk.s[0]}, ${esc(duName(fs.duAsk.n))} ${fs.duAsk.s[1]}).`:`You already have a leaderboard for ${d} with different scores.`} ${fs.dated==null?'Check the day below, or':'You can'} <button class="lnk" id="duRep">replace it</button>.`:on?`<b>Saved for ${d}.</b> <button class="lnk" id="duNo">Don’t save</button>`:'';
  if(fs.view&&!ask)$('duSaved').innerHTML='';{const n=$('fsNext'),on=!fs.view||!!ask||fsShut;if(go)reveal(n,on);else if(!n._rv)n.classList.toggle('hidden',!on);if(on)$('fsAgain').classList.toggle('hidden',!fsShut)}
  const nd=bdOn().length,show=on&&!fs.duNo&&!ask&&!fs.view,g=k=>$('fsGo').querySelector(`[data-go=${k}]`);$('fsGo').classList.toggle('hidden',!show);g('rank').textContent=`Rankings (${ldDays(nd)})`;g('rival').textContent='Rival';
  $('fsFew').textContent=show&&nd<LD_MIN?`Rankings start at ${ldDays(LD_MIN)} per player.`:'';
  const q=(id,fn)=>{const e=$(id);if(e)e.onclick=fn};q('duRep',()=>{fs.duNo=false;bdSave(true);duSave(true);duRender()});q('duNo',()=>{fs.duNo=true;if(!fs.duPrev&&duOn().some(x=>x.day===fs.day))fs.duPrev={day:fs.day,rec:null};duBack(true);bdBack(true);duRender()})}
$('duSeg').innerHTML=Object.entries(DU_MODES).map(([k,n])=>`<button data-m="${k}">${n}</button>`).join('');
$('duSeg').onclick=e=>{const b=e.target.closest('button');if(!b||!fs)return;lsSet(DUM_KEY,b.dataset.m);fs.duRiv=duPick(b.dataset.m);fs.duHand=true;duSave();segOn(b);morph($('duOut'),duRender)};
$('duRiv').onchange=()=>{fs.duRiv=fs.all[+$('duRiv').value];fs.duHand=true;duSave();morph($('duOut'),duRender)};
$('duMe').onchange=()=>{const v=$('duMe').value;fs.duMe=v===''?null:fs.all[+v];fs.meSet=true;const same=$('fsText').value.trim()===frText().trim();if(fs.duMe)meSave({...meGet(),lb:fs.duMe.name});bdSave();duBack();if(same){frPick();frFill()}else fs.players=fs.all.filter(p=>p===fs.duMe||fs.players.includes(p));fs.duRiv=duPick(duMode());duSave();renderHidden();renderMe();morph($('duOut'),duRender)};
// your leaderboard name: asked once in Friends, learned from a paste that says so, changed at the bottom of Friends
let meEdit=false,meGo=false;
function renderMe(){const go=meGo,sh=(e,on)=>{if(go)reveal(e,on);else if(!e._rv)e.classList.toggle('hidden',!on)};meGo=false;const l=meGet().lb,ask=(!l||meEdit)&&frTab!=='cards';sh($('meAsk'),ask);$('meNo').classList.toggle('hidden',!l);sh($('meIs'),!!l&&!ask&&frTab!=='cards');$('meIsN').textContent=l||'';
  if(ask)$('meNames').innerHTML=[...new Set(bdOn().flatMap(b=>b.p.map(p=>p.n)))].sort((a,b)=>a.localeCompare(b)).map(n=>`<option value="${esc(n)}"></option>`).join('')}
function meName(v){v=cleanLb(v);if(!v){alertMsg('meMsg','Type your name first.',true);$('meName').focus();return}
  const B=bdOn(),hit=B.flatMap(b=>b.p).find(p=>low(p.n)===low(v)),m=meGet();if(hit)v=hit.n;meSave({...m,lb:v,name:m.name||cleanName(v)});meEdit=false;meGo=true;
  if(fs){const p=fs.all.find(p=>low(p.name)===low(v));if(p&&p!==fs.duMe){$('duMe').value=fs.all.indexOf(p);$('duMe').onchange()}}
  meGo=true;renderFriends();alertMsg('meMsg',B.length&&!hit?`Saved, but ${v} isn’t on any leaderboard you’ve pasted. Check the spelling if you expected it there.`:`Saved. You’re ${v}.`,false)}
$('meOk').onclick=()=>meName($('meName').value);$('meName').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();meName($('meName').value)}};
$('meChg').onclick=()=>{meEdit=true;$('meName').value=meGet().lb;$('meMsg').textContent='';meGo=true;renderMe();$('meName').focus({preventScroll:true});setTimeout(()=>$('meAsk').scrollIntoView({block:'nearest',behavior:REDUCED()?'auto':'smooth'}),REDUCED()?0:MOVE)};
$('meNo').onclick=()=>{meEdit=false;$('meMsg').textContent='';meGo=true;renderMe()};

/* pasted leaderboards: every player's score and points per round, with answers, one entry a day */
// {day, me: your name on it ('' not known, null not on it), p:[{n: name, s: score, r: 7 digits, one per round, places in BD_P, a: 7 answers}], q: 7 questions, at}; r, a and q can be missing; {day,at,off} marks a deleted one
const BD_KEY=KEY+'-boards', BD_P=[0,10,30,60,85,100], BD_MAX=300;
const bdTxt=(v,n)=>Array.isArray(v)&&v.length===7&&v.every(x=>typeof x==='string')&&v.some(x=>x.trim())?v.map(x=>x.trim().slice(0,n)):null;
const bdPts=r=>[...r].map(c=>BD_P[+c]), bdCode=rounds=>rounds.map(r=>BD_P.indexOf(r.p)).join('');
function normBoards(a){const m=new Map();for(const x of Array.isArray(a)?a:[]){if(!x||!Number.isInteger(x.day)||x.day<1||x.day>99999||!Number.isFinite(x.at))continue;const at=notLater(x.at);let y=null;
  if(x.off)y={day:x.day,at,off:true};
  else{const seen=new Set(),p=[];for(const q of Array.isArray(x.p)?x.p.slice(0,BD_MAX):[]){if(!q||typeof q.n!=='string'||!Number.isInteger(q.s)||q.s<0||q.s>700)continue;const n=q.n.trim().slice(0,40);if(!n||seen.has(low(n)))continue;seen.add(low(n));
      const r=typeof q.r==='string'&&/^[0-5]{7}$/.test(q.r)&&bdPts(q.r).reduce((t,v)=>t+v,0)===q.s?q.r:'';const a=r&&bdTxt(q.a,120);p.push({n,s:q.s,...(r?{r}:{}),...(a?{a}:{})})}const q=bdTxt(x.q,300);
    if(p.length)y={day:x.day,me:x.me===null?null:typeof x.me==='string'?x.me.trim().slice(0,40):'',p,...(q?{q}:{}),at}}
  if(y&&(!m.has(y.day)||y.at>m.get(y.day).at))m.set(y.day,y)}return [...m.values()].sort((p,q)=>p.day-q.day)}
let bdC=null; // the last text read, so it's parsed once
function bdAll(){try{const s=localStorage.getItem(BD_KEY);if(!bdC||bdC.s!==s)bdC={s,v:normBoards(JSON.parse(s))};return [...bdC.v]}catch(_){return []}}
const bdOn=()=>bdAll().filter(x=>!x.off);
function bdPut(v){try{v==null?localStorage.removeItem(BD_KEY):localStorage.setItem(BD_KEY,typeof v==='string'?v:JSON.stringify(v));return true}catch(_){return false}}
const bdSet=(day,rec)=>bdPut([...bdAll().filter(x=>x.day!==day),...(rec?[rec]:[])]);
// two copies of one day: everyone on either stays, the newer copy decides where they differ
const bdUnion=(old,nw)=>[...old.filter(o=>!nw.some(q=>low(q.n)===low(o.n))),...nw.map(q=>{const o=old.find(o=>low(o.n)===low(q.n)&&o.s===q.s);if(!o)return q;const r=q.r||o.r,a=q.a||(o.r===r?o.a:null);return {...q,...(r?{r}:{}),...(a?{a}:{})}})];
function joinBoards(a,b){const m=new Map();for(const x of [...a,...b]){const y=m.get(x.day);if(!y){m.set(x.day,x);continue}const [o,n]=x.at>y.at?[y,x]:[x,y];const q=n.q||o.q;m.set(x.day,o.off||n.off?n:{...n,me:n.me||o.me||n.me,p:bdUnion(o.p,n.p),...(q?{q}:{})})}return [...m.values()]}
// saves the leaderboard on screen. A later paste of the same day adds who's new; a paste that disagrees with a saved score asks first
function bdSave(force){if(!fs)return;fs.bdAsk=false;if(fs.duNo)return;if(force)fs.bdForce=fs.day;if(fs.bdPrev&&fs.bdPrev.day!==fs.day)bdBack();
  const cur=fs.bdPrev?fs.bdPrev.had:bdOn().find(x=>x.day===fs.day)||null,over=fs.bdForce===fs.day,P=fs.all.map(p=>({n:p.name.slice(0,40),s:p.score,...(p.rounds?{r:bdCode(p.rounds),a:p.rounds.map(r=>String(r.a||''))}:{})})),q=fs.typed&&fs.questions.length===7?fs.questions:cur&&cur.q;
  const differs=!!cur&&P.some(p=>cur.p.some(o=>low(o.n)===low(p.n)&&o.s!==p.s));if(differs&&!over&&!(fs.dated===fs.day&&bdCovers(cur,fs.all))){fs.bdAsk=true;return}
  const p=cur&&!differs?bdUnion(cur.p,P):P,me=fs.duMe?fs.duMe.name.slice(0,40):fs.meSet?null:cur&&!differs?cur.me:'',same=!!cur&&!differs&&p.length===cur.p.length&&p.every(x=>cur.p.some(o=>o.n===x.n&&o.s===x.s&&(o.r||'')===(x.r||'')&&String(o.a||'')===String(x.a||'')))&&String(cur.q||'')===String(q||'');
  fs.bdPrev={day:fs.day,had:cur,same};fs.bdNew=cur&&!differs?p.length-cur.p.length:0;
  if(!bdSet(fs.day,{day:fs.day,me,p,...(q?{q}:{}),at:same&&me===cur.me?cur.at:Date.now()}))alertMsg('duMsg','Could not save the leaderboard in this browser.',true)}
// puts back what was saved before; with del, a day that this paste didn't change is deleted
function bdBack(del){const p=fs.bdPrev;if(!p)return;fs.bdPrev=null;bdSet(p.day,del&&p.same?{day:p.day,at:Date.now(),off:true}:p.had)}

// every saved day: all players, which one is you, and the rival of the day. Days saved by 1.8.0 have only you and that rival
function bdDays(){const own=new Map((DEMO?realStore:store).days.map(d=>[d.day,d])),lb=meGet().lb,mineIn=b=>b.me===null?null:lb&&b.p.find(q=>low(q.n)===low(lb))||(b.me?b.p.find(q=>low(q.n)===low(b.me)):null),M=new Map(bdOn().map(b=>[b.day,{day:b.day,me:b.me,p:b.p}]));
  duOn().filter(x=>!isSelf(x.n)).forEach(x=>{const b=M.get(x.day);if(b)b.du=x;else M.set(x.day,{day:x.day,me:null,p:[{n:x.n,s:x.s[1]}],du:x,part:true})});
  return [...M.values()].sort((a,b)=>a.day-b.day).map(b=>{const on=mineIn(b)||null,d=own.get(b.day);
    b.mine=on||(b.part?{n:'You',s:b.du.s[0]}:d?{n:'You',s:d.total,r:d.rounds&&d.rounds.length===7?bdCode(d.rounds):''}:null);
    b.all=b.mine&&!on?[...b.p,b.mine]:b.p;return b})}
// one entry per player who isn't you or hidden: D = days they played, L = days you both did
function bdPeople(days){const H=friendsGet(),hid=hidOn(),by=new Map(),skip=new Map();
  for(const b of days)for(const q of b.all){if(q===b.mine)continue;const l=low(q.n);if(!skip.has(l)){const c=H.find(c=>low(c.name)===l||c.alias&&low(c.alias)===l);skip.set(l,nameHidden(q.n)||c&&cardHidden(c,hid)?null:{k:c?c.id:'~'+l,n:duName(q.n,c),raw:q.n,D:[],L:[]})}
    let x=skip.get(l);if(!x)continue;if(by.has(x.k))x=by.get(x.k);else by.set(x.k,x);x.D.push({day:b.day,s:q.s,r:q.r});
    if(b.mine){const du=b.du&&low(b.du.n)===l?b.du:null,A=b.mine.r&&bdPts(b.mine.r),B=q.r&&bdPts(q.r);
      x.L.push({day:b.day,s:[b.mine.s,q.s],w:A&&B?[A.filter((v,i)=>v>B[i]).length,B.filter((v,i)=>v>A[i]).length]:du&&du.w,rv:!!du})}}
  return [...by.values()]}
const duTally=L=>[1,2,0].map(k=>L.filter(x=>(x.s[0]>x.s[1]?1:x.s[0]<x.s[1]?2:0)===k).length);
const duWords=(L,nm)=>{const [a,b,c]=duTally(L);return `you ${a}, ${nm} ${b}${c?`, ${c} level`:''}`};
const duVs=f=>{const x=bdPeople(bdDays()).find(x=>x.k===f.id);return x?x.L:[]};

/* rankings from those days */
const LD_MIN=3, ldPts=x=>x.D.flatMap(d=>d.r?bdPts(d.r):[]), ldRate=(x,f)=>{const p=ldPts(x);return p.length?p.filter(f).length/p.length*100:null}, ldDays=n=>`${n} day${n===1?'':'s'}`;
// name, value, how it's written, days needed, lower is better
const LD_STATS={avg:['Average score',x=>mean(x.D.map(d=>d.s)),v=>String(r0(v)),LD_MIN],h2h:['Days won against you',x=>{const t=duTally(x.L);return x.me||!x.L.length?null:(t[1]+t[2]/2)/x.L.length*100},v=>r0(v)+'%',LD_MIN],
  best:['Best score',x=>Math.max(...x.D.map(d=>d.s)),v=>String(v),1],dc:['Deep-cut rate (85+)',x=>ldRate(x,p=>p>=85),v=>pctTxt(v),LD_MIN],miss:['Fewest misses',x=>ldRate(x,p=>p===0),v=>pctTxt(v),LD_MIN,true]};
let ldStat='avg';const ldOpen=new Set(),ldAll=new Set(),bdOpen=new Set();let bdShow=20;
$('ldStat').innerHTML=opts(Object.entries(LD_STATS).map(([k,s])=>[k,s[0]]));$('ldStat').onchange=()=>{ldStat=$('ldStat').value;morph($('rivList'),renderBoards)};
function h2hHtml(x){const SD=new Set(bdOn().map(b=>b.day)),{L,n}=x,nm=esc(n),all=ldAll.has(x.k),R=[...L].reverse(),show=all?R:R.slice(0,10),W=L.filter(d=>d.w);
  if(!L.length)return `<p class="muted" style="margin:4px 0 8px">No day yet with a score for both of you.</p>`;
  const own=mean(L.map(d=>d.s[0])),his=mean(L.map(d=>d.s[1])),last=Math.sign(R[0].s[0]-R[0].s[1]),end=R.findIndex(d=>Math.sign(d.s[0]-d.s[1])!==last),run=end<0?R.length:end;
  const out=[`Days won: ${esc(duWords(L,n))}`,`Average on the days you both played: you ${r0(own)}, ${nm} ${r0(his)}`];
  if(W.length)out.push(`Rounds won: you ${W.reduce((t,d)=>t+d.w[0],0)}, ${nm} ${W.reduce((t,d)=>t+d.w[1],0)}`);
  if(last&&run>1)out.push(`${last>0?'You':nm} won the last ${run} you both played`);
  return `<ul class="tight" style="margin:4px 0 8px">${out.map(s=>`<li>${s}</li>`).join('')}</ul>${show.map(d=>`<div class="rivl"><span>${SD.has(d.day)?`<button class="lnk" data-bsee="${d.day}" title="Compare answers">${duDay(d.day)}</button>`:duDay(d.day)}</span><span>${d.s[0]>d.s[1]?`<b>${d.s[0]}</b>`:d.s[0]}–${d.s[1]>d.s[0]?`<b>${d.s[1]}</b>`:d.s[1]}</span><span class="muted">${[d.w?`rounds ${d.w.join('–')}`:'',d.st?`style ${d.st.join('–')}`:'',d.rv?'rival of the day':''].filter(Boolean).join(' · ')}</span></div>`).join('')}
    <div class="row" style="gap:14px;margin:8px 0 4px">${R.length>show.length?`<button class="lnk" data-rall="${esc(x.k)}">Show all ${R.length}</button>`:''}<button class="lnk" data-rhide="${esc(x.raw)}">Hide ${nm}</button>${meGet().lb?'':`<button class="lnk" data-rme="${esc(x.raw)}">This is me</button>`}</div>`}
function renderBoards(){const days=bdDays(),any=days.length>0;$('ldEmpty').classList.toggle('hidden',any);$('ldBoard').classList.toggle('hidden',!any);if(!any)return;
  const F=bdPeople(days),D=days.filter(b=>b.mine).map(b=>({day:b.day,s:b.mine.s,r:b.mine.r})),me=D.length?[{k:'me',n:'You',me:true,D,L:[]}]:[],[,get,fmt,min,low]=LD_STATS[ldStat],vs=ldStat==='h2h';
  const base=x=>vs?x.L.length:x.D.length,V=[...(vs?[]:me),...F].map(x=>({x,v:get(x)})),sh=x=>+x.v.toFixed(low||ldStat==='dc'?1:0),ok=V.filter(o=>o.v!=null&&base(o.x)>=min).sort((a,b)=>(sh(b)-sh(a))*(low?-1:1)||a.x.n.localeCompare(b.x.n)),wait=V.filter(o=>!ok.includes(o)).sort((a,b)=>a.x.n.localeCompare(b.x.n)),top=Math.max(.001,...ok.map(o=>o.v));
  $('ldStat').value=ldStat;$('ldHint').textContent=vs?'Counts only days with a score for both of you. Level days count as half.':`From the leaderboards you’ve pasted, so it covers only those days. ${Tap} a player to see your record against them.`;
  const row=(o,p)=>{const x=o.x,t=duTally(x.L),cells=`<span class="frp">${p}</span><span class="frn">${esc(x.n)} <span class="muted">${ldDays(x.D.length)}${x.L.length&&!vs?` · you ${t[0]}–${t[1]}`:''}</span></span><span class="frv">${o.v==null?'–':fmt(o.v)}</span>${p==='–'?'':`<span class="frb"><i style="width:${Math.max(2,o.v/top*100)}%"></i></span>`}`;
    return x.me?`<div class="frr me">${cells}</div>`:`<details class="ldr" data-riv="${esc(x.k)}"${ldOpen.has(x.k)?' open':''}><summary class="frr">${cells}</summary><div class="rivd">${h2hHtml(x)}</div></details>`};
  $('rivList').innerHTML=ok.map(o=>row(o,1+ok.filter(y=>low?sh(y)<sh(o):sh(y)>sh(o)).length)).join('')+(wait.length?`<p class="muted" style="margin:12px 0 2px">Not ranked here yet (needs ${ldDays(min)}${vs?' with both of you':ldStat==='dc'||low?' with answers':''}):</p>${wait.map(o=>row(o,'–')).join('')}`:'')}
const keepOpen=(set,key)=>e=>{const d=e.target;if(d.dataset&&d.dataset[key]!==undefined)d.open?set.add(d.dataset[key]):set.delete(d.dataset[key])};
$('rivList').addEventListener('toggle',keepOpen(ldOpen,'riv'),true);
$('rivList').onclick=e=>{const s=e.target.closest('[data-bsee]');if(s)return fsOpenDay(+s.dataset.bsee);const a=e.target.closest('[data-rall]');if(a){const d=a.closest('.rivd'),k=a.dataset.rall;ldAll.add(k);morph(d,()=>{const x=bdPeople(bdDays()).find(y=>y.k===k);if(x)d.innerHTML=h2hHtml(x)});return}
  const i=e.target.closest('[data-rme]');if(i)return meName(i.dataset.rme);
  const h=e.target.closest('[data-rhide]');if(!h)return;const was=lsGet(HID_KEY),c=duFriend(h.dataset.rhide);goneThen(h.closest('.ldr'),()=>{hide([h.dataset.rhide,...(c?[c.name]:[])],c&&c.id);renderFriends();showToast(`${duName(h.dataset.rhide)} is hidden.`,'x');undoSnap={fn:()=>{hidPut(was);grow($('frBody'),renderFriends)}}})};
$('ldGo').onclick=()=>{frTab='sum';segOn($('frSeg').querySelector('[data-f=sum]'));morph($('frBody'),renderFriends);setTimeout(()=>$('fsPaste').focus(),REDUCED()?0:420)};

/* past days */
let dayView='list',dcYM=null,dcDay=null;
function dayFacts(b){const P=[...b.all].sort((x,y)=>y.s-x.s);return {P,pos:b.mine&&!b.part?placeOf(P.map(q=>({score:q.s})),{score:b.mine.s}):0}}
// everyone's scores for one day, the same under a row of the list and under the calendar
function dayInner(b){const hid=hidOn(),gone=n=>{const c=duFriend(n);return nameHidden(n)||c&&cardHidden(c,hid)},{P}=dayFacts(b),S=P.filter(q=>q===b.mine||!gone(q.n)),k=String(b.day),own=(DEMO?realStore:store).days.some(d=>d.day===b.day);
  return `<table>${S.map(q=>`<tr${q===b.mine?' class="dme"':''}><td class="muted" style="width:28px">${b.part?'':placeOf(P.map(o=>({score:o.s})),{score:q.s})}</td><td>${q===b.mine?`<b>${q.n==='You'?'You':`${esc(q.n)} (you)`}</b>`:esc(duName(q.n))}</td><td class="n">${q===b.mine?`<b>${q.s}</b>`:q.s}</td></tr>`).join('')}</table>
      ${b.du&&!gone(b.du.n)?`<p class="muted" style="margin:6px 0">Rival of the day: ${esc(duName(b.du.n))}${b.du.w?`, rounds ${b.du.w.join('–')}`:''} (you first).</p>`:''}${b.part?'<p class="muted" style="margin:6px 0">Saved before 1.8.1, which kept only your rival. Paste that day’s leaderboard again to add everyone.</p>':''}
      <div class="row" style="gap:14px;margin:8px 0 4px">${b.part?'':`<button class="lnk" data-bsee="${k}">Compare answers</button>`}${own?`<button class="lnk" data-bgo="${k}">Open your dive</button>`:''}<button class="lnk" data-rdel="${k}" aria-label="Delete the leaderboard of ${duDay(b.day)}">Delete this day</button></div>`}
function renderPastDays(){const days=bdDays().reverse(),cal=dayView==='cal';$('dayNone').classList.toggle('hidden',days.length>0);$('dayTop').classList.toggle('hidden',!days.length);$('dayN').textContent=`${ldDays(days.length)} saved`;$('oneNames').innerHTML=bdPeople(days).map(x=>`<option value="${esc(x.n)}"></option>`).join('');
  $('daySeg').querySelectorAll('button').forEach(b=>{const on=b.dataset.v===dayView;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});$('dayList').classList.toggle('hidden',cal);$('dayCal').classList.toggle('hidden',!cal||!days.length);if(cal)return dayCalDraw(days);
  $('dayList').innerHTML=days.slice(0,bdShow).map(b=>{const {P,pos}=dayFacts(b),k=String(b.day);
    return `<details class="ldr" data-bd="${k}"${bdOpen.has(k)?' open':''}><summary class="frr"><span class="frn">${duDay(b.day)} <span class="muted">${b.part?'':`${P.length} player${P.length===1?'':'s'}`}${pos?` · you ${ordinal(pos)}`:''}</span></span><span class="frv">${b.mine?b.mine.s:'–'}</span></summary><div class="rivd">${dayInner(b)}</div></details>`}).join('')+(days.length>bdShow?`<button class="o" id="dayMore" style="margin-top:10px">Show more</button>`:'')}
// a month of saved leaderboards: your score and place; only days with one can be picked, and the arrows skip months without any
function dayCalDraw(days=bdDays()){const B=new Map(days.map(b=>[b.day,b])),M=[...new Set([...B.keys()].map(ymOf))].sort((a,b)=>a-b);if(!M.length)return;if(dcDay!=null&&!B.has(dcDay))dcDay=null;
  if(!M.includes(dcYM))dcYM=dcDay!=null?ymOf(dcDay):M.at(-1);const y=Math.floor(dcYM/12),m=dcYM%12,first=BASE_DAY+Math.round((Date.UTC(y,m,1)-BASE_DATE)/864e5),dim=new Date(Date.UTC(y,m+1,0)).getUTCDate(),lead=(new Date(Date.UTC(y,m,1)).getUTCDay()+6)%7;
  $('dcTitle').textContent=`${MONTHS[m]} ${y}`;$('dcPrev').disabled=M[0]>=dcYM;$('dcNext').disabled=M.at(-1)<=dcYM;$('dcHint').textContent=`Your score and place. ${Tap} a day to see everyone’s.`;
  $('dcGrid').innerHTML=`<div class="cal">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(w=>`<div class="h">${w}</div>`).join('')}${'<div class="c blank"></div>'.repeat(lead)}${Array.from({length:dim},(_,i)=>{const b=B.get(first+i);if(!b)return `<div class="c off"><div>${i+1}</div></div>`;const {P,pos}=dayFacts(b);
    return `<button class="c has" data-dc="${b.day}" aria-expanded="${b.day===dcDay}" aria-controls="dcBody" aria-label="${duDay(b.day)}${b.mine?`, you scored ${b.mine.s}${pos?` and came ${ordinal(pos)} of ${P.length}`:''}`:`, ${P.length} player${P.length===1?'':'s'}`}"><div>${i+1}</div><b>${b.mine?b.mine.s:'–'}</b><div class="muted">${pos?`${ordinal(pos)}<span class="dcw"> of ${P.length}</span>`:''}</div></button>`}).join('')}</div>`;
  if(!$('dcBody')._rv){$('dcBody').classList.toggle('hidden',dcDay==null);if(dcDay!=null)dcFill()}}
function dcFill(){const b=bdDays().find(x=>x.day===dcDay);if(b)$('dcBody').innerHTML=`<h3 class="bkh">${duDay(b.day)}</h3>${dayInner(b)}`}
function dcPick(d){const was=dcDay;dcDay=was===d?null:d;$('dcGrid').querySelectorAll('[data-dc]').forEach(b=>b.setAttribute('aria-expanded',+b.dataset.dc===dcDay));
  if(dcDay==null)reveal($('dcBody'),false);else if(was==null){dcFill();reveal($('dcBody'),true)}else morph($('dcBody'),dcFill)}
function dcGo(k){const M=[...new Set(bdDays().map(b=>ymOf(b.day)))].sort((a,b)=>a-b),to=k<0?M.filter(x=>x<dcYM).at(-1):M.find(x=>x>dcYM);if(to==null)return;dcYM=to;if(dcDay!=null){dcDay=null;reveal($('dcBody'),false)}grow($('dcGrid'),()=>dayCalDraw());slideIn($('dcGrid'),k)}
$('dcPrev').onclick=()=>dcGo(-1);$('dcNext').onclick=()=>dcGo(1);
$('dcGrid').onclick=e=>{const b=e.target.closest('[data-dc]');if(b)dcPick(+b.dataset.dc)};
$('daySeg').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.v!==dayView){dayView=b.dataset.v;segOn(b);morph($('dayBox'),renderPastDays)}};
// the day to have open the next time History is drawn, in the list and in the calendar
function dayMark(d){bdOpen.add(String(d));dcDay=d;dcYM=ymOf(d)}
$('dayList').addEventListener('toggle',keepOpen(bdOpen,'bd'),true);
$('dayBox').onclick=e=>{if(e.target.closest('#dayMore')){bdShow+=50;grow($('dayList'),renderPastDays);return}const s=e.target.closest('[data-bsee]');if(s)return fsOpenDay(+s.dataset.bsee);const g=e.target.closest('[data-bgo]');if(g){openDay(+g.dataset.bgo);return}
  const d=e.target.closest('[data-rdel]');if(!d)return;goneThen(d.closest('.ldr')||$('dcBody'),()=>{const n=+d.dataset.rdel,was=lsGet(BD_KEY),wasDu=lsGet(DU_KEY);if(bdOn().some(x=>x.day===n))bdSet(n,{day:n,at:Date.now(),off:true});if(duOn().some(x=>x.day===n))duSet(n,null);renderFriends();
  showToast(`Leaderboard of ${duDay(n)} deleted. Your own dive stays.`,'x');undoSnap={fn:()=>{bdPut(was);duPut(wasDu);grow($('frBody'),renderFriends)}}})};

/* one friend's result for one day, for two people comparing an old dive. It joins the same days as the leaderboards */
let oneAsk='';
function oneRead(){const r=parseText($('oneText').value),d=r.days.length===1?r.days[0]:null;if(d){$('oneDay').value=isoOf(d.day);$('oneScore').value=d.total}return {d,n:r.days.length}}
function oneMsg(h,bad){$('oneOut').innerHTML='';alertMsg('oneInfo',h,bad)}
$('oneText').addEventListener('input',()=>{oneAsk='';if($('oneText').value.trim())oneRead()});
['oneName','oneDay','oneScore'].forEach(id=>$(id).addEventListener('input',()=>{oneAsk=''}));
$('oneAdd').onclick=()=>{const txt=$('oneText').value.trim(),{d,n:found}=txt?oneRead():{d:null,n:0},typed=$('oneName').value.replace(/^@/,'').trim().slice(0,40),c=duFriend(typed),day=dayOfIso($('oneDay').value),sv=$('oneScore').value.trim(),score=+sv,me=meGet();
  if(!typed)return oneMsg('Type your friend’s name first.',true);if([me.lb,me.name].some(x=>x&&low(x)===low(typed)))return oneMsg('That’s your own name. Your dives go in Add day.',true);
  if(txt&&!d)return oneMsg(found>1?'There’s more than one day in that text. Add them one at a time.':'Couldn’t read that text. Paste the friend’s whole results page, or clear the box and type the score.',true);
  if(day==null||day<1||day>99999||todayNum()!=null&&day>todayNum())return oneMsg('Pick the day of the dive.',true);if(!sv||!Number.isInteger(score)||score<0||score>700||score%5)return oneMsg('Type a score from 0 to 700.',true);
  const own=(DEMO?realStore:store).days.find(x=>x.day===day),full=x=>x&&x.rounds&&x.rounds.length===7,rounds=full(d)&&d.rounds.reduce((t,r)=>t+r.p,0)===score?d.rounds:null;
  if(rounds&&full(own)&&rounds.every((r,i)=>r.p===own.rounds[i].p&&low(r.a)===low(own.rounds[i].a)))return oneMsg('That’s your own dive for this day. Paste the result your friend sent you.',true);
  const cur=bdOn().find(x=>x.day===day),same=q=>low(q.n)===low(typed)||c&&(low(q.n)===low(c.name)||c.alias&&low(q.n)===low(c.alias)),old=cur&&cur.p.find(same),name=old?old.n:c?c.name:typed,key=day+' '+low(name)+' '+score;
  if(old&&old.s!==score&&oneAsk!==key){oneAsk=key;return oneMsg(`You already have ${old.s} for ${duName(name)} on ${duDay(day)}. ${Tap} Add result again to replace it.`,true)}
  const was=lsGet(BD_KEY),q={n:name,s:score,...(rounds?{r:bdCode(rounds),a:rounds.map(r=>String(r.a||''))}:{})},qs=cur&&cur.q||rounds&&rounds.map(r=>String(r.q||''));oneAsk='';if(!bdSet(day,{day,me:cur?cur.me:'',p:bdUnion(cur?cur.p:[],[q]),...(qs?{q:qs}:{}),at:Date.now()}))return oneMsg('Could not save in this browser.',true);
  $('oneText').value=$('oneScore').value='';dayMark(day);grow($('dayBox'),renderPastDays);const nm=duName(name);oneMsg(own?`Added. ${duDay(day)}: you ${own.total}, ${nm} ${score}.`:`Added. Log your own dive for ${duDay(day)} to compare.`);
  if(rounds&&full(own))$('oneOut').innerHTML=`<table class="dut"><tr><th></th><th>You</th><th>${esc(nm)}</th></tr>${own.rounds.map((a,i)=>{const b=rounds[i],x=(r,w)=>`<td>${w?`<b>${esc(r.a)}</b>`:esc(r.a)} <span class="muted" style="white-space:nowrap">${r.p}</span></td>`;return `<tr><td class="muted">R${i+1}</td>${x(a,a.p>b.p)}${x(b,b.p>a.p)}</tr>`}).join('')}</table>`;
  showToast('Result added.','x');undoSnap={fn:()=>{bdPut(was);$('oneOut').innerHTML=$('oneInfo').textContent='';renderFriends()}}};

/* friend cards, ranked */
const FR_STATS=[['avg','Average score',c=>c.avg,v=>String(r0(v)),FR_MIN],['best','Best dive',c=>c.best,v=>String(v),1],['dc','Deep-cut rate (85+)',c=>c.k?c.dc:null,v=>pctTxt(v),FR_MIN],['miss','Fewest misses',c=>c.k?c.miss:null,v=>pctTxt(v),FR_MIN,true],['pct','Better than (average)',c=>c.pct,v=>r0(v)+'%',FR_MIN],['m','Total depth',c=>c.m*10,v=>kmTxt(v),1],
  ...CATS.map((n,i)=>['c'+i,n,c=>c.cats[i][1]>=FR_CAT_MIN?c.cats[i][0]:null,v=>String(r0(v)),FR_MIN])];
function rankOn(key,cards){const [,,get,fmt,min,low]=FR_STATS.find(s=>s[0]===key),v=cards.map(c=>({c,v:get(c)})),shown=x=>+(low||/dc|pct/.test(key)?x.v.toFixed(1):r0(x.v));
  const ok=v.filter(x=>x.v!=null&&x.c.n>=min).sort((a,b)=>(shown(b)-shown(a))*(low?-1:1)),wait=v.filter(x=>!ok.includes(x));
  ok.forEach(x=>{x.place=1+ok.filter(y=>low?shown(y)<shown(x):shown(y)>shown(x)).length});
  return {ok,wait,fmt,min,low}}
function renderFriends(){if(!frTab)frTab=bdOn().length||duOn().length?'rank':'sum';subOn('friends',frTab==='cards'?'rank':frTab);
  $('frSeg').querySelectorAll('button').forEach(b=>{const on=b.dataset.f===(frTab==='cards'?'rank':frTab);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  ['rank','sum','days','cards'].forEach(k=>$('fr-'+k).classList.toggle('hidden',frTab!==k));
  if(fs&&fs.view&&!bdOn().some(b=>b.day===fs.day)){fs=null;$('fsOut').classList.add('hidden')}if(frTab==='sum'&&!fs)fsLatest();
  renderHidden();renderMe();if(frTab==='rank')renderBoards();if(frTab==='days')renderPastDays();{const n=friendsGet().filter(c=>!cardHidden(c,hidOn())).length;$('cardsGo').textContent=`Compare with a friend’s card${n?` (${n})`:''}`}if(frTab!=='cards')return;
  const hidden=hidOn(),me=myCard(),F=friendsGet().filter(c=>!cardHidden(c,hidden)),has=me.n>0;
  if(document.activeElement!==$('fcName'))$('fcName').value=me.name;
  $('fcNone').classList.toggle('hidden',has);$('fcForm').classList.toggle('hidden',!has);
  $('frBoard').classList.toggle('hidden',!F.length);$('frEmpty').classList.toggle('hidden',!!F.length);
  if(!F.length)return;
  const cards=[...(has?[{...me,name:me.name||'You',me:true}]:[]),...F.map(c=>({...c,name:frName(c)}))],R=rankOn(frStat,cards);
  $('frStat').value=frStat;
  const vals=R.ok.map(x=>x.v),top=Math.max(...vals,0.001);
  const row=(x,p)=>`<button class="frr${x.c.me?' me':''}" data-fr="${x.c.me?'me':esc(x.c.id)}"><span class="frp">${p}</span><span class="frn">${esc(x.c.name)}${x.c.me&&x.c.name!=='You'?' <span class="muted">(you)</span>':''}</span><span class="frv">${x.v==null?'–':R.fmt(x.v)}</span>${p==='–'?'':`<span class="frb"><i style="width:${Math.max(2,x.v/top*100)}%"></i></span>`}</button>`;
  const cat=/^c\d$/.test(frStat);
  $('frList').innerHTML=R.ok.map(x=>row(x,x.place)).join('')+(R.wait.length?`<p class="muted" style="margin:12px 0 2px">Not ranked here yet (needs ${R.min>1?`${R.min} dives`:'a dive'}${cat?` and ${FR_CAT_MIN} answers in ${esc(CATS[+frStat[1]])}`:frStat==='pct'?' with a “better than” figure':''}):</p>`+R.wait.map(x=>row(x,'–')).join(''):'');
  $('frHint').textContent=`${Tap} a friend to compare, see your history or change their name. Cards change only when a friend sends a new link.`}
function openFriendCard(id){const f=friendsGet().find(x=>x.id===id);if(!f)return;frOpen=id;const me=myCard(),has=me.n>0;
  const rows=FR_STATS.map(([k,n,get,fmt,min,low])=>{const cell=c=>{const v=get(c);return v==null?'–':fmt(v)},a=get(me),b=get(f),win=has&&a!=null&&b!=null&&k!=='m'&&fmt(a)!==fmt(b)?((low?a<b:a>b)?1:2):0;return b==null&&(a==null||!has)?'':`<tr><td>${esc(k==='miss'?'Misses':n)}</td>${has?`<td class="n">${win===1?`<b>${cell(me)}</b>`:cell(me)}</td>`:''}<td class="n">${win===2?`<b>${cell(f)}</b>`:cell(f)}</td></tr>`}).join('');
  const nm=frName(f);$('frcTitle').textContent=nm;reveal($('frcEdit'),false);$('frcMsg').textContent='';
  $('frcBody').innerHTML=`<p class="muted" style="margin:0 0 8px">Card from ${cardDate(f.at)}.${nm!==f.name?` The name on it is ${esc(f.name)}.`:''}</p><table><tr><th></th>${has?'<th class="n">You</th>':''}<th class="n">${esc(nm)}</th></tr><tr><td>Dives</td>${has?`<td class="n">${me.n}</td>`:''}<td class="n">${f.n}</td></tr>${rows}</table><p class="muted" style="margin:8px 0 0">Categories show average points per answer, from ${FR_CAT_MIN} answers up.</p>`;
  $('frcStat').value=frStat;showModal('frcModal');renderPast();setTimeout(()=>{if($('frcEdit').contains(document.activeElement))return;$('frcClose').focus({preventScroll:true});$('frcModal').scrollTop=0;$('frcModal').querySelector('.modal-box').scrollTop=0},60)}
// how you and a friend compared each time they sent a card
let frAll=false;
function renderPast(){const f=friendsGet().find(x=>x.id===frOpen);if(!f)return;const k=$('frcStat').value,[,label,get,fmt,min,low]=FR_STATS.find(s=>s[0]===k),nm=frName(f);
  const val=v=>{const c=v&&numsCard(v);if(!c||c.n<min)return null;return get(c)};
  const H=f.hist.map(e=>{const a=val(e.me),b=val(e.c);return {on:e.on,a,b,w:a==null||b==null?null:fmt(a)===fmt(b)?0:(low?a<b:a>b)?1:2}}),R=H.filter(x=>x.w!=null),out=[];
  const who=w=>w===1?'You were ahead':w===2?`${nm} was ahead`:'You were level';
  if(R.length){const z=R.at(-1),p=R.filter(x=>x.w),turns=p.filter((x,i)=>i&&x.w!==p[i-1].w).length;
    out.push(`${who(z.w)} when the latest card came in.`);
    if(R.length>1)out.push(turns?`The lead has changed ${turns===1?'once':turns===2?'twice':turns+' times'} over ${R.length} cards.`:p.length===R.length?`It was the same on all ${R.length} cards.`:'')}
  else out.push(H.some(x=>x.a!=null||x.b!=null)||!myCard().n?'There’s nothing to compare here yet.':`Not enough dives or answers for this number yet.`);
  if(f.hist.length===1)out.push(`Each newer card from ${nm} adds a line here.`);
  const D=duVs(f);if(D.length)out.push(`On the leaderboards you pasted, days won: ${duWords(D,nm)}.`);
  $('frcSum').textContent=out.filter(Boolean).join(' ');
  const cell=(v,b)=>v==null?'–':b?`<b>${fmt(v)}</b>`:fmt(v),L=[...H].reverse(),show=frAll?L:L.slice(0,8);
  $('frcHist').innerHTML=`<table><tr><th>Added</th><th class="n">You</th><th class="n">${esc(nm)}</th></tr>${show.map(x=>`<tr><td>${cardDate(x.on)}</td><td class="n">${cell(x.a,x.w===1)}</td><td class="n">${cell(x.b,x.w===2)}</td></tr>`).join('')}</table>${L.length>show.length?`<button class="lnk" id="frcMore" style="margin-top:8px">Show all ${L.length}</button>`:''}`;
  const mb=$('frcMore');if(mb)mb.onclick=()=>{frAll=true;renderPast()};
  const draw=R.length>=3;$('frcChart').classList.toggle('hidden',!draw);
  if(draw){const line=(name,key,col,dash)=>({label:name,data:H.map(x=>x[key]),borderColor:col,backgroundColor:col,borderWidth:2,pointRadius:3,tension:.2,spanGaps:true,borderDash:dash});
    chart('cRival',{type:'line',data:{labels:H.map(x=>cardDate(x.on)),datasets:[line('You','a',css('--acc')),line(nm,'b',css('--acc2'),[6,4])]},options:{responsive:true,maintainAspectRatio:false,interaction:{mode:'index',intersect:false},plugins:{legend:{labels:{color:css('--sub'),boxWidth:14}},tooltip:{callbacks:{label:c=>`${c.dataset.label}: ${fmt(c.parsed.y)}`}}},
      scales:{x:{ticks:{color:css('--sub'),maxTicksLimit:4,maxRotation:0},grid:{display:false}},y:{reverse:!!low,ticks:{color:css('--sub'),maxTicksLimit:5,callback:v=>fmt(v)},grid:{color:css('--line')}}}}})}}
$('frcStat').innerHTML=opts(FR_STATS.map(s=>[s[0],s[0]==='miss'?'Misses':s[1]]));$('frcStat').onchange=()=>morph($('frcOut'),renderPast);
// your own name for a friend; it stays when they send a newer card
$('frcRen').onclick=()=>{const f=friendsGet().find(x=>x.id===frOpen);if(!f)return;reveal($('frcEdit'),true);$('frcName').value=frName(f);$('frcName').placeholder=f.name;$('frcName').focus();$('frcName').select()};
function saveAlias(){const all=friendsGet(),f=all.find(x=>x.id===frOpen);if(!f)return;const v=cleanName($('frcName').value);
  if(v&&v!==f.name)f.alias=v;else delete f.alias;f.aliasAt=Date.now();const ok=friendsSet(all),st=$('frcStat').value;renderFriends();openFriendCard(f.id);$('frcStat').value=st;renderPast();
  alertMsg('frcMsg',ok?(f.alias?`Shown as ${f.alias} from now on, also after newer cards.`:'Using the name on their card.'):'Could not save the name in this browser.',!ok)}
$('frcSave').onclick=saveAlias;$('frcName').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();saveAlias()}};

/* friends in backups */
const BKF_KEY=KEY+'-backup-friends', bkFriends=()=>lsGet(BKF_KEY)!=='0';
$('bkFr').checked=bkFriends();$('bkFr').onchange=()=>lsSet(BKF_KEY,$('bkFr').checked?'1':'0');
function backupText(){const o={...store,...backupExtra()};if(bkFriends()){const me=meGet(),list=friendsGet(),hidden=hidAll(),duels=duAll(),boards=bdAll();if(list.length||me.name||me.lb||hidden.length||duels.length||boards.length)o.friends={v:1,me,list,hidden,duels,boards}}return JSON.stringify(o)}
// the friends part of a backup, checked; null if there is none
function backupFriends(t){try{const f=JSON.parse(t).friends;if(!f||typeof f!=='object')return null;const m=f.me&&typeof f.me==='object'&&FR_ID.test(f.me.id||'')?{id:f.me.id,name:cleanName(f.me.name),was:(Array.isArray(f.me.was)?f.me.was:[]).filter(x=>FR_ID.test(x)).slice(0,20)}:null;
  const seen=new Set(),list=(Array.isArray(f.list)?f.list:[]).map(normFriend).filter(c=>c&&!seen.has(c.id)&&seen.add(c.id));const hidden=normHid(f.hidden),duels=normDu(f.duels),boards=normBoards(f.boards);if(m&&typeof f.me.lb==='string')m.lb=f.me.lb.trim().slice(0,40);return m&&(m.name||m.lb)||list.length||hidden.length||duels.length||boards.length?{me:m,list,hidden,duels,boards}:null}catch(_){return null}}
// the same friend on two devices becomes one: newest card, latest name you gave, every history entry once
function joinFriend(a,b){const nw=b.at>a.at||b.at===a.at&&b.n>a.n?b:a,al=(b.aliasAt||0)>(a.aliasAt||0)?b:a,h=new Map(),o={...nw};
  for(const e of [...a.hist,...b.hist]){const x=h.get(e.c[0]);if(!x||better(e,x))h.set(e.c[0],e)}
  delete o.alias;delete o.aliasAt;if(al.alias)o.alias=al.alias;if(al.aliasAt)o.aliasAt=al.aliasAt;o.hist=histSort([...h.values()]);return o}
// two entries for one card: the one from when it first came in, with your numbers
function better(e,x){if(e.c[1]!==x.c[1])return e.c[1]>x.c[1];if(!e.me!==!x.me)return !!e.me;if(e.on!==x.on)return e.on<x.on;return !!e.me&&e.me[1]>x.me[1]}
function addFriends(B){bdPut(joinBoards(bdAll(),B.boards));duPut(normDu([...duAll(),...B.duels]));hidPut(joinHid(hidAll(),B.hidden));const m=meGet(),ids=new Set([m.id,...m.was]);let me=m;
  // your card keeps one identity across devices, so friends don't get you twice
  if(B.me){[B.me.id,...B.me.was].forEach(x=>ids.add(x));const id=!m.name||m.id===B.me.id?B.me.id:!B.me.name?m.id:[m.id,B.me.id].sort()[0];me={id,name:m.name||B.me.name,lb:m.lb||B.me.lb||'',was:[...ids].filter(x=>x!==id).slice(0,20)};meSave(me)}
  const by=new Map(friendsGet().map(c=>[c.id,c]));B.list.forEach(c=>by.set(c.id,by.has(c.id)?joinFriend(by.get(c.id),c):c));ids.forEach(x=>by.delete(x));return friendsSet([...by.values()])}
function friendsSnap(){const a=lsGet(FR_KEY),b=lsGet(ME_KEY),h=lsGet(HID_KEY),d=lsGet(DU_KEY),l=lsGet(BD_KEY);return ()=>[[BD_KEY,l],[DU_KEY,d],[FR_KEY,a],[ME_KEY,b],[HID_KEY,h]].forEach(([k,v])=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(_){}})}
const friendsClear=()=>[FR_KEY,ME_KEY,HID_KEY,DU_KEY,BD_KEY].forEach(k=>{try{localStorage.removeItem(k)}catch(_){}});
// what a backup would do with friends, in words
function friendsNote(B){const have=new Set(friendsGet().map(c=>c.id)),L=B.list.filter(c=>!isMe(c.id)),same=L.filter(c=>have.has(c.id)).length,nw=L.length-same,k=L.length;
  const out=[];if(k)out.push(`${k} friend${k===1?'':'s'} with your history${!same?'':!nw?' (already here; both histories are joined)':` (${nw} new, ${same} already here; histories are joined)`}`);
  if([...B.duels,...B.boards].some(x=>!x.off))out.push('the leaderboards you pasted and your daily rivals');if(!out.length)out.push(B.me&&B.me.name?'your friend card name':'your list of hidden players');return out.join(', and ')}

$('frStat').innerHTML=`<optgroup label="Overall">${opts(FR_STATS.slice(0,6).map(s=>[s[0],s[1]]),'avg')}</optgroup><optgroup label="Average points by category">${opts(FR_STATS.slice(6).map(s=>[s[0],s[1]]))}</optgroup>`;
$('frStat').onchange=()=>{frStat=$('frStat').value;morph($('frList'),renderFriends)};
['Go','Back'].forEach(k=>$('cards'+k).onclick=()=>{frTab=k==='Go'?'cards':'rank';morph($('frBody'),renderFriends)});
$('frSeg').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.f!==frTab){frTab=b.dataset.f;segOn(b);morph($('frBody'),renderFriends)}};
$('frList').onclick=e=>{const b=e.target.closest('[data-fr]');if(b&&b.dataset.fr!=='me')openFriendCard(b.dataset.fr)};
['frcClose','frcDone'].forEach(id=>$(id).onclick=()=>hideModal('frcModal'));
$('frcDel').onclick=()=>{const all=friendsGet(),i=all.findIndex(x=>x.id===frOpen);if(i<0)return;const [gone]=all.splice(i,1);friendsSet(all);hideModal('frcModal');renderFriends();
  showToast(`${frName(gone)} removed, with the history from their cards.`,'x');undoSnap={fn:()=>{const now=friendsGet();if(!now.some(x=>x.id===gone.id)){now.push(gone);friendsSet(now)}renderFriends()}}};
$('frcHide').onclick=()=>{const f=friendsGet().find(x=>x.id===frOpen);if(!f)return;const was=lsGet(HID_KEY);hide([frName(f),f.name],f.id);hideModal('frcModal');renderFriends();
  showToast(`${frName(f)} is hidden.`,'x');undoSnap={fn:()=>{hidPut(was);renderFriends()}}};
$('fcName').oninput=()=>{meSet($('fcName').value)};$('fcName').onblur=()=>renderFriends();
function cardLink(){const c=myCard();if(!c.name){alertMsg('fcMsg','Type the name your friends should see first.',true);$('fcName').focus();return null}return packCard(c)}
$('fcShare').onclick=async()=>{const u=cardLink();if(!u)return;try{await navigator.share({text:`My Trackrill friend card. Open it to add me to your rankings: ${u}`})}catch(e){if(!e||e.name!=='AbortError')alertMsg('fcMsg','Sharing didn’t work here. Use Copy link instead.',true)}};
$('fcCopy').onclick=()=>{const u=cardLink();if(u)copyText(u,'fcMsg','Link copied. Send it to your friends.')};
$('frAdd').onclick=()=>{const v=$('frLink').value,c=findFriend(v);if(!c){alertMsg('frMsg',v.trim()?'That isn’t a friend link. It has “#friend=” in it.':'Paste a friend’s link first.',true);return}$('frLink').value='';$('frMsg').textContent='';openFriend(c)};
$('frLink').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('frAdd').click()}};

/* ---------- dates on dive numbers: hover on computers, press and hold on phones ---------- */
// dayDate(n): "Tuesday, 15 Dec 2026" for dive #n; every "#n" shown in the app gets it
function dayDate(n){const d=dateOf(n),o={timeZone:'UTC'};return `${d.toLocaleDateString('en-GB',{...o,weekday:'long'})}, ${d.toLocaleDateString('en-GB',{...o,day:'numeric',month:'short',year:'numeric'})}`}
const DN_F=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
// a date in a sentence; hover or press and hold shows the dive number(s)
const dtTxt=n=>{const d=dateOf(n),y=d.getUTCFullYear();return DN_F.format(d)+(y===new Date().getFullYear()?'':' '+y)};
function dtRange(a,b){if(a===b)return dtTxt(a);const A=dateOf(a),B=dateOf(b),cy=new Date().getFullYear(),ya=A.getUTCFullYear(),yb=B.getUTCFullYear();
  if(ya!==yb)return dtTxt(a)+'–'+dtTxt(b);const ys=yb===cy?'':' '+yb;
  return A.getUTCMonth()===B.getUTCMonth()?A.getUTCDate()+'–'+DN_F.format(B)+ys:DN_F.format(A)+'–'+DN_F.format(B)+ys}
const dtN=x=>typeof x==='number'?x:+String(x).replace('#','');
const sDate=x=>{const n=dtN(x);return `<span class="dn dt" data-dn="${n}">${dtTxt(n)}</span>`};
const sRange=(a,b)=>`<span class="dn dt" data-dn="${a}" data-dn2="${b}">${dtRange(a,b)}</span>`;
const sDates=a=>a.map(sDate).join(', ');
const DN_RE=/(\b(?:[Dd]ay|[Dd]ive|[Tt]o|[Uu]p to) )?#(\d{2,5})\b/g, DN_SKIP='script,style,textarea,input,select,option,svg,canvas,.dn,#dnTip,#paste,#restoreText,table.pv,.ed';
function tagDays(root){if(!root||root.nodeType!==1||root.closest&&root.closest(DN_SKIP))return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.nodeValue.includes('#')&&!n.parentElement.closest(DN_SKIP)?1:2}),list=[];
  while(w.nextNode())list.push(w.currentNode);
  list.forEach(n=>{const s=n.nodeValue;DN_RE.lastIndex=0;if(!DN_RE.test(s))return;DN_RE.lastIndex=0;const f=document.createDocumentFragment();let i=0,m;
    while((m=DN_RE.exec(s))){const day=+m[2];if(day<1)continue;f.append(s.slice(i,m.index));const sp=document.createElement('span');sp.className='dn';sp.dataset.dn=day;if(!dateNext(s.slice(m.index+m[0].length)||((n.parentElement.nextSibling||{}).textContent||'')))sp.dataset.d=dnShort(day);sp.textContent=m[0];f.append(sp);i=m.index+m[0].length}
    f.append(s.slice(i));n.replaceWith(f)})}
// "4 Dec" for a dive number, shown after it on the dashboard (see the .dn styles); skipped where the text already goes on with a date
const dnShort=n=>{const d=dateOf(n),y=d.getUTCFullYear();return DN_F.format(d)+(y===new Date().getFullYear()?'':' '+y)};
function dateNext(s){return /^\s*(?:·|\()\s*(?:[A-Z][a-z]+,? )?\d{1,2} [A-Z][a-z]{2}/.test(s)}
const dnQ=new Set();
new MutationObserver(ms=>{ms.forEach(m=>{if(m.type==='characterData'){if(m.target.parentElement)dnQ.add(m.target.parentElement)}else m.addedNodes.forEach(n=>dnQ.add(n.nodeType===3?n.parentElement:n))});
  const q=[...dnQ];dnQ.clear();q.forEach(e=>{if(e&&e.isConnected)try{tagDays(e)}catch(_){}})}).observe(document.body,{childList:true,subtree:true,characterData:true});
tagDays(document.body);
const dnTip=$('dnTip');let dnFor=null,dnHold=0,dnSwallow=false,dnX=0,dnY=0;
function dnShow(el){const n=+el.dataset.dn;if(!(n>0))return;const n2=+el.dataset.dn2;dnTip.textContent=n2?`Dives #${n}–#${n2} · ${dtRange(n,n2)}${dateOf(n2).getUTCFullYear()===new Date().getFullYear()?' '+dateOf(n2).getUTCFullYear():''}`:el.classList.contains('dt')?`Dive #${n} · ${dayDate(n)}`:dayDate(n);dnTip.classList.remove('hidden');dnFor=el;
  const r=el.getBoundingClientRect(),tw=dnTip.offsetWidth,th=dnTip.offsetHeight;let x=r.left+r.width/2-tw/2;x=Math.max(8,Math.min(innerWidth-tw-8,x));
  let y=r.top-th-8;if(y<8)y=r.bottom+8;dnTip.style.left=x+'px';dnTip.style.top=y+'px'}
function dnHide(){dnTip.classList.add('hidden');dnFor=null}
// the dive number under the pointer (events on a button's text can arrive at the button itself)
const dnAt=e=>{const t=e.target&&e.target.closest&&e.target.closest('.dn');if(t)return t;if(e.clientX==null)return null;const L=document.elementsFromPoint(e.clientX,e.clientY),m=L[0]&&L[0].closest('.modal'),h=L.find(x=>x.classList&&x.classList.contains('dn'));return h&&(!m||m.contains(h))?h:null};
// computers: hover
document.addEventListener('mouseover',e=>{if(e.pointerType==='touch')return;const el=dnAt(e);if(el&&!TOUCH)dnShow(el)});
document.addEventListener('mouseout',e=>{const el=e.target.closest&&e.target.closest('.dn');if(el&&dnFor===el&&!TOUCH&&!(e.relatedTarget&&el.contains(e.relatedTarget)))dnHide()});
// phones: press and hold (the tap that follows is ignored, so it doesn't open the dive); a plain tap on a number that isn't a link also shows it
document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;const el=dnAt(e);if(dnFor&&dnFor!==el)dnHide();if(!el)return;
  dnX=e.clientX;dnY=e.clientY;clearTimeout(dnHold);dnHold=setTimeout(()=>{dnShow(el);dnSwallow=true;if(navigator.vibrate)try{navigator.vibrate(10)}catch(_){}},450)},true);
['pointerup','pointercancel','pointermove'].forEach(k=>document.addEventListener(k,e=>{if(k==='pointermove'&&Math.abs(e.clientX-dnX)+Math.abs(e.clientY-dnY)<10)return;clearTimeout(dnHold)},true));
document.addEventListener('click',e=>{if(dnSwallow){dnSwallow=false;e.preventDefault();e.stopPropagation();return}
  const el=dnAt(e);if(el&&TOUCH&&!el.closest('button,a,summary,[data-day],.c.has,label')){e.preventDefault();dnFor===el?dnHide():dnShow(el)}},true);
document.addEventListener('contextmenu',e=>{if(dnAt(e)&&TOUCH)e.preventDefault()});
addEventListener('scroll',()=>{if(dnFor)dnHide()},{passive:true});

// opens for 1.8, 1.9 and so on, not for 1.8.1; smaller updates are listed the next time it opens
function whatsNew(){const seen=lsGet(SEEN_KEY),big=v=>v.split('.').slice(0,2).join('.');if(seen&&HAD_DATA&&seen!==APP_VERSION&&big(seen)===big(APP_VERSION))return;
  lsSet(SEEN_KEY,APP_VERSION);if(seen===APP_VERSION||!HAD_DATA)return;
  // everything newer than the version last shown here, the big one first; an unknown or missing one shows this version only
  const at=CHANGELOG.findIndex(x=>x[0]===seen),N=CHANGELOG.slice(0,at>0?at:1),lead=N.find(x=>x[0]===big(APP_VERSION)+'.0')||N[0],L=[lead,...N.filter(x=>x!==lead)],MAX=6;
  $('wnTitle').textContent=`What’s new in Trackrill ${lead[0]}`;
  $('wnList').innerHTML=verNotes(L[0])+(L.length>1?`<p class="muted" style="margin:0 0 2px">Also new since this window last opened. ${Tap} a version to see what it added.</p><div class="cl">${L.slice(1,MAX).map(e=>`<details><summary><b>${e[0]}</b></summary>${verNotes(e)}</details>`).join('')}</div>${L.length>MAX?'<p class="muted" style="margin:8px 0 0">Older versions are listed in Settings.</p>':''}`:'');
  showModal('wnModal');$('wnList').scrollTop=0}
$('wnOk').onclick=()=>hideModal('wnModal');$('wnClose').onclick=()=>hideModal('wnModal');

// move links (data after the #): no longer made since 1.5.3, but links sent earlier still open
const b64u=u=>{let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const unb64u=t=>{const s=atob(t.replace(/-/g,'+').replace(/_/g,'/')),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
// compact move format: one line per day ("@" + day step, total if it differs from the rounds, %, note),
// one line per round (points, flags and category packed in one number, question, answer, picks); then deflate + base64url
const MV_P=[0,10,30,60,85,100];
const mvEsc=t=>String(t).replace(/\\/g,'\\\\').replace(/\t/g,'\\t').replace(/\n/g,'\\n').replace(/\r/g,'');
const mvUn=t=>String(t).replace(/\\(.)/g,(m,c)=>c==='t'?'\t':c==='n'?'\n':c);
function mvText(days){let prev=0;const out=['T1'];
  for(const d of [...days].sort((x,y)=>x.day-y.day)){const sum=d.rounds.reduce((x,r)=>x+r.p,0);
    out.push('@'+(d.day-prev).toString(36)+','+(d.rounds.length===7&&sum===d.total?'':d.total)+','+(d.pct??'')+(d.note?','+mvEsc(d.note):''));prev=d.day;
    for(const r of d.rounds){const c=MV_P.indexOf(r.p)+6*((r.un?1:0)|(r.pl?2:0)|(r.chk?4:0))+48*Math.max(0,CATS.indexOf(r.cat));
      out.push(c.toString(36)+'\t'+mvEsc(r.q)+'\t'+mvEsc(r.a)+(r.picks!=null?'\t'+r.picks.toString(36):''))}}
  return out.join('\n')}
function mvParse(t){const L=t.split('\n');if(L[0]!=='T1')throw new Error('bad');const days=[];let cur=null,prev=0;
  for(const l of L.slice(1)){
    if(l[0]==='@'){const [dd,tot,pct,...note]=l.slice(1).split(',');prev+=parseInt(dd,36);cur={day:prev,total:tot===''?null:+tot,pct:pct===''?null:+pct,rounds:[]};const n=note.join(',');if(n)cur.note=mvUn(n);days.push(cur)}
    else if(cur&&l){const [c,q,a,pk]=l.split('\t'),k=parseInt(c,36),f=Math.floor(k/6)%8;
      cur.rounds.push({q:mvUn(q??''),a:mvUn(a??''),p:MV_P[k%6]??0,picks:pk?parseInt(pk,36):null,un:!!(f&1),pl:!!(f&2),...(f&4?{chk:true}:{}),cat:CATS[Math.floor(k/48)]||'Everyday & general'})}}
  days.forEach(d=>{if(d.total==null)d.total=d.rounds.reduce((x,r)=>x+r.p,0)});return days}
// unpacking stops at max bytes, so a small link can't fill the memory
const zip=async(u,dir,max=Infinity)=>{const r=new Blob([u]).stream().pipeThrough(dir?new CompressionStream('deflate-raw'):new DecompressionStream('deflate-raw')).getReader(),parts=[];let n=0;
  for(;;){const {done,value}=await r.read();if(done)break;n+=value.length;if(n>max){r.cancel().catch(()=>{});throw new Error('bad')}parts.push(value)}
  const out=new Uint8Array(n);let i=0;for(const p of parts){out.set(p,i);i+=p.length}return out};
async function packMove(days){let u=new TextEncoder().encode(mvText(days)),tag='t';
  if(window.CompressionStream){try{u=await zip(u,true);tag='c'}catch(_){}}
  const body=b64u(u);return location.origin+location.pathname+'#move='+(tag==='c'?'d'+body.length.toString(36)+'.':tag)+body}
async function unpackMove(h){if(h[0]==='d'){const i=h.indexOf('.'),want=parseInt(h.slice(1,i),36),got=h.length-i-1;
    if(i<0||!(want>0))throw new Error('bad');if(got<want){const e=new Error('cut');e.pct=Math.max(1,Math.floor(got/want*100));throw e}h='c'+h.slice(i+1,i+1+want)}
  const tag=h[0],u=unb64u(h.slice(1));let days;
  if(tag==='c'||tag==='z'){if(!window.DecompressionStream)throw new Error('old');const txt=new TextDecoder().decode(await zip(u,false,FILE_MAX));days=tag==='c'?mvParse(txt):JSON.parse(txt).days}
  else if(tag==='t')days=mvParse(new TextDecoder().decode(u));
  else if(tag==='j')days=JSON.parse(new TextDecoder().decode(u)).days;else throw new Error('bad');
  if(!Array.isArray(days))throw new Error('bad');const ok=migrate({v:DATA_V,days:days.map(normDay).filter(Boolean)}).days;if(!ok.length)throw new Error('bad');return ok}
// answers links: one dive (no note) and optionally the badge it earned, deflated, after "#see="; opening one never changes this device's log
async function packSee(d,o){const day={...d};delete day.note;const head=o?['B',o.n,o.c||'',o.l||0,o.txt||''].map(mvEsc).join('\t'):'';
  if(!window.CompressionStream)return null;const body=b64u(await zip(new TextEncoder().encode('S1\n'+head+'\n'+mvText([day])),true));
  return location.origin+location.pathname+'#see='+body.length.toString(36)+'.'+body}
async function unpackSee(h){const i=h.indexOf('.'),want=parseInt(h.slice(0,i),36),got=h.length-i-1;if(i<0||!(want>0))throw new Error('bad');
  if(got<want){const e=new Error('cut');e.pct=Math.max(1,Math.floor(got/want*100));throw e}if(!window.DecompressionStream)throw new Error('old');
  const txt=new TextDecoder().decode(await zip(unb64u(h.slice(i+1,i+1+want)),false,2e5)),L=txt.split('\n');if(L[0]!=='S1')throw new Error('bad');
  const d=migrate({v:DATA_V,days:mvParse(L.slice(2).join('\n')).map(normDay).filter(Boolean)}).days[0];if(!full(d))throw new Error('bad');
  let o=null;if(L[1]){const [k,n,c,l]=L[1].split('\t').map(mvUn);if(k==='B')o=seeBadge(n,c,+l,d.day)}return {d,o}}
function seeBadge(n,c,l,day){if(!c){const s=SECRETS.find(x=>x.n===n);return s?{n,c:null,l:0,txt:s.d,day}:null}const b=BADGES.find(x=>x.n===n);return b&&CRE[l-1]===c?{n,c,l,txt:b.f(b.L[l-1]),day}:null}
let seeSt=null;
async function checkSeeLink(){const h=location.hash;if(!h.startsWith('#see='))return;let r;
  try{r=await unpackSee(h.slice(5))}catch(e){$('seeTitle').textContent='This link didn’t open';$('seeCanvas').style.display='none';$('seeBtns').classList.add('hidden');$('seeList').classList.add('hidden');
    $('seeNote').textContent=e.message==='cut'?`Only ${e.pct}% of the link arrived. Ask for the answers image instead.`:e.message==='old'?'This browser is too old to open answers links.':'The link is damaged. Ask for the answers image instead.';showModal('seeModal');return}
  const {d,o}=r;seeSt={d,o,side:0};$('seeTitle').textContent=o?`Badge: ${o.n}`:`Day #${d.day}: ${d.total}`;
  $('seeBtns').classList.remove('hidden');seeSide(0);showModal('seeModal')}
function seeSide(s){const {d,o}=seeSt;seeSt.side=s;const c=$('seeCanvas');
  if(s)c.style.display='none';else{o?drawBadgeShare(o,c):drawShare(d,c);c.style.display=''}
  $('seeFlip').textContent=s?'Hide answers':'Show answers';
  $('seeNote').textContent=s?`Day #${d.day}, ${dayDate(d.day)}. Nothing from this link is saved in your Trackrill.`:`Spoiler-free so far. ${Tap} Show answers to see the questions, answers and points of day #${d.day}. Nothing from this link is saved in your Trackrill.`;
  const L=$('seeList');L.classList.toggle('hidden',!s);
  L.innerHTML=s?d.rounds.map(r=>`<li><span class="pt${r.p===0?' z':''}" style="background:${TC[r.p]}">${r.p}</span><span><div class="q">${esc(r.q)}</div><div class="a">${esc(r.a||'—')}</div></span></li>`).join(''):''}
$('seeFlip').onclick=()=>{if(seeSt)seeSide(seeSt.side?0:1)};
const seeClose=()=>{hideModal('seeModal');seeSt=null;try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}};
$('seeClose').onclick=seeClose;
async function checkMoveLink(){const h=location.hash;if(!h.startsWith('#move='))return;try{history.replaceState(null,'',location.pathname+location.search)}catch(_){}
  await openMove(h.slice(6))}
async function openMove(code){let ok;try{ok=await unpackMove(code)}catch(e){$('moveTitle').textContent='Nothing added';$('moveTxt').innerHTML=e.message==='old'?'This browser is too old to open move links. On the first device, use <b>Download backup file</b> and then <b>Import backup</b> here.':e.message==='cut'?`Only ${e.pct}% of the link arrived, so nothing was added. The chat app shortened it when it was opened. Send a backup file instead: on the other device, go to <b>Settings</b> and choose <b>Send backup</b>${IS_ANDROID?'':' or <b>Download backup file</b>'}.`:'This link is damaged, so nothing was added. Send a backup file instead: on the other device, go to <b>Settings</b> and choose <b>Send backup</b> or <b>Download backup file</b>.';$('moveGo').classList.add('hidden');$('moveNo').textContent='OK';showModal('moveModal');return}
  askImport(ok,'link')}
$('moveNo').onclick=$('moveX').onclick=()=>hideModal('moveModal');
if(IS_SITE)$('moveSec').classList.remove('hidden');
// "Move your dives here" guide, matched to this device
function moveGuide(){const ff=/Firefox|FxiOS/i.test(UA),samsung=/SamsungBrowser/i.test(UA),inst=STANDALONE();
  const shareIn=IS_SITE&&IS_ANDROID&&!ff;
  let h=`<p class="muted" style="margin:4px 0 0">Each device keeps its own dives. Bring them over once with a backup file; it takes about a minute.</p>
  <h3>1. On your old phone or computer</h3><ol><li>Open Trackrill and go to <b>Settings</b>.</li><li>Choose <b>Send backup</b> and send it to yourself, for example with WhatsApp, Quick Share or Gmail.</li></ol>
  <p class="muted" style="margin:0">No <b>Send backup</b> there (a computer)? Use <b>Download backup file</b> and send the saved file the same way.</p>`;
  if(shareIn)h+=`<h3>2. On this phone: the quickest way</h3><ol>${inst?'<li>Trackrill is installed here ✓</li>':`<li><b>Install Trackrill first</b>, so it shows up in the share list. <button class="lnk" id="mgInst">How to install</button></li>`}
    <li>Open the chat or email with the backup. Press and hold the file, tap <b>Share</b>, then <b>Trackrill</b>.</li><li>Trackrill opens and shows what’s in the backup. Tap <b>Add them</b>. Done.</li></ol>
    <p class="muted" style="margin:0">Trackrill isn’t in the share list? Use the way below.</p><h3>Or, on any device</h3>`;
  else h+=`<h3>2. On this ${IS_IOS||IS_ANDROID?'phone':'device'}</h3>`;
  h+=`<ol><li>${Tap} the backup file in the chat or email so it downloads${IS_IOS?' (on iPhone, tap <b>Share</b>, then <b>Save to Files</b>)':''}.</li><li>${Tap} <b>Import backup</b> below and pick it. It’s usually in <b>Downloads</b>, named “krillion-backup” and a date.${IS_ANDROID?` If your phone asks where to pick from, choose <b>Files</b> (“Pliki”${samsung?' on Samsung':''} in Polish), not Camera.`:''}</li><li>Check what’s in it and ${tap} <b>Add them</b>. Done.</li></ol>
  <p class="muted" style="margin:10px 0 0">Nothing on this device is deleted: dives from the backup are added, a day that’s on both is taken from the backup, and you choose if the two copies clash, and you can undo right after.</p>`;
  $('mgBody').innerHTML=h;const ib=$('mgInst');if(ib)ib.onclick=()=>{hideModal('mgModal');if(!showInstallTip())alertMsg('dataMsg','Use your browser’s menu to install Trackrill.',false)};
  showModal('mgModal');setTimeout(()=>{$('mgClose').focus({preventScroll:true});document.querySelector('#mgModal .modal-box').scrollTop=0},60)}
$('mgOpen').onclick=()=>$('fileImport').click();$('mgDone').onclick=()=>hideModal('mgModal');$('mgClose').onclick=()=>hideModal('mgModal');
$('moveHelpWelcome').onclick=moveGuide;$('moveHelpData').onclick=moveGuide;
/* ---------- 1.6.3: folded cards on phones, changes from another window ---------- */
const FOLD_OPEN=['gLatest','gTrend','gDist','gRecap','gGoals'];
// {card id: 1 open / 0 folded} for the cards you've changed; those in FOLD_OPEN start open
function openGet(){try{const o=JSON.parse(localStorage.getItem(LOOK.open));return o&&typeof o==='object'?o:{}}catch(_){return {}}}
let cardOpen=openGet();
const foldCards=()=>[...document.querySelectorAll('#dashBody .card[id]')], isPhone=()=>matchMedia('(max-width:700px)').matches;
const isOpen=id=>id in cardOpen?!!cardOpen[id]:FOLD_OPEN.includes(id);
function applyFold(){foldCards().forEach(c=>{const on=isOpen(c.id),b=c.querySelector('.fbtn');c.classList.toggle('fold',!on);if(b)b.setAttribute('aria-expanded',on)})}
function setFold(c,on){const go=!REDUCED()&&!!c.animate&&isPhone();if(c._fa)c._fa();
  const h0=c.offsetHeight;cardOpen[c.id]=on?1:0;if(!DEMO)lsSet(LOOK.open,JSON.stringify(cardOpen));applyFold();
  if(on){c.querySelectorAll('canvas').forEach(x=>{if(charts[x.id])charts[x.id].resize()});tableHints()}
  if(!go)return;
  // folding: the content stays while the card closes over it, and is put away at the end
  const h1=c.offsetHeight;if(!on)c.classList.remove('fold');
  const o={duration:MOVE,easing:EASE},inner=[...c.children].filter(x=>!x.classList.contains('fhead')),A=[c.animate([{height:h0+'px'},{height:h1+'px'}],o),...inner.map(x=>x.animate(on?[{opacity:0},{opacity:1}]:[{opacity:1},{opacity:0}],{duration:200,easing:'ease-out',fill:'both'}))];
  c.style.overflow='clip';c._shut=!on;
  c._fa=()=>{c._fa=null;c._shut=false;A.forEach(a=>a.cancel());c.style.overflow='';c.classList.toggle('fold',!isOpen(c.id))};A[0].onfinish=()=>{if(c._fa)c._fa()}}
foldCards().forEach(c=>{let h=c.firstElementChild;if(h.tagName==='H2'){const w=document.createElement('div');h.before(w);w.append(h);h=w}
  h.classList.add('fhead');const b=document.createElement('button'),name=h.querySelector('h2');b.className='fbtn';b.type='button';if(!name.id)name.id=c.id+'H';b.setAttribute('aria-labelledby',name.id);
  b.innerHTML='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6l5 5 5-5"/></svg>';h.append(b);
  // a folded card opens from anywhere on it; an open one folds from its title or arrow
  c.addEventListener('click',e=>{if(!isPhone())return;const folded=c.classList.contains('fold')||!!c._shut;if(folded||e.target.closest('.fbtn')||e.target.closest('.fhead h2')||e.target===h)setFold(c,folded)})});
applyFold();
$('resetGoals').classList.toggle('hidden',seed().length>0);
// don't redraw over a form that's being filled in; it reads the newest dives when it's saved
const midEdit=()=>['eSave','noteSave','gOk'].some(id=>$(id)&&$(id).offsetParent);
function pullChanges(force){const ch=syncStore();if((ch||force)&&!DEMO&&!midEdit()){renderAll();if(ch)prefillQuick()}}
addEventListener('storage',e=>{if(e.key===KEY||e.key===GOAL_KEY)pullChanges(true)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)pullChanges()});
addEventListener('pageshow',e=>{if(e.persisted)pullChanges()});
const HAD_DATA=store.days.length>0, MOVE_LINK=location.hash.indexOf('#move=')===0, SEE_LINK=location.hash.indexOf('#see=')===0, FRIEND_LINK=location.hash.indexOf('#friend=')===0;
const launch=handleLaunch();
if(!window.Chart){document.querySelector('main').insertAdjacentHTML('afterbegin','<p class="err">Charts could not load. Reload the page to try again.</p>')}
renderAll();
if(launch)launch();
instTipBtn();
checkMoveLink();checkSeeLink();
checkFriendLink();
if(!launch&&!MOVE_LINK&&!SEE_LINK&&!FRIEND_LINK)whatsNew();
